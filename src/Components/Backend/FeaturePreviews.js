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
  barTop: "smb-progress-bar smb-progress-top",
  barBottom: "smb-progress-bar smb-progress-bottom",
  pageTop: "smb-progress-page smb-progress-top",
  pageBottom: "smb-progress-page smb-progress-bottom",
};

// F16: shown at 40% when the editor canvas cannot scroll; with a scrollable
// canvas the CSS scroll-driven animation follows the canvas scroll.
export const ProgressPreview = ({ progress = {} }) => {
  if (!progress?.enabled) return null;
  const pos = PROGRESS_CLASS[progress.position] ? progress.position : "barBottom";
  return (
    <div
      className={`smb-progress ${PROGRESS_CLASS[pos]} smb-progress-preview`}
      aria-hidden="true"
      style={{
        "--smb-p-h": `${Math.min(20, Math.max(1, parseInt(progress.thickness, 10) || 4))}px`,
        "--smb-p-color": cssColor(progress.color, "#2563eb"),
        ...(cssColor(progress.track) ? { "--smb-p-track": cssColor(progress.track) } : {}),
        "--smb-progress": 0.4,
      }}
    >
      <span className="smb-progress-fill" />
    </div>
  );
};

// F16: the floating button, visible while the block is selected.
export const BackToTopPreview = ({ backToTop = {} }) => {
  if (!backToTop?.enabled) return null;
  const side = "left" === backToTop.side ? "left" : "right";
  return (
    <span
      className={`smb-to-top smb-to-top-${side} smb-to-top-show smb-to-top-preview`}
      aria-hidden="true"
      style={{
        "--smb-tt-size": `${Math.min(90, Math.max(28, parseInt(backToTop.size, 10) || 46))}px`,
        "--smb-tt-x": `${within(backToTop.offsetX, 0, 300, 24)}px`,
        "--smb-tt-y": `${within(backToTop.offsetY, 0, 300, 24)}px`,
        "--smb-tt-radius": `${within(backToTop.radius, 0, 50, 50)}%`,
        "--smb-tt-color": cssColor(backToTop.color, "#ffffff"),
        "--smb-tt-bg": cssColor(backToTop.bg, "#1e293b"),
      }}
    >
      <svg viewBox="0 0 24 24">{BTT_ICONS[backToTop.icon] || BTT_ICONS.arrow}</svg>
    </span>
  );
};

