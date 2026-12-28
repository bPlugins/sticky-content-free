import { __ } from '@wordpress/i18n';

import pluginIcon from '../images/icon-128x128.png';
import pluginThumbnail from '../images/icon.svg';

const slug = 'sticky-menu-block';

export const dashboardInfo = (info) => {
	const { version, startUrl, adminUrl, googleFonts, googleFontsNonce } = info;

	return {
    name: `Sticky Content - Block`,
    displayName: `Sticky Content –  Block Make Any Section Sticky on Scroll`,
    description:
      __("Sticky Content helps you turn any element on your site into sticky with ease. You can make any block, widget, or section remain visible or appear and disappear as users scroll down the page. It is useful for creating sticky headers, sidebars, banners, call-to-action boxes, or any element you want to keep in view.", "sticky-menu-block"),
    slug,
    version,
 
 
    displayOurPlugins: false,
    // Bundled, so the dashboard loads nothing from WordPress.org.
    media: {
      logo: pluginIcon,
      thumbnail: pluginThumbnail,

    //   proThumbnail: `https://bplugins.com/wp-content/themes/b-technologies/assets/images/products/parallax-section.png`,
      // video: "https://www.youtube.com/watch?v=milYZrqLJsE",
      // isYoutube: false,
    },
    pages: {
      org: `https://wordpress.org/plugins/${slug}/`,
      // landing: `https://bplugins.com/products/${slug}/`,
      docs: "https://bblockswp.com/docs/sticky-content-block",
      pricing: `https://bplugins.com/products/${slug}/pricing`,
    },
    freemius: {
      product_id: 21019,
      plan_id: 35066,
      public_key: "ppk_3476589b8a3f4f7302274ae5e0e0f",
    },
    adminUrl,
    googleFonts,
    googleFontsNonce,
    startButton: {
      label: __("Start Now", "sticky-menu-block"),
      url: startUrl,
    },
  };
}

