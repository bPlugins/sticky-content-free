// Only the Classic engine uses jQuery; render.php loads it on pages with such a block.
const jQueryAtLoad = window.jQuery;
const getJQuery = () => jQueryAtLoad || window.jQuery;

import { createRoot } from 'react-dom/client';


import './style.scss';
import { prefix } from './utils/data';
import Style from './Components/Common/Style';
import StickyContent from './Components/Frontend/StickyContent';
import { initClassic } from './Components/Frontend/classicEngine';
import { initNoJump } from './Components/Frontend/noJumpEngine';
import { registerAnchorOffset } from './Components/Frontend/anchorOffset';
import { getExtraTop } from './Components/Frontend/stickyOffset';
import { initStopPoint } from './Components/Frontend/stopPoint';
import { initSmartHeader } from './Components/Frontend/smartHeader';
import { getEdge, initEdgeSticky } from './Components/Frontend/edgeSticky';
import { isSidebar, initSidebar } from './Components/Frontend/sidebarMode';
import { initDismiss } from './Components/Frontend/dismiss';
import { initScrollHelpers } from './Components/Frontend/scrollHelpers';
import './Layers/style.scss';
import { initLayers } from './Layers/runtime';
import { whenPageReady } from './utils/whenPageReady';

// The block's style tag next to the server-rendered content (engines that
// keep the original markup instead of re-rendering it).
const mountStyle = (stickyEl, attributes) => {
	const styleHost = document.createElement('div');
	styleHost.className = 'stmbStyleHost';
	styleHost.style.display = 'none';
	stickyEl.prepend(styleHost);
	createRoot(styleHost).render(<Style attributes={attributes} id={stickyEl.id} uid={stickyEl.dataset.stmbUid} />);
};

// The id render.php gives a block. The style tag is built from it, so an element with any other id (markup typed by
// hand with the block's class) is not started.
const BLOCK_ID = /^smbStickyMenu-\d+$/;

// The settings render.php printed on a block, or null when they cannot be read.
const readAttributes = (stickyEl) => {
	try {
		return JSON.parse(stickyEl.dataset.attributes);
	} catch (e) {
		return null;
	}
};

// The classic engine replaces the bar the server printed. Its sticky script must get the new bar: with the old one it
// fails and the bar never sticks. Safari often draws the new bar later than the other browsers.
const RENDER_CHECK_MS = 10;
const RENDER_WAIT_MS = 5000;

const whenReplaced = (stickyEl, serverBar, callback) => {
	const startedAt = Date.now();
	const check = () => {
		if (serverBar && stickyEl.contains(serverBar) && Date.now() - startedAt < RENDER_WAIT_MS) {
			setTimeout(check, RENDER_CHECK_MS);
			return;
		}
		callback();
	};
	check();
};

// Normally jQuery is there already. A plugin that delays scripts can load it a little later.
const whenJQuery = (callback) => {
	const startedAt = Date.now();
	const check = () => {
		const $ = getJQuery();
		if ($) {
			callback($);
		} else if (Date.now() - startedAt < RENDER_WAIT_MS) {
			setTimeout(check, RENDER_CHECK_MS);
		}
	};
	check();
};

whenPageReady(() => {
	// F16 progress bar / back-to-top: page-wide, they only act when
	// render.php printed their markup.
	initScrollHelpers();

	const stickyEls = document.querySelectorAll('.wp-block-smb-sticky');
	stickyEls.forEach((stickyEl, index) => {
		if (!BLOCK_ID.test(stickyEl.id)) {
			return;
		}

		// Markup typed by hand can carry the id of a real block. Only then does each element get its own number.
		if (document.querySelectorAll(`#${stickyEl.id}`).length > 1) {
			stickyEl.dataset.stmbUid = index;
		}

		const attributes = readAttributes(stickyEl);

		// Leave this block as the server printed it and go on with the others.
		if (!attributes) {
			return;
		}

		const { topPosition, minScreenWidth, maxScreenWidth, } = attributes;

		// F11: close button (rendered by render.php).
		if (attributes.dismiss?.enabled) {
			initDismiss();
		}

		// F7: bottom bar. Positioned by render.php and pinned all the time,
		// so the top-sticky engines are skipped.
		if (getEdge(attributes)) {
			mountStyle(stickyEl, attributes);
			initEdgeSticky(stickyEl, attributes);
			stickyEl.removeAttribute('data-attributes');
			return;
		}

		// F9: sticky sidebar - native sticky inside the parent column.
		if (isSidebar(attributes)) {
			mountStyle(stickyEl, attributes);
			initSidebar(stickyEl, attributes);
			stickyEl.removeAttribute('data-attributes');
			return;
		}

		// F1 No-Jump engine. The server-rendered content is left untouched -
		// only the block's style tag is mounted next to it.
		if ('noJump' === attributes.stickyEngine) {
			mountStyle(stickyEl, attributes);
			initNoJump(stickyEl, {
				// F3: Top Position + flexible offset + admin bar, recalculated on resize
				top: () => (parseFloat(topPosition) || 0) + getExtraTop(attributes, stickyEl),
				minScreenWidth,
				maxScreenWidth,
			});
			registerAnchorOffset(stickyEl, attributes);
			initStopPoint(stickyEl, attributes);
			initSmartHeader(stickyEl, attributes);
			stickyEl.removeAttribute('data-attributes');
			return;
		}

		// Classic engine (blocks saved before the No-Jump engine existed).
		const innerContent = stickyEl.innerHTML;
		const serverBar = stickyEl.querySelector(`.${prefix}`);
		const tempDiv = document.createElement("div");
        tempDiv.innerHTML = innerContent;

		createRoot(stickyEl).render(<>
			<Style attributes={attributes} id={stickyEl.id} uid={stickyEl.dataset.stmbUid} />

			<StickyContent content={tempDiv.innerHTML} attributes={attributes}  id={stickyEl.id} />
		</>);


		whenJQuery(($) => {
			$(document).ready(() => {
				setTimeout(() => whenReplaced(stickyEl, serverBar, () => {
					// F3: add the flexible offset + admin bar (0 for old blocks).
					const extraTop = getExtraTop(attributes, stickyEl);
					// A selector, not the element: an outer classic bar replaces the bars inside it with a copy.
					const uid = stickyEl.dataset.stmbUid;
					const scope = undefined === uid ? '' : `#${stickyEl.id}[data-stmb-uid="${uid}"]`;
					initClassic($, `${scope || `#${stickyEl.id}`} .${prefix}`, {
						top: extraTop ? (parseFloat(topPosition) || 0) + extraTop : topPosition,
						minScreenWidth,
						maxScreenWidth,
						zIndex: 1,
						scope,
					});
				}), 0);
			});
		});

		registerAnchorOffset(stickyEl, attributes);
		initStopPoint(stickyEl, attributes);
		initSmartHeader(stickyEl, attributes);
		stickyEl?.removeAttribute('data-attributes')
	});

	// Inner-block layers (src/Layers): after the engines took their copy of each block's HTML.
	initLayers();
});
