import { registerBlockType } from '@wordpress/blocks';
import { InnerBlocks } from '@wordpress/block-editor';

import './editor.scss';
import metadata from './block.json';
import Edit from './Components/Backend/Edit';
import { stickyIcon } from './utils/icons';
import './pro-adverts/DisplayRulesAdvert'; // F13 Site-Wide Display Rules (Pro) - upgrade panel on the smb post type
import './Layers'; // Inner-block layers: Typography, Animation, Hover & Click, Position...

registerBlockType(metadata, {
	icon: stickyIcon,

	// New blocks from the inserter use the No-Jump engine. Blocks saved
	// before it existed have no stickyEngine attribute and keep "classic".
	variations: [
		{
			name: 'sticky-content',
			title: metadata.title,
			description: metadata.description,
			keywords: metadata.keywords,
			icon: stickyIcon,
			attributes: {
				stickyEngine: 'noJump',
				anchorOffset: { enabled: true, extra: 0 },
				stickyOffset: { desktop: '', tablet: '', mobile: '', adminBar: true },
			},
			isDefault: true,
			scope: ['inserter'],
		},
	],

	// Build in Functions
	edit: Edit,

	save: () => <InnerBlocks.Content />
});
