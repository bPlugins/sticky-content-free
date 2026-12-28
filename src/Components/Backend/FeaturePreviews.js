// Editor previews for F16 (progress bar / back-to-top). They mirror the
// markup render.php prints, so the frontend styles from style.scss apply
// unchanged (keep both in sync). Saved colours and numbers are checked like render.php does.
import { cssColor } from "../../utils/cssColor";

const within = (value, min, max, fallback) => Math.min(max, Math.max(min, parseInt(value ?? fallback, 10) || 0));



const BTT_ICONS = {
  arrow: <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />,
  chevron: <path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />,
  caret: <path d="M12 7l7 9H5z" fill="currentColor" />,
  double: <path d="M6 12l6-6 6 6M6 18l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />,
};

const PROGRESS_CLASS = {
  barTop: "stmb-progress-bar stmb-progress-top",
  barBottom: "stmb-progress-bar stmb-progress-bottom",
  pageTop: "stmb-progress-page stmb-progress-top",
  pageBottom: "stmb-progress-page stmb-progress-bottom",
};

// F16: shown at 40% when the editor canvas cannot scroll; with a scrollable
// canvas the CSS scroll-driven animation follows the canvas scroll.
export const ProgressPreview = ({ progress = {} }) => {
  if (!progress?.enabled) return null;
  const pos = PROGRESS_CLASS[progress.position] ? progress.position : "barBottom";
  return (
    <div
      className={`stmb-progress ${PROGRESS_CLASS[pos]} stmb-progress-preview`}
      aria-hidden="true"
      style={{
        "--stmb-p-h": `${Math.min(20, Math.max(1, parseInt(progress.thickness, 10) || 4))}px`,
        "--stmb-p-color": cssColor(progress.color, "#2563eb"),
        ...(cssColor(progress.track) ? { "--stmb-p-track": cssColor(progress.track) } : {}),
        "--stmb-progress": 0.4,
      }}
    >
      <span className="stmb-progress-fill" />
    </div>
  );
};

// F16: the floating button, visible while the block is selected.
export const BackToTopPreview = ({ backToTop = {} }) => {
  if (!backToTop?.enabled) return null;
  const side = "left" === backToTop.side ? "left" : "right";
  return (
    <span
      className={`stmb-to-top stmb-to-top-${side} stmb-to-top-show stmb-to-top-preview`}
      aria-hidden="true"
      style={{
        "--stmb-tt-size": `${Math.min(90, Math.max(28, parseInt(backToTop.size, 10) || 46))}px`,
        "--stmb-tt-x": `${within(backToTop.offsetX, 0, 300, 24)}px`,
        "--stmb-tt-y": `${within(backToTop.offsetY, 0, 300, 24)}px`,
        "--stmb-tt-radius": `${within(backToTop.radius, 0, 50, 50)}%`,
        "--stmb-tt-color": cssColor(backToTop.color, "#ffffff"),
        "--stmb-tt-bg": cssColor(backToTop.bg, "#1e293b"),
      }}
    >
      <svg viewBox="0 0 24 24">{BTT_ICONS[backToTop.icon] || BTT_ICONS.arrow}</svg>
    </span>
  );
};

