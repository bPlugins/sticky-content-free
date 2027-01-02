/**
 * Runs `callback` once, at DOMContentLoaded, exactly as a plain listener does. When a speed plugin loads the script
 * after that event, it runs at once.
 *
 * readyState alone is not enough: WordPress prints these scripts with `defer`, and they run while it is already
 * 'interactive' but before the event. Starting there would change the order on every page.
 */
export const whenPageReady = (callback) => {
	let started = false;
	const start = () => {
		if (!started) {
			started = true;
			callback();
		}
	};

	const isPast = 'complete' === document.readyState
		|| ('interactive' === document.readyState && window.performance?.getEntriesByType?.('navigation')[0]?.domContentLoadedEventStart > 0);

	if (isPast) {
		start();
		return;
	}

	document.addEventListener('DOMContentLoaded', start);
	window.addEventListener('load', start); // In case the event had passed and the browser could not say so.
};
