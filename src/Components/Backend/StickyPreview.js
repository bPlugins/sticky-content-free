// F23 Live Sticky Preview in the Editor (free).
// A toolbar toggle Normal / Sticky shows the block in its sticky state inside
// the editor canvas, without saving: it is pinned like on the frontend.
// "Simulate scroll" scrolls the canvas so the pinning can be seen. The
// preview follows the editor's device preview: where sticky is switched off
// for that device (Min / Max Screen Width) it says so instead of pinning.
// Nothing here is saved to the block.
import { __, sprintf } from "@wordpress/i18n";
import { BlockControls } from "@wordpress/block-editor";
import { ToolbarGroup, ToolbarButton } from "@wordpress/components";
import { MOBILE_BREAKPOINT, TABLET_BREAKPOINT } from "../../utils/data";
import { toPx } from "../Frontend/stickyOffset";

const DEVICE_WIDTH = { desktop: 1280, tablet: 800, mobile: 390 };
const DEVICE_NAME = {
  desktop: __("Desktop", "sticky-menu-block"),
  tablet: __("Tablet", "sticky-menu-block"),
  mobile: __("Mobile", "sticky-menu-block"),
};

export const canvas = () => {
  const iframe = document.querySelector('iframe[name="editor-canvas"]');
  return {
    doc: iframe?.contentDocument || document,
    win: iframe?.contentWindow || window,
    iframe,
  };
};

// Is the block sticky on the previewed device? { active, reason }
export const stickyFor = (attributes, device) => {
  const dev = DEVICE_WIDTH[device] ? device : "desktop";
  const w = { desktop: Math.max(TABLET_BREAKPOINT + 1, DEVICE_WIDTH.desktop), tablet: DEVICE_WIDTH.tablet, mobile: Math.min(MOBILE_BREAKPOINT, DEVICE_WIDTH.mobile) }[dev];
  const min = parseInt(attributes.minScreenWidth, 10) || 0;
  const max = parseInt(attributes.maxScreenWidth, 10) || 99999;
  if (w < min || w > max) {
    return { active: false, reason: sprintf(__("Not sticky on %s (Min / Max Screen Width)", "sticky-menu-block"), DEVICE_NAME[dev]) };
  }
  return { active: true };
};

// Classes for the block wrapper in the editor.
export const previewClasses = (attributes, state, active) => {
  if ("sticky" !== state) return "";
  if (!active) return "stmb-preview-sticky stmb-preview-off";
  return "stmb-preview-sticky stmb-is-sticky-state stmb-is-stuck";
};

// CSS for the sticky state of this block in the canvas.
export const previewCSS = (attributes, clientId, id, state, check, device) => {
  if ("sticky" !== state) return "";
  const s = `[data-block="${clientId}"]`;
  const badge = check.active
    ? sprintf(__("Sticky state · %s", "sticky-menu-block"), DEVICE_NAME[device] || DEVICE_NAME.desktop)
    : check.reason;
  const rules = [
    `${s}.stmb-preview-sticky{outline:2px dashed ${check.active ? "#7c3aed" : "#d63638"};outline-offset:3px;}`,
    `${s}.stmb-preview-sticky::before{content:${JSON.stringify(badge)};position:absolute;top:-24px;right:0;z-index:40;padding:2px 8px;border-radius:3px;background:${check.active ? "#7c3aed" : "#d63638"};color:#fff;font:600 11px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;pointer-events:none;white-space:nowrap;}`,
    `body.stmb-sim-scroll .is-root-container{padding-bottom:150vh !important;}`,
  ];
  if (!check.active) {
    rules.push(`${s}.stmb-preview-sticky{position:relative;}`);
    return rules.join("\n");
  }

  // Pin it in the canvas the way the frontend does.
  const edge = attributes.stickyEdge?.edge || "top";
  const gap = Math.max(0, parseFloat(attributes.stickyEdge?.gap) || 0);
  const z = 30;
  const { desktop = "", tablet = "", mobile = "" } = attributes.stickyOffset || {};
  const extra = { desktop, tablet: tablet || desktop, mobile: mobile || tablet || desktop }[device] ?? desktop;
  const top = Math.max(0, (parseFloat(attributes.topPosition) || 0) + toPx(extra));
  if ("bottom" === edge) {
    rules.push(`${s}.stmb-preview-sticky{position:sticky;bottom:${gap}px;top:auto;z-index:${z};}`);
    rules.push(`${s}.stmb-preview-sticky::before{top:auto;bottom:calc(100% + 4px);}`);
  } else if (attributes.sidebarMode?.enabled) {
    rules.push(`${s}.stmb-preview-sticky{position:sticky;top:${top}px;z-index:${z};}`);
  } else {
    rules.push(`${s}.stmb-preview-sticky{position:sticky;top:${top}px;z-index:${z};}`);
    rules.push(`${s}.stmb-preview-sticky::before{top:auto;bottom:-24px;}`);
  }
  return rules.join("\n");
};

// Scroll the canvas down and back so the pinning can be seen.
const simulateScroll = (clientId) => {
  const { doc, win, iframe } = canvas();
  const el = doc.querySelector(`[data-block="${clientId}"]`);
  if (!el) return;
  const scroller = iframe
    ? doc.scrollingElement || doc.documentElement
    : el.closest(".interface-interface-skeleton__content") || doc.scrollingElement;
  if (!scroller || scroller.__stmbSim) return;
  scroller.__stmbSim = true;
  doc.body.classList.add("stmb-sim-scroll"); // room to scroll on short pages

  const reduce = win.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const start = scroller.scrollTop;
  const view = iframe ? win.innerHeight : scroller.clientHeight;
  const distance = Math.max(300, Math.min(900, Math.round(view * 0.9)));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const animate = (from, to, ms) =>
    new Promise((resolve) => {
      if (reduce) {
        scroller.scrollTop = to;
        return setTimeout(resolve, 600);
      }
      // One clock for both ends: the canvas iframe's rAF timestamps use a
      // different time origin than this window's performance.now().
      const t0 = performance.now();
      const step = () => {
        const p = Math.min(1, Math.max(0, (performance.now() - t0) / ms));
        scroller.scrollTop = from + (to - from) * ease(p);
        p < 1 ? win.requestAnimationFrame(step) : resolve();
      };
      win.requestAnimationFrame(step);
    });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  animate(start, start + distance, 1800)
    .then(() => wait(900))
    .then(() => animate(start + distance, start, 1200))
    .then(() => {
      doc.body.classList.remove("stmb-sim-scroll");
      scroller.__stmbSim = false;
    });
};

export const StickyPreviewToolbar = ({ state, setState, clientId }) => (
  <BlockControls group="other">
    <ToolbarGroup className="stmbPreviewToolbar" label={__("Sticky preview", "sticky-menu-block")}>
      <ToolbarButton
        isPressed={"sticky" !== state}
        onClick={() => setState("normal")}
        label={__("Show the normal state", "sticky-menu-block")}
        showTooltip
      >
        {__("Normal", "sticky-menu-block")}
      </ToolbarButton>
      <ToolbarButton
        isPressed={"sticky" === state}
        onClick={() => setState("sticky")}
        label={__("Show the sticky state (preview only, not saved)", "sticky-menu-block")}
        showTooltip
      >
        {__("Sticky", "sticky-menu-block")}
      </ToolbarButton>
      <ToolbarButton
        icon="controls-play"
        label={__("Simulate scroll", "sticky-menu-block")}
        showTooltip
        onClick={() => {
          setState("sticky");
          setTimeout(() => simulateScroll(clientId), 60);
        }}
      />
    </ToolbarGroup>
  </BlockControls>
);
