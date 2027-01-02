#!/usr/bin/env node
/**
 * Release integrity checks (no build required):
 *  - src/block.json and build/block.json are semantically identical
 *  - src/render.php and build/render.php are identical (line endings ignored)
 *  - every build entry has its .asset.php, .js and .css that block.json / PHP enqueue
 *  - plugin header Version == STMB_VERSION == readme.txt Stable tag == version in src/block.json (cache key of the block styles)
 *  - readme.txt has a changelog entry for the Stable tag
 */
const fs = require('fs');
const path = require('path');
const { isDeepStrictEqual } = require('util');

const root = path.resolve(__dirname, '..', '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));
const errors = [];

// block.json sync
if (!isDeepStrictEqual(JSON.parse(read('src/block.json')), JSON.parse(read('build/block.json')))) {
	errors.push('src/block.json and build/block.json differ: rebuild, or src was changed without building');
}

// render.php sync
const norm = (s) => s.replace(/\r\n/g, '\n').trimEnd();
if (norm(read('src/render.php')) !== norm(read('build/render.php'))) {
	errors.push('src/render.php and build/render.php differ: rebuild with --webpack-copy-php');
}

// build files that PHP / block.json load
const required = [
	'build/index.js', 'build/index.css', 'build/index.asset.php',
	'build/view.js', 'build/view.css', 'build/view.asset.php',
	'build/admin-dashboard.js', 'build/admin-dashboard.css', 'build/admin-dashboard.asset.php',
	'build/admin-post.js', 'build/admin-post.css', 'build/admin-post.asset.php',
	'build/render.php', 'build/block.json',
];
required.filter((f) => !exists(f)).forEach((f) => errors.push(`missing ${f}`));

// version consistency
const main = read('index.php');
const readme = read('readme.txt');
const header = main.match(/^\s*\*\s*Version:\s*([^\s]+)/m)?.[1];
const fallback = main.match(/define\(\s*'STMB_VERSION'\s*,\s*'([^']+)'\s*\)/)?.[1];
const stable = readme.match(/^Stable tag:\s*([^\s]+)/m)?.[1];

if (!header || !fallback || !stable) {
	errors.push(`could not read versions (header=${header}, STMB_VERSION=${fallback}, Stable tag=${stable})`);
} else if (header !== fallback || header !== stable) {
	errors.push(`version mismatch: header=${header}, STMB_VERSION=${fallback}, readme Stable tag=${stable}`);
} else if (!new RegExp(`^=\\s*${stable.replace(/\./g, '\\.')}\\b`, 'm').test(readme)) {
	errors.push(`readme.txt has no changelog entry "= ${stable} ..."`);
}

const blockVersion = JSON.parse(read('src/block.json')).version;
if (blockVersion !== header) {
	errors.push(`version mismatch: src/block.json=${blockVersion}, header=${header}`);
}

if (errors.length) {
	console.error('Integrity check FAILED:\n');
	errors.forEach((e) => console.error(`  ✖ ${e}`));
	process.exit(1);
}
console.log(`Integrity OK (version ${header}; block.json + render.php in sync; build files present).`);
