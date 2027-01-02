import { __ } from '@wordpress/i18n';
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useEffect } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { buildLayerProps, isEmptyLayer } from './layerProps';
import { canCarryLayer } from './allowedLayerBlocks';
import { loadEditorFont } from './editorFont';

/** Deterministic (attributes in, props out), or block validation fails on reload. */
addFilter('blocks.getSaveContent.extraProps', 'smbl/layer-save-props', (props, blockType, attributes) => {
	if (!canCarryLayer(blockType?.name) || isEmptyLayer(attributes?.stmbLayer)) {
		return props;
	}

	const { className, style, dataAttrs } = buildLayerProps(attributes.stmbLayer);

	return {
		...props,
		...dataAttrs,
		className: [props.className, className].filter(Boolean).join(' '),
		style: { ...props.style, ...style }
	};
});

/** Typography keys of buildLayerProps().style that the canvas must show over the block's own (core) typography. */
const TYPO_KEYS = ['fontFamily', 'fontWeight', 'fontStyle', 'textTransform', 'textDecoration', 'lineHeight', 'letterSpacing'];

const kebab = key => key.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`);

/**
 * Editor-only CSS for one block's layer typography, with !important.
 * In the editor, WordPress applies the block's own typography supports (e.g. the default template's
 * `style.typography.fontSize`) to the wrapper after our wrapperProps style, so the canvas showed the core
 * value instead of the layer value. The saved markup is already right (our style is merged last there).
 */
const editorTypoCss = (clientId, style) => {
	const safe = value => 'string' === typeof value && value && !/[;{}<>\\]/.test(value);
	const selector = `[data-block="${clientId}"]`;

	const rules = TYPO_KEYS.filter(key => safe(style[key])).map(key => `${kebab(key)}: ${style[key]} !important;`);
	let css = rules.length ? `${selector} { ${rules.join(' ')} }` : '';

	if (safe(style.fontSize)) {
		// Smaller screens keep their own sizes (Layers/style.scss): the desktop size applies only above them.
		const minWidth = style['--smbl-font-size-tablet'] ? 1025 : style['--smbl-font-size-mobile'] ? 768 : 0;
		const sizeRule = `${selector} { font-size: ${style.fontSize} !important; }`;
		css += minWidth ? ` @media (min-width: ${minWidth}px) { ${sizeRule} }` : ` ${sizeRule}`;
	}

	return css.trim();
};

/** The documents the block can be in: the iframed canvas, or the editor page itself. */
const findBlockDocument = clientId => {
	const selector = `[data-block="${clientId}"]`;
	const docs = [document, ...[...document.querySelectorAll('iframe')].map(f => {
		try {
			return f.contentDocument;
		} catch (e) {
			return null;
		}
	})].filter(Boolean);

	return docs.find(doc => doc.querySelector(selector)) || null;
};

/** The same props on the editor wrapper, so the canvas matches the site. */
const withLayerProps = createHigherOrderComponent(BlockListBlock => props => {
	const layer = props.attributes?.stmbLayer;
	const typo = layer?.typo;
	const isLayer = canCarryLayer(props.name) && !isEmptyLayer(layer);

	// Saved fonts show on the canvas without selecting the block first.
	useEffect(() => {
		if (typo) loadEditorFont(typo);
	}, [typo?.fontFamily, typo?.fontVariant, typo?.fontWeight, typo?.fontStyle, typo?.isUploadFont]);

	// The canvas iframe is rebuilt when the preview device changes, so the style is re-added then.
	const deviceType = useSelect(select => select('core/editor')?.getDeviceType?.() || '', []);
	const typoCss = isLayer && typo ? editorTypoCss(props.clientId, buildLayerProps(layer).style) : '';

	useEffect(() => {
		if (!typoCss) return undefined;

		let styleEl = null;
		let frame = 0;
		let tries = 0;

		const attach = () => {
			const doc = findBlockDocument(props.clientId);
			if (!doc) {
				if (tries++ < 30) frame = requestAnimationFrame(attach);
				return;
			}
			styleEl = doc.createElement('style');
			styleEl.setAttribute('data-smbl-editor-typo', props.clientId);
			styleEl.textContent = typoCss;
			doc.head.appendChild(styleEl);
		};

		attach();

		return () => {
			cancelAnimationFrame(frame);
			styleEl?.remove();
		};
	}, [typoCss, props.clientId, deviceType]);

	if (!isLayer) {
		return <BlockListBlock {...props} />;
	}

	const { className, style, dataAttrs } = buildLayerProps(layer);

	// Editor-only label of hidden devices (read by Layers/editor.scss); never reaches post_content.
	const hiddenOn = Object.entries(layer?.visibility?.hideOn || {})
		.filter(([, isHidden]) => isHidden)
		.map(([device]) => ({ desktop: __('Desktop', 'sticky-menu-block'), tablet: __('Tablet', 'sticky-menu-block'), mobile: __('Mobile', 'sticky-menu-block') }[device] || ''));

	return <BlockListBlock
		{...props}
		className={[props.className, className].filter(Boolean).join(' ')}
		wrapperProps={{
			...props.wrapperProps,
			...dataAttrs,
			...(hiddenOn.length ? { 'data-smbl-hidden-on': `${__('Hidden on', 'sticky-menu-block')} ${hiddenOn.join(', ')}` } : {}),
			style: { ...props.wrapperProps?.style, ...style }
		}}
	/>;
}, 'withSmblLayerProps');

addFilter('editor.BlockListBlock', 'smbl/layer-editor-props', withLayerProps);
