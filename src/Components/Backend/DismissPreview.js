// F11: editor preview of the close button. Mirrors the markup + CSS that
// render.php prints on the frontend (keep both in sync).
const ICONS = {
  x: <path fill="currentColor" d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />,
  circle: <path fill="currentColor" d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M5.354 4.646a.5.5 0 1 0-.708.708L7.293 8l-2.647 2.646a.5.5 0 0 0 .708.708L8 8.707l2.646 2.647a.5.5 0 0 0 .708-.708L8.707 8l2.647-2.646a.5.5 0 0 0-.708-.708L8 7.293z" />,
  bold: <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />,
};

// The same checks as render.php: anything but a plain colour or length is ignored.
const cssColor = (value) =>
  "string" === typeof value && /^(#([\da-f]{3}){1,2}|(rgba?|hsla?)\([\d.,%\s]+\))$/i.test(value) ? value : "currentColor";
const cssLength = (value) => (/^[\d.]+(px|em|rem|%|vw)?$/.test(value) ? value : "0px");

export const dismissPreviewCSS = (id, dismiss = {}, padding = {}) => {
  if (!dismiss?.enabled) return "";
  const size = Math.min(64, Math.max(10, parseInt(dismiss.size, 10) || 18));
  const box = size + 14;
  const side = "left" === dismiss.position ? "left" : "right";
  const padH = cssLength(padding?.horizontal);
  const s = `[data-block="${id}"]`;
  return `
    ${s} .smbStickyMenu{position:relative;padding-${side}:max(${padH}, ${box + 12}px) !important;}
    ${s} .smb-dismiss{position:absolute;top:50%;${side}:6px;transform:translateY(-50%);z-index:3;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:${box}px;height:${box}px;margin:0;padding:0;border:0;border-radius:50%;line-height:1;pointer-events:none;
      color:${cssColor(dismiss.color)};background:transparent;}
    ${s} .smb-dismiss svg{width:${size}px;height:${size}px;display:block;}
  `;
};

const DismissPreview = ({ dismiss = {} }) => {
  if (!dismiss?.enabled) return null;
  return (
    <span className="smb-dismiss" aria-hidden="true">
      <svg viewBox="0 0 16 16">{ICONS[dismiss.icon] || ICONS.x}</svg>
    </span>
  );
};

export default DismissPreview;
