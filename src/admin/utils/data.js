import { __, sprintf } from '@wordpress/i18n';

const slug = 'sticky-menu-block';

export const dashboardInfo = (info) => {
	const { version,licenseActiveNonce, nonce, adminUrl, deleteDataOnUninstall, uninstallNonce } = info;


			const content = `<!-- wp:smb/sticky {"stickyEngine":"noJump","anchorOffset":{"enabled":true,"extra":0},"stickyOffset":{"desktop":"","tablet":"","mobile":"","adminBar":true}} -->
		<!-- wp:paragraph {"align":"center","style":{"typography":{"fontSize":"20px"},"color":{"text":"#fff"}}} -->
		<p class="has-text-align-center has-text-color" style="color:#fff;font-size:20px">Lorem ipsum dolor sit amet consectetur adipisicing elit. Repellat, enim. Magni quis et voluptas voluptatum facere saepe cum reiciendis assumenda eveniet rem.</p>
		<!-- /wp:paragraph -->
		<!-- /wp:smb/sticky -->`;

const encodedContent = encodeURIComponent(content);

	return {
    name: `Sticky Content - Block`,
    displayName: `Sticky Content –  Block Make Any Section Sticky on Scroll`,
    description:
      "Sticky Content helps you turn any element on your site into sticky with ease. You can make any block, widget, or section remain visible or appear and disappear as users scroll down the page. It is useful for creating sticky headers, sidebars, banners, call-to-action boxes, or any element you want to keep in view.",
    slug,
    version,
 
 
    displayOurPlugins: true,
    media: {
      logo: `https://ps.w.org/${slug}/assets/icon-128x128.png`,
      banner: `https://ps.w.org/${slug}/assets/banner-772x250.png`,
      thumbnail: `https://ps.w.org/sticky-menu-block/assets/icon.svg?rev=3623357`,

    //   proThumbnail: `https://bplugins.com/wp-content/themes/b-technologies/assets/images/products/parallax-section.png`,
      // video: "https://www.youtube.com/watch?v=milYZrqLJsE",
      // isYoutube: false,
    },
    pages: {
      org: `https://wordpress.org/plugins/${slug}/`,
      // landing: `https://bplugins.com/products/${slug}/`,
      docs: `https://bplugins.com/docs/${slug}/`,
      pricing: `https://bplugins.com/products/${slug}/pricing`,
    },
    freemius: {
      product_id: 21019,
      plan_id: 35066,
      public_key: "ppk_3476589b8a3f4f7302274ae5e0e0f",
    },
    licenseActiveNonce,
    nonce,
    adminUrl,
    deleteDataOnUninstall,
    uninstallNonce,
    startButton: {
      label: "Start Now",
      url:  `wp-admin/post-new.php?post_type=page&title=Sticky Content Block&content=${encodedContent}&nonce=${nonce}`,
    },
  };
}

// Sale page (the "Black Friday" submenu). Dates, discount and coupon come from PHP (SMB\Admin\Deal).
export const dealPageInfo = (info) => {
	const { version, endTime = 0, discount = 0, upTo = 0, coupon = '', dashboardUrl = '' } = info;
	const { media, freemius } = dashboardInfo({ version });
	const utm = 'utm_source=admin&utm_medium=deal-page&utm_campaign=bfcm2026';

	const endDate = new Date(endTime).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

	return {
		name: 'Sticky Content',
		version,
		media,
		freemius,
		deal: {
			endTime,
			discount,
			upTo,
			coupon,
			label: __('Black Friday · Cyber Monday', 'sticky-menu'),
			licenses: [1, 3, null],
			featured: 'unlimited',
			cycles: ['lifetime'],
			hero: {
				description: __('You are on the free version. Upgrade at our lowest price of the year and unlock multiple sticky modes, custom start & end triggers and sticky transition animations.', 'sticky-menu')
			},
			spotlight: {
				licenses: 1,
				cycle: 'lifetime',
				items: [
					{ title: __('Multiple Sticky Behavior Modes', 'sticky-menu'), description: __('While in view, after scroll, or always sticky', 'sticky-menu') },
					{ title: __('Custom Start & End Triggers', 'sticky-menu'), description: __('Start and stop sticking by ID, selector or pixel', 'sticky-menu') },
					{ title: __('Stick Within Container Option', 'sticky-menu'), description: __('Keep content sticky only inside its own section', 'sticky-menu') },
					{ title: __('Sticky Transition Animations', 'sticky-menu'), description: __('Fade, slide, scale or zoom in when it sticks', 'sticky-menu') },
					{ title: __('Animation Timing & Easing Control', 'sticky-menu'), description: __('Set duration, delay and easing for every effect', 'sticky-menu') },
					{ title: __('Opacity & Transform Effects', 'sticky-menu'), description: __('Change opacity, offset and scale once it sticks', 'sticky-menu') }
				]
			},
			pricingUrl: `https://bplugins.com/products/sticky-menu-block/pricing/?${utm}`,
			supportUrl: 'https://bplugins.com/support/',
			dashboardUrl,
			terms: sprintf(
				/* translators: %s: Last day of the sale. */
				__('Sale ends %s. Prices are in USD.', 'sticky-menu'),
				endDate
			)
		}
	};
};

