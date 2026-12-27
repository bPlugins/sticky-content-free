const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const ESLintPlugin = require('eslint-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

const plugins = defaultConfig.plugins.filter(p => {
	if (Object.values(p).length === 2 && Object.values(p)?.[1]['filename'] && Object.values(p)?.[1]['filename'] === '[name]-rtl.css') {
		return false;
	}
	return true;
});

module.exports = {
	...defaultConfig,
		entry: {
		...defaultConfig.entry(),
		'admin-dashboard': './src/admin/dashboard.js',
		'admin-post': './src/admin/post.js'
	} ,
	plugins: [
		...plugins,
		new ESLintPlugin(),
		// Licence texts of the bundled dashboard fonts, next to the font files.
		new CopyWebpackPlugin({ patterns: [{ from: 'src/admin/fonts/OFL-*.txt', to: 'fonts/[name][ext]' }] })
	],
	optimization: {}
};