export const welcomeInfo = (adminUrl = "") => ({
	// Hero card keyword chips
	keywords: [__("Sticky Header", "sticky-menu-block"), __("Shortcode", "sticky-menu-block"), __("End Trigger", "sticky-menu-block")],
	keywordsLabel: __("Features", "sticky-menu-block"),

	// Getting Started tabbed steps
	gettingStarted: {
		tabs: [
			{
				key: "gutenberg",
				label: __("Gutenberg", "sticky-menu-block"),
				steps: [
					{
						num: 1,
						title: __("Add the Block", "sticky-menu-block"),
						body: __("Open the block editor. Click <strong>+</strong> or type <strong>/Sticky Content</strong>.", "sticky-menu-block"),
						link: { url: `${adminUrl}post-new.php`, label: __("Open Editor", "sticky-menu-block") },
					},
					{
						num: 2,
						title: __("Add Your Content", "sticky-menu-block"),
						body: __("Place any block, widget, or section inside the Sticky Content block.", "sticky-menu-block"),
					},
					{
						num: 3,
						title: __("Configure Sticky", "sticky-menu-block"),
						body: __("Set the <strong>top offset</strong>, the <strong>end trigger</strong> and the screen width range in the block sidebar.", "sticky-menu-block"),
					},
					{
						num: 4,
						title: __("Style & Publish", "sticky-menu-block"),
						body: __("Set the background and padding, then publish.", "sticky-menu-block"),
					},
				],
			},
			{
				key: "shortcode",
				label: __("Shortcode", "sticky-menu-block"),
				steps: [
					{
						num: 1,
						title: __("Create a ShortCode", "sticky-menu-block"),
						body: __("Go to <strong>Sticky Content</strong> in your admin menu and click <strong>Add New</strong>.", "sticky-menu-block"),
						link: { url: `${adminUrl}post-new.php?post_type=smb`, label: __("Add New", "sticky-menu-block") },
					},
					{
						num: 2,
						title: __("Build & Publish", "sticky-menu-block"),
						body: __("Add your content, configure the sticky settings, and <strong>Publish</strong> the post.", "sticky-menu-block"),
					},
					{
						num: 3,
						title: __("Copy the Shortcode", "sticky-menu-block"),
						body: __("Go to <strong>Sticky Content -> ShortCodes</strong> to find and copy the shortcode (e.g. <code>[smb id=\"123\"]</code>).", "sticky-menu-block"),
						link: { url: `${adminUrl}edit.php?post_type=smb`, label: __("All ShortCodes", "sticky-menu-block") },
					},
					{
						num: 4,
						title: __("Paste & Display", "sticky-menu-block"),
						body: __("Paste the shortcode into any post, page, widget, or page builder layout.", "sticky-menu-block"),
					},
				],
			},
			{
				key: "elementor",
				label: __("Elementor", "sticky-menu-block"),
				steps: [
					{
						num: 1,
						title: __("Create a ShortCode", "sticky-menu-block"),
						body: __("Go to <strong>Sticky Content -> Add New</strong> to build and publish a sticky section, then copy its shortcode.", "sticky-menu-block"),
						link: { url: `${adminUrl}post-new.php?post_type=smb`, label: __("Add New", "sticky-menu-block") },
					},
					{
						num: 2,
						title: __("Edit with Elementor", "sticky-menu-block"),
						body: __("Open any post or page in the <strong>Elementor</strong> editor.", "sticky-menu-block"),
					},
					{
						num: 3,
						title: __("Add Shortcode Widget", "sticky-menu-block"),
						body: __("Search for the <strong>Shortcode</strong> widget in the Elementor elements panel and drag it into your layout.", "sticky-menu-block"),
					},
					{
						num: 4,
						title: __("Paste Shortcode", "sticky-menu-block"),
						body: __("Paste your shortcode (e.g., <code>[smb id=\"123\"]</code>) into the widget input field and save your changes.", "sticky-menu-block"),
					},
				],
			},
			{
				key: "php",
				label: __("PHP", "sticky-menu-block"),
				steps: [
					{
						num: 1,
						title: __("Get the ID", "sticky-menu-block"),
						body: __("Go to <strong>Sticky Content -> ShortCodes</strong> and note the <strong>ID</strong> of the section you want to embed.", "sticky-menu-block"),
						link: { url: `${adminUrl}edit.php?post_type=smb`, label: __("All ShortCodes", "sticky-menu-block") },
					},
					{
						num: 2,
						title: __("Copy PHP Function", "sticky-menu-block"),
						body: __("Copy the WordPress <code>do_shortcode</code> function: <pre><code>&lt;?php echo do_shortcode('[smb id=\"YOUR_ID\"]'); ?&gt;</code></pre>", "sticky-menu-block"),
					},
					{
						num: 3,
						title: __("Insert in Template", "sticky-menu-block"),
						body: __("Open your theme or template files (e.g., <code>single.php</code>, <code>page.php</code>) in an editor.", "sticky-menu-block"),
					},
					{
						num: 4,
						title: __("Replace ID & Save", "sticky-menu-block"),
						body: __("Paste the code into your PHP file and replace <code>YOUR_ID</code> with the actual ID of your sticky section.", "sticky-menu-block"),
					},
				],
			},
		],
	},

	// Changelogs — each list item starts with <strong>Type:</strong> for badges
	changelogs: [
		{
			version: "2.1.0 - 27 December, 2026",
			type: "new",
			list: [
				"<strong>New:</strong> No-Jump sticky engine for new blocks. Existing blocks keep the Classic engine.",
				"<strong>New:</strong> Top offset per device, admin bar offset and automatic anchor offset.",
				"<strong>New:</strong> End Trigger — stop at a container, an element, the footer or after a number of pixels.",
				"<strong>New:</strong> Smart Header, bottom sticky bar, sticky sidebar, close button, reading progress bar and back-to-top button.",
				"<strong>New:</strong> Typography, animation, hover & click, position and responsive settings for blocks inside Sticky Content.",
				"<strong>New:</strong> Sticky preview in the editor toolbar.",
				"<strong>New:</strong> Load Google Fonts setting, off until an administrator turns it on.",
				"<strong>Update:</strong> The dashboard no longer loads data, images or fonts from other servers.",
				"<strong>Update:</strong> Removed the opt-in screen, promotional banner and deal page.",
				"<strong>Update:</strong> The Classic engine is now part of the plugin's own script. Pages without a Classic block no longer load jQuery for it.",
				"<strong>Update:</strong> A shortcode with the id of a page or post shows only its Sticky Content blocks.",
				"<strong>Fix:</strong> Security hardening for saved block settings, the shortcode and the Start Now link.",
				"<strong>Fix:</strong> Bars using the Classic engine sometimes did not stick in Safari.",
				"<strong>Fix:</strong> Dashboard on WordPress 6.5, the Widgets screen, and shortcodes that included themselves.",
			],
		},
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
				"<strong>New:</strong> Responsive Control (Pro) — turn sticky on or off separately for Desktop, Tablet and Mobile.",
				"<strong>New:</strong> Floating Video (Pro) — once the block scrolls out of view, the video, embed or image inside it keeps playing in a corner of the screen.",
				"<strong>New:</strong> Floating Video (Pro) — pick which media floats with an ID or class selector, choose the corner, and set the player width per device.",
				"<strong>New:</strong> Floating Video (Pro) — drag bar lets visitors move the floating player anywhere on screen with mouse or touch.",
				"<strong>New:</strong> Floating Video (Pro) — close button so visitors can dismiss the floating player.",
				"<strong>New:</strong> Floating Video (Pro) — entrance animations (Fade, Slide, Scale, Zoom) with an adjustable duration.",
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
				"<strong>New:</strong> Advanced Sticky Feature (Pro) — multiple sticky modes, custom triggers, animations, and full design control.",
			],
		},
		{
			version: "1.0.2",
			type: "new",
			list: ["<strong>New:</strong> Universal Shortcodes — compatible with all page builders."],
		},
	],
	changelogsLimit: 6,
	changelogsReadMoreLabel: __("View More Changelogs", "sticky-menu-block"),

});

