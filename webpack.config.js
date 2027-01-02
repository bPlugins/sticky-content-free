const path = require('path');
const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const ESLintPlugin = require('eslint-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const AssetPhpGuardPlugin = require('./tools/asset-php-guard-plugin');
const ScopeEditorCssPlugin = require('./tools/scope-editor-css-plugin');

const plugins = defaultConfig.plugins.filter(p => {
	if (Object.values(p).length === 2 && Object.values(p)?.[1]['filename'] && Object.values(p)?.[1]['filename'] === '[name]-rtl.css') {
		return false;
	}
	return true;
});

const bplTools = path.resolve(__dirname, '../bpl-tools');

// Packages the shared bpl-tools source imports. They always come from this plugin's node_modules, so a build
// needs no install inside bpl-tools and gives the same result everywhere.
const shared = ['@dnd-kit/core', '@dnd-kit/modifiers', '@dnd-kit/sortable', '@dnd-kit/utilities', 'ace-builds', 'immer', 'react-ace', 'select-pure'];

module.exports = {
	...defaultConfig,
		entry: {
		...defaultConfig.entry(),
		'admin-dashboard': './src/admin/dashboard.js',
		'admin-post': './src/admin/post.js'
	} ,
	resolve: {
		...defaultConfig.resolve,
		alias: {
			...defaultConfig.resolve?.alias,
			...Object.fromEntries(shared.map(name => [name, path.resolve(__dirname, 'node_modules', name)])),
		},
	},
	module: {
		...defaultConfig.module,
		rules: [
			...defaultConfig.module.rules,
			// The plugin's text domain for bpl-tools strings, which have none. See tools/add-text-domain-loader.js.
			{
				test: /\.js$/,
				include: bplTools,
				exclude: /node_modules/,
				enforce: 'pre',
				use: [path.resolve(__dirname, 'tools/add-text-domain-loader.js')],
			},
			// No "unlock" wording, crown or padlock, and no unused helper. See tools/reword-bpl-tools-loader.js.
			{
				test: /bpl-tools[\\/](Admin[\\/](Demos[\\/]index|Header[\\/]Free|Welcome[\\/](Overview[\\/]Free|GettingStarted[\\/]index)|(Pricing|FeatureCompare)[\\/]Base|utils[\\/]icons)|Components[\\/](Notice[\\/]index|Device[\\/]Device)|utils[\\/](icons|common))\.js$/,
				enforce: 'pre',
				use: [path.resolve(__dirname, 'tools/reword-bpl-tools-loader.js')],
			},
			// Shared bpl-tools classes get this plugin's prefix. See tools/library-classes.js.
			{
				test: /\.js$/,
				include: [bplTools, path.resolve(__dirname, 'src')],
				exclude: /node_modules/,
				enforce: 'pre',
				use: [path.resolve(__dirname, 'tools/prefix-library-classes-loader.js')],
			},
		],
	},
	plugins: [
		...plugins,
		new ESLintPlugin(),
		// ABSPATH guard in every generated *.asset.php.
		new AssetPhpGuardPlugin(),
		// bpl-tools' global editor rules limited to this plugin. See tools/scope-editor-css-plugin.js.
		new ScopeEditorCssPlugin(),
		// Licence texts of the bundled dashboard fonts, next to the font files.
		new CopyWebpackPlugin({ patterns: [{ from: 'src/admin/fonts/OFL-*.txt', to: 'fonts/[name][ext]' }] })
	],
	optimization: {}
};
