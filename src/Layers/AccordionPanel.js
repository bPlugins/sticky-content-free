/**
 * PanelBody that opens one at a time inside an AccordionGroup (ported from B Slider).
 *
 * The panels also carry `itemPanelBody`, which bpl-tools' tabController() skips, so SMBL's own
 * accordion handler (bound when the section block is selected) never fights with this one.
 */
import { createContext, useContext, useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { PanelBody as WPPanelBody } from '@wordpress/components';

const AccordionContext = createContext(null);

/** Not clicked yet; differs from `null` (clicked, nothing open). */
const UNTOUCHED = undefined;

export const AccordionGroup = ({ open, children }) => {
	const [openKey, setOpenKey] = useState(UNTOUCHED);
	const group = useMemo(() => ({ openKey, setOpenKey }), [openKey]);

	useEffect(() => {
		if (open?.id) setOpenKey(open.id);
	}, [open]);

	return <AccordionContext.Provider value={group}>{children}</AccordionContext.Provider>;
};

export const PanelBody = ({ initialOpen, onToggle, opened, panelId, badge, className = '', ...props }) => {
	const group = useContext(AccordionContext);

	const title = badge
		? <>
			{props.title}
			{'string' === typeof badge
				? <span className='smblPanelBadge' aria-hidden='true'>{badge}</span>
				: <span className='smblPanelBadgeNode' aria-hidden='true'>{badge}</span>}
		</>
		: props.title;

	const panelProps = { ...props, title, className: `bPlPanelBody itemPanelBody smbLayerPanel ${className}`.trim() };

	const fallbackKey = useRef({}).current;
	const key = panelId ?? fallbackKey;

	if (!group || undefined !== opened) {
		return <WPPanelBody initialOpen={initialOpen} onToggle={onToggle} opened={opened} {...panelProps} />;
	}

	const isOpened = UNTOUCHED === group.openKey ? Boolean(initialOpen) : group.openKey === key;

	return <WPPanelBody
		{...panelProps}
		opened={isOpened}
		onToggle={next => {
			group.setOpenKey(next ? key : null);
			onToggle?.(next);
		}}
	/>;
};
