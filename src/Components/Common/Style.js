
import { escapeHTML } from "../../../../bpl-tools/utils/common";
import {
  getBackgroundCSS,
  getSpaceCSS,
} from "../../../../bpl-tools/utils/getCSS";

import { closedBackground, isClosedSpace } from "../../utils/closedCss";
import { prefix } from "../../utils/data";


const Style = ({ attributes, id, uid }) => {
  const { background, padding } = attributes;
  // `uid` only when the page has the same id twice (view.js). :where() adds no weight, so site CSS wins as before.
  const mainSl = `#${CSS.escape(id)}${undefined === uid ? "" : `:where([data-stmb-uid="${uid}"])`}`;

  // F12 Reduced Motion: visitors who ask their system for less motion get
  // none - tiny durations instead of "none" so animationend handlers still run.
  const reducedMotionCSS =
    false !== attributes?.reducedMotion
      ? `
        @media (prefers-reduced-motion: reduce) {
          ${mainSl}, ${mainSl} .${prefix} {
            animation-duration: 0.01ms !important;
            animation-delay: 0s !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            transition-delay: 0s !important;
          }
        }
      `
      : "";

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: escapeHTML(`
          ${mainSl} .${prefix} {
            ${getBackgroundCSS(closedBackground(background))}
            ${isClosedSpace(padding) ? `padding: ${getSpaceCSS(padding)};` : ""}

                 }

          ${reducedMotionCSS}
        `),
      }}
    />
  );
};

export default Style;
