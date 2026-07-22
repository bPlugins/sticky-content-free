const $ = jQuery;
import { createRoot } from 'react-dom/client';


import './style.scss';
import { prefix } from './utils/data';
import Style from './Components/Common/Style';
import StickyContent from './Components/Frontend/StickyContent';


document.addEventListener('DOMContentLoaded', () => {
	const stickyEls = document.querySelectorAll('.wp-block-smb-sticky');
	stickyEls.forEach(stickyEl => {
		const attributes = JSON.parse(stickyEl.dataset.attributes);
		const { topPosition, minScreenWidth, maxScreenWidth, } = attributes;
		const innerContent = stickyEl.innerHTML;
		const tempDiv = document.createElement("div");
        tempDiv.innerHTML = innerContent;

		createRoot(stickyEl).render(<>
			<Style attributes={attributes} id={stickyEl.id} />

			<StickyContent content={tempDiv.innerHTML} attributes={attributes}  id={stickyEl.id} />
		</>);

		
			$(document).ready(function() {				
				setTimeout(() => {
					$(`#${stickyEl.id} .${prefix}`).stickThis({
						top: topPosition,
						minscreenwidth: minScreenWidth,
						maxscreenwidth: maxScreenWidth,
						zindex: 1,
						debugmode: false,
						pushup: ''
					});
				}, 0);
			});
		
		stickyEl?.removeAttribute('data-attributes')
	});
});