export const demoInfo = () => ({
	// allInOneLabel: 'See All Demos',
	// allInOneLink: 'https://apb.bplugins.com/all-demos-in-one-place/',
	demos:[{
				icon: '',
				title: __('Default', 'sticky-menu-block'),
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/default-sticky-content/'
			},
			{
				icon: '',
				title: __('While In View - Sticky (Pro)', 'sticky-menu-block'),
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/while-in-view-sticky-content/'
			},
			{
				icon: '',
				title: __('Always - Sticky (Pro)', 'sticky-menu-block'),
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/always-sticky-content-2/'
			},
			
			{
				icon: '',
				title: __('After Scroll - Sticky (Pro)', 'sticky-menu-block'),
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/after-scroll-sticky-content/'
			},
			{
				icon: '',
				title: __('While In View - Sticky (Animation) (Pro)', 'sticky-menu-block'),
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/while-in-view-sticky-content-animation/'
			},
			{
				icon: '',
				title: __('Always - Sticky (Animation) (Pro)', 'sticky-menu-block'),
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/always-sticky-content-animation/'
			},
			{
				icon: '',
				title: __('After Scroll - Sticky (Animation) (Pro)', 'sticky-menu-block'),
				description: '',
				category: '',
				type: 'iframe',
				url: 'https://bblockswp.com/demo/after-scroll-sticky-content-animation/'
			},
			
		]
});

export const pricingInfo = () => ({
  pluginId: 21019,
  planId: 35066,
  licenses: [1, 3, null],
  button: {
    label: __("Buy Now ➜", "sticky-menu-block"),
  },
  featured: {
    selected: 3, // choose from licenses item
  },
});
