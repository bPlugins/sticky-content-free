import { fontUrls } from './utils';

/**
 * Loads a layer's Google font (family + chosen weight/italic) into the editor: the top document and the
 * iframed canvas, once per URL. The frontend is handled by SMBL\Layers::enqueueFonts() from render.php.
 */
export const loadEditorFont = typo => {
	const urls = fontUrls(typo);
	if (!urls.length) return;

	const docs = [document];
	const canvas = document.querySelector('iframe[name="editor-canvas"]');
	if (canvas?.contentDocument) docs.push(canvas.contentDocument);

	urls.forEach(href => {
		const id = `smbl-font-${href.replace(/^.*family=/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

		docs.forEach(doc => {
			if (!doc?.head || doc.getElementById(id)) return;

			const link = doc.createElement('link');
			link.id = id;
			link.rel = 'stylesheet';
			link.href = href;
			doc.head.appendChild(link);
		});
	});
};