export const welcomeInfo = (adminUrl = "") => ({
	// Hero card keyword chips
	keywords: ["Sticky Header", "Shortcode", "Sticky Modes"],
	keywordsLabel: "Features",

	// Getting Started tabbed steps
	gettingStarted: {
		tabs: [
			{
				key: "gutenberg",
				label: "Gutenberg",
				steps: [
					{
						num: 1,
						title: "Add the Block",
						body: "Open the block editor. Click <strong>+</strong> or type <strong>/Sticky Content</strong>.",
						link: { url: `${adminUrl}post-new.php`, label: "Open Editor" },
					},
					{
						num: 2,
						title: "Add Your Content",
						body: "Place any block, widget, or section inside the Sticky Content block.",
					},
					{
						num: 3,
						title: "Configure Sticky",
						body: "Choose a <strong>sticky mode</strong>, set triggers, offsets, and positions.",
					},
					{
						num: 4,
						title: "Style & Publish",
						body: "Adjust background, spacing, animation, and effects, then publish.",
					},
				],
			},
			{
				key: "shortcode",
				label: "Shortcode",
				steps: [
					{
						num: 1,
						title: "Create a ShortCode",
						body: "Go to <strong>Sticky Content</strong> in your admin menu and click <strong>Add New</strong>.",
						link: { url: `${adminUrl}post-new.php?post_type=smb`, label: "Add New" },
					},
					{
						num: 2,
						title: "Build & Publish",
						body: "Add your content, configure the sticky settings, and <strong>Publish</strong> the post.",
					},
					{
						num: 3,
						title: "Copy the Shortcode",
						body: "Go to <strong>Sticky Content -> ShortCodes</strong> to find and copy the shortcode (e.g. <code>[smb id=\"123\"]</code>).",
						link: { url: `${adminUrl}edit.php?post_type=smb`, label: "All ShortCodes" },
					},
					{
						num: 4,
						title: "Paste & Display",
						body: "Paste the shortcode into any post, page, widget, or page builder layout.",
					},
				],
			},
			{
				key: "elementor",
				label: "Elementor",
				steps: [
					{
						num: 1,
						title: "Create a ShortCode",
						body: "Go to <strong>Sticky Content -> Add New</strong> to build and publish a sticky section, then copy its shortcode.",
						link: { url: `${adminUrl}post-new.php?post_type=smb`, label: "Add New" },
					},
					{
						num: 2,
						title: "Edit with Elementor",
						body: "Open any post or page in the <strong>Elementor</strong> editor.",
					},
					{
						num: 3,
						title: "Add Shortcode Widget",
						body: "Search for the <strong>Shortcode</strong> widget in the Elementor elements panel and drag it into your layout.",
					},
					{
						num: 4,
						title: "Paste Shortcode",
						body: "Paste your shortcode (e.g., <code>[smb id=\"123\"]</code>) into the widget input field and save your changes.",
					},
				],
			},
			{
				key: "php",
				label: "PHP",
				steps: [
					{
						num: 1,
						title: "Get the ID",
						body: "Go to <strong>Sticky Content -> ShortCodes</strong> and note the <strong>ID</strong> of the section you want to embed.",
						link: { url: `${adminUrl}edit.php?post_type=smb`, label: "All ShortCodes" },
					},
					{
						num: 2,
						title: "Copy PHP Function",
						body: "Copy the WordPress <code>do_shortcode</code> function: <pre><code>&lt;?php echo do_shortcode('[smb id=\"YOUR_ID\"]'); ?&gt;</code></pre>",
					},
					{
						num: 3,
						title: "Insert in Template",
						body: "Open your theme or template files (e.g., <code>single.php</code>, <code>page.php</code>) in an editor.",
					},
					{
						num: 4,
						title: "Replace ID & Save",
						body: "Paste the code into your PHP file and replace <code>YOUR_ID</code> with the actual ID of your sticky section.",
					},
				],
			},
		],
	},

	// Changelogs — each list item starts with <strong>Type:</strong> for badges
	changelogs: [
		{
			version: "2.0.4 - 02 December, 2026",
			type: "new",
			list: [
				"<strong>New:</strong> Added a Black Friday deal page with live sale prices; the promotional banner and plugin action link now open it.",
			],
		},
		{
			version: "2.0.3",
			type: "update",
			list: [
				"<strong>Update</strong>: Added Black Friday & Cyber Monday (BFCM) promotional banner.",
			],
		},
		{
			version: "2.0.2 - 20 September, 2026",
			type: "new",
			list: [
				"<strong>New:</strong> Responsive Control — turn sticky on or off separately for Desktop, Tablet and Mobile.",
				"<strong>New:</strong> Floating Video — once the block scrolls out of view, the video, embed or image inside it keeps playing in a corner of the screen.",
				"<strong>New:</strong> Floating Video — pick which media floats with an ID or class selector, choose the corner, and set the player width per device.",
				"<strong>New:</strong> Floating Video — drag bar lets visitors move the floating player anywhere on screen with mouse or touch.",
				"<strong>New:</strong> Floating Video — close button so visitors can dismiss the floating player.",
				"<strong>New:</strong> Floating Video — entrance animations (Fade, Slide, Scale, Zoom) with an adjustable duration.",
			],
		},
		{
			version: "2.0.1 - 8 July, 2026",
			type: "update",
			list: ["<strong>Update:</strong> Added latest dashboard."],
		},
		{
			version: "2.0.0",
			type: "new",
			list: [
				"<strong>New:</strong> Universal Shortcodes — compatible with all page builders.",
				"<strong>New:</strong> Advanced Sticky Feature — multiple sticky modes, custom triggers, animations, and full design control.",
			],
		},
		{
			version: "1.0.2",
			type: "new",
			list: ["<strong>New:</strong> Universal Shortcodes — compatible with all page builders."],
		},
	],
	changelogsLimit: 6,
	changelogsReadMoreLabel: "View More Changelogs",

	// Pro upsell bullets (free users only)
	proFeatures: [
		"Universal Shortcodes: Compatible with all page builders",
		"Sticky Modes: While in View , After Scroll , Always",
		"Custom Start & End Triggers by ID, selector, or pixel",
		"Horizontal/Vertical Positions with Offset Units (px, %, em)",
		"Background & Sticky Background Customization",
		"Padding & Margin Control",
		"Borders & Sticky Borders",
		"Border Radius & Sticky Border Radius",
		"Shadow & Sticky Shadow Effects",
		"Z-Index Control",
		"Stick Within Container with Custom Section Selector",
		"Trigger on Scroll (px)",
		"Transition Animations: none, fade, slide, scale, zoom",
		"Transition Duration & Delay",
		"Easing Functions Control",
		"Opacity & Sticky Opacity Control",
		"Transform & Sticky Transform Control (Y, Scale, Zoom)",
		"Responsive Control: Sticky On/Off per Desktop, Tablet & Mobile",
		"Floating Video: Keeps Playing in a Corner After the Block Scrolls Away",
		"Floating Video Selector by ID or CSS Class",
		"Floating Player Corner & Per-Device Width",
		"Floating Video Drag with Mouse or Touch",
		"Floating Video Close Button",
		"Floating Video Animations: fade, slide, scale, zoom",
	],
});

