import { __ } from '@wordpress/i18n';
import { useEffect } from '@wordpress/element';
import Typography from '../../../../bpl-tools/Components/Typography/Typography';
import { GoogleFontsProvider } from '../../../../bpl-tools/Components/Typography/GoogleFonts';
import { loadEditorFont } from '../editorFont';
import { GOOGLE_FONTS } from '../googleFonts';

/**
 * Per-layer font, saved inline by buildLayerProps; text blocks only. The provider makes the control show its
 * "Load Google Font" toggle, or a note linking to the setting while the site has Google Fonts off.
 */
const TypographyPanel = ({ layer, update }) => {
	const typo = layer.typo || {};

	useEffect(() => loadEditorFont(typo), [typo.fontFamily, typo.fontVariant, typo.fontWeight, typo.fontStyle, typo.isUploadFont]);

	return <GoogleFontsProvider value={GOOGLE_FONTS}>
		<Typography
			label={__('Font', 'sticky-menu-block')}
			value={typo}
			onChange={val => {
				let next = val;

				// Picking a font makes the control set weight 400 on its own; going back to Default must not
				// leave that behind, or headings that the theme makes bold would lose their weight.
				if (next && 'Default' === next.fontFamily && 'Default' !== (typo.fontFamily || 'Default') && 400 === Number(next.fontWeight)) {
					next = { ...next };
					delete next.fontWeight;
					delete next.fontVariant;
				}

				loadEditorFont(next);
				update('typo', next, true);
			}}
		/>
	</GoogleFontsProvider>;
};

export default TypographyPanel;
