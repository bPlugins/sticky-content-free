import { InnerBlocks, useBlockProps } from "@wordpress/block-editor";
import { withSelect } from "@wordpress/data";
import { __ } from "@wordpress/i18n";
import { useState, useEffect } from "react";
import Settings from "./Settings/Settings";
import Style from "../Common/Style";
import { prefix } from "../../utils/data";
import ClipBoard from "./ClipBoard";
import DismissPreview, { dismissPreviewCSS } from "./DismissPreview";
import { ProgressPreview, BackToTopPreview } from "./FeaturePreviews";
import { StickyPreviewToolbar, stickyFor, previewClasses, previewCSS } from "./StickyPreview";

// F4 live preview: find the element the sticky content will stop at, inside
// the editor canvas. Block anchors are not printed as ids in the editor, so
// "#anchor" is looked up through the block attributes.
const findStopTarget = (stop, clientId) => {
  const doc =
    document.querySelector('iframe[name="editor-canvas"]')?.contentDocument ||
    document;
  if ("parent" === stop.at) {
    // This block sets its own wrapper id, so find it by data-block instead.
    return doc.querySelector(`[data-block="${clientId}"]`)?.parentElement || null;
  }
  const selector = (stop.selector || "").trim();
  if (!selector) return null;
  if (/^#[\w-]+$/.test(selector)) {
    const anchor = selector.slice(1);
    const editor = wp.data.select("core/block-editor");
    const match = editor
      .getClientIdsWithDescendants()
      .find((id) => editor.getBlockAttributes(id)?.anchor === anchor);
    if (match) return doc.querySelector(`[data-block="${match}"]`);
  }
  try {
    return doc.querySelector(selector);
  } catch (e) {
    return null;
  }
};

const Edit = (props) => {
  const { attributes, setAttributes, clientId, currentPostId, CPTType, device, isSelected } = props;

  const stop = attributes.stickyStop || {};
  useEffect(() => {
    if (!isSelected || !["parent", "container", "element"].includes(stop.at)) {
      return;
    }
    const target = findStopTarget(stop, clientId);
    if (!target) return;
    const edge = "element" === stop.at ? "top" : "bottom";
    target.style.setProperty("--stmb-stop-text", JSON.stringify(__("Sticky stops here", "sticky-menu-block")));
    target.classList.add("stmbStopPreview", `stmbStopPreview--${edge}`);
    return () => {
      target.style.removeProperty("--stmb-stop-text");
      target.classList.remove("stmbStopPreview", "stmbStopPreview--top", "stmbStopPreview--bottom");
    };
  }, [isSelected, stop.at, stop.selector, clientId]);

  // F23 Live Sticky Preview: editor-only state, never saved.
  const [previewState, setPreviewState] = useState("normal");
  const previewDevice = ["desktop", "tablet", "mobile"].includes(device) ? device : "desktop";
  const previewCheck = stickyFor(attributes, previewDevice);

  const id = `${prefix}-${clientId}`;
  const stickyPreviewCSS = previewCSS(attributes, clientId, id, previewState, previewCheck, previewDevice);
  const shortcode = `[smb id=${currentPostId}]`;

  // Exclude Sticky Content Block from InnerBlock
  const allBlocks = wp.blocks.getBlockTypes().map((b) => b.name);
  const ALLOWED_BLOCKS = allBlocks.filter((b) => b !== "smb/sticky");

  return (
    <>
      <Settings
        attributes={props.attributes}
        setAttributes={setAttributes}
        device={device}
      />

      <StickyPreviewToolbar state={previewState} setState={setPreviewState} clientId={clientId} />

      <div
        {...useBlockProps({ className: previewClasses(attributes, previewState, previewCheck.active) || undefined })}
        id={id}
      >
        <Style attributes={attributes} id={id} />
        {stickyPreviewCSS && <style>{stickyPreviewCSS}</style>}
        {CPTType === "smb" && <ClipBoard shortCode={shortcode} />}

        {attributes.dismiss?.enabled && (
          <style>{dismissPreviewCSS(clientId, attributes.dismiss, attributes.padding)}</style>
        )}
        <div className={prefix} id={id}>
          <DismissPreview dismiss={attributes.dismiss} />
          <ProgressPreview progress={attributes.scrollProgress} />
          <InnerBlocks
            allowedBlocks={ALLOWED_BLOCKS}
            template={[
              [
                "core/paragraph",
                {
                  content:
                    "Lorem ipsum dolor sit amet consectetur adipisicing elit. Repellat, enim. Magni quis et voluptas voluptatum facere saepe cum reiciendis assumenda eveniet rem.",
                  align: "center",
                  style: {
                    typography: { fontSize: "20px" },
                    color: { text: "#fff" },
                  },
                },
              ],
            ]}
            templateLock={false}
          />
        </div>
        {isSelected && <BackToTopPreview backToTop={attributes.backToTop} />}
      </div>
    </>
  );
};
export default withSelect((select) => {
  // The Widgets screen has no "core/editor" store.
  const editor = select("core/editor");
  const currentPostId = editor?.getCurrentPostId();
  const CPTType = editor?.getCurrentPostType?.();

  return {
    device: editor?.getDeviceType?.()?.toLowerCase(),
    currentPostId,
    CPTType,
  };
})(Edit);