export const demoInfo = {
	// allInOneLabel: 'See All Demos',
	// allInOneLink: 'https://apb.bplugins.com/all-demos-in-one-place/',
	demos:[{
				icon: '',
				title: 'Default',
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/default-sticky-content/'
			},
			{
				icon: '',
				title: 'While In View - Sticky',
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/while-in-view-sticky-content/'
			},
			{
				icon: '',
				title: 'Always - Sticky',
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/always-sticky-content-2/'
			},
			
			{
				icon: '',
				title: 'After Scroll - Sticky',
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/after-scroll-sticky-content/'
			},
			{
				icon: '',
				title: 'While In View - Sticky (Animation)',
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/while-in-view-sticky-content-animation/'
			},
			{
				icon: '',
				title: 'Always - Sticky (Animation)',
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/always-sticky-content-animation/'
			},
			{
				icon: '',
				title: 'After Scroll - Sticky (Animation)',
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/after-scroll-sticky-content-animation/'
			},
			
		]
}

export const pricingInfo = {
  logo: `https://ps.w.org/${slug}/assets/icon-128x128.png`, // Optional
  pluginId: 21019,
  planId: 35066,
  licenses: [1, 3, null],
  button: {
    label: "Buy Now ➜",
  },
  featured: {
    selected: 3, // choose from licenses item
  },
};