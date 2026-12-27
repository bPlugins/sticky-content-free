import {
  Background,
  BBlocksAds,
  ColorControl,
  Device,
  HelpPanel,
  Label,
} from "../../../../../../bpl-tools/Components";
import {
  PanelBody,
  PanelRow,
  __experimentalNumberControl as NumberControl,
  __experimentalUnitControl as UnitControl,
  SelectControl,
  ToggleControl,
  TextControl,
  RangeControl,
  Button,
} from "@wordpress/components";
import { SpaceControl } from "../../../../../../bpl-tools/Components/Deprecated";
import { __ } from "@wordpress/i18n";
import { AdvertiseCard,  } from "../../../../../../bpl-tools/ProControls";
import { PRICING_URL } from "../../../../utils/pricingUrl";

// Where a Pro feature or option would be: what it is + the upgrade card.
const ProFeature = ({ children }) => (
  <div className="smbProFeature mt15">
    {children && (
      <p className="smbProFeatureNote">
        <strong>{__("Pro:", "sticky-menu-block")}</strong> {children}
      </p>
    )}
    <AdvertiseCard planLink={PRICING_URL} />
  </div>
);

const General = ({ attributes, setAttributes, device }) => {
  const {
    stickyEngine = "classic",
    anchorOffset = {},
    stickyOffset = {},
    stickyStop = {},
    smartHeader = {},
    stickyEdge = {},
    sidebarMode = {},
    dismiss = {},
    scrollProgress = {},
    backToTop = {},
    reducedMotion = true,
    topPosition,
    minScreenWidth,
    maxScreenWidth,
    background,
    padding,

  } = attributes || {};

  // F3: one Top Offset field that follows the editor's device preview.
  const offsetDevice = ["desktop", "tablet", "mobile"].includes(device)
    ? device
    : "desktop";
  const offsetUnits = [
    { value: "px", label: "px", default: 0 },
    { value: "rem", label: "rem", default: 0 },
    { value: "em", label: "em", default: 0 },
    { value: "vh", label: "vh", default: 0 },
    { value: "%", label: "%", default: 0 },
  ];
  // F7: bottom bar.
  const setEdge = (key, v) =>
    setAttributes({ stickyEdge: { ...stickyEdge, [key]: v } });
  const edgeValue = "bottom" === stickyEdge?.edge ? "bottom" : "top";
  const insertCtaPreset = () => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(__("Replace the content of this block with a mobile CTA bar (Call / WhatsApp / Book now)?", "sticky-menu-block"))) {
      return;
    }
    const { createBlock } = wp.blocks;
    const clientId = wp.data.select("core/block-editor").getSelectedBlockClientId();
    if (!clientId) return;
    const button = (text, url, bg) =>
      createBlock("core/button", {
        text,
        url,
        // Compact, so three buttons fit side by side on a phone.
        style: {
          color: { background: bg, text: "#ffffff" },
          border: { radius: "8px" },
          spacing: { padding: { top: "10px", right: "14px", bottom: "10px", left: "14px" } },
          typography: { fontSize: "15px" },
        },
      });
    wp.data.dispatch("core/block-editor").replaceInnerBlocks(clientId, [
      createBlock(
        "core/buttons",
        { layout: { type: "flex", justifyContent: "center", flexWrap: "nowrap" } },
        [
          button(__("📞 Call", "sticky-menu-block"), "tel:+10000000000", "#2563eb"),
          button(__("💬 WhatsApp", "sticky-menu-block"), "https://wa.me/10000000000", "#16a34a"),
          button(__("📅 Book now", "sticky-menu-block"), "#book", "#ea580c"),
        ]
      ),
    ]);
    setAttributes({
      stickyEdge: { ...stickyEdge, edge: "bottom", safeArea: true, reserveSpace: true },
      background: { color: "#111827" },
      padding: { vertical: "10px", horizontal: "12px" },
    });
  };
  // F9
  const setSidebar = (key, v) =>
    setAttributes({ sidebarMode: { ...sidebarMode, [key]: v } });
  // F11
  const setDismiss = (key, v) =>
    setAttributes({ dismiss: { ...dismiss, [key]: v } });
  // F16 Scroll Progress Bar & Back-to-Top
  const setProgress = (key, v) =>
    setAttributes({ scrollProgress: { ...scrollProgress, [key]: v } });
  const setToTop = (key, v) =>
    setAttributes({ backToTop: { ...backToTop, [key]: v } });


  return (
    <>
      <div className="bPlInspectorInfo">
        <BBlocksAds />
      </div>
      <HelpPanel
        slug="sticky-menu-block"
        docsLink="https://bblockswp.com/docs/sticky-content-block"
      />
      <AdvertiseCard planLink={PRICING_URL} />


                <PanelBody
                  className="bPlPanelBody"
                  title={__(" Default Sticky Settings", "sticky-menu-block")}
                  initialOpen={true}
                >
                  <NumberControl
                    label={__("Top Position (px):", "sticky-menu-block")}
                    labelPosition="left"
                    value={topPosition}
                    onChange={(val) =>
                      setAttributes({ topPosition: parseInt(val) })
                    }
                  />

                  <NumberControl
                    className="mt20"
                    label={__("Min Screen Width:", "sticky-menu-block")}
                    labelPosition="left"
                    value={minScreenWidth}
                    onChange={(val) =>
                      setAttributes({ minScreenWidth: parseInt(val) })
                    }
                  />
                  <small>
                    {__(
                      'Element will not be sticky when viewport width smaller than "min screen width"',
                      "sticky-menu-block"
                    )}
                  </small>

                  <NumberControl
                    className="mt20"
                    label={__("Max Screen Width:", "sticky-menu-block")}
                    labelPosition="left"
                    value={maxScreenWidth}
                    onChange={(val) =>
                      setAttributes({ maxScreenWidth: parseInt(val) })
                    }
                  />
                  <small>
                    {__(
                      'Element will not be sticky when viewport width larger than "max screen width"',
                      "sticky-menu-block"
                    )}
                  </small>

                  <Background
                    className="mt20"
                    value={background}
                    onChange={(val) => setAttributes({ background: val })}
                    defaults={{ color: "#333" }}
                  />

                  <SpaceControl
                    className="mt20"
                    label={__("Padding:", "sticky-menu-block")}
                    value={padding}
                    onChange={(val) => setAttributes({ padding: val })}
                    defaults={{ vertical: "10px", horizontal: "20px" }}
                  />

                  <SelectControl
                    className="mt20"
                    label={__("Sticky Engine", "sticky-menu-block")}
                    value={stickyEngine}
                    options={[
                      {
                        value: "noJump",
                        label: __("No-Jump (recommended)", "sticky-menu-block"),
                      },
                      { value: "classic", label: __("Classic", "sticky-menu-block") },
                    ]}
                    onChange={(val) => setAttributes({ stickyEngine: val })}
                    help={
                      "noJump" === stickyEngine
                        ? __(
                            "Keeps the page still while sticking: the content's space is kept, so nothing below moves. Forms, sliders and other blocks inside keep working.",
                            "sticky-menu-block"
                          )
                        : __(
                            "The original engine. The page can move up when the content becomes sticky.",
                            "sticky-menu-block"
                          )
                    }
                  />
                </PanelBody>

                <PanelBody
                  className="bPlPanelBody"
                  title={__("Top Offset & Admin Bar", "sticky-menu-block")}
                  initialOpen={false}
                >
                  <PanelRow>
                    <Label>{__("Top Offset", "sticky-menu-block")}</Label>
                    <Device />
                  </PanelRow>
                  <UnitControl
                    className="mt10"
                    units={offsetUnits}
                    value={stickyOffset?.[offsetDevice] || ""}
                    placeholder={
                      // Shows the value an empty field will actually use.
                      "desktop" === offsetDevice
                        ? "0"
                        : "mobile" === offsetDevice
                        ? stickyOffset?.tablet || stickyOffset?.desktop || "0"
                        : stickyOffset?.desktop || "0"
                    }
                    onChange={(v) =>
                      setAttributes({
                        stickyOffset: { ...stickyOffset, [offsetDevice]: v || "" },
                      })
                    }
                  />
                  <small>
                    {__(
                      "Space between the top of the screen and the sticky content, in px, rem, em, vh or % (of the screen height). Switch the device to set Tablet/Mobile; empty = uses the larger device's value.",
                      "sticky-menu-block"
                    )}
                  </small>

                  <ToggleControl
                    className="mt15"
                    checked={!!stickyOffset?.adminBar}
                    label={__("Admin Bar Offset", "sticky-menu-block")}
                    help={__(
                      "For logged-in users, adds the WordPress admin bar height (32px desktop / 46px mobile) so the sticky content is never hidden under it. Ignored on small screens where the bar is not fixed.",
                      "sticky-menu-block"
                    )}
                    onChange={(v) =>
                      setAttributes({
                        stickyOffset: { ...stickyOffset, adminBar: v },
                      })
                    }
                  />
                </PanelBody>

                <PanelBody
                  className="bPlPanelBody"
                  title={__("Anchor Offset", "sticky-menu-block")}
                  initialOpen={false}
                >
                  <ToggleControl
                    checked={!!anchorOffset?.enabled}
                    label={__("Auto Anchor Offset", "sticky-menu-block")}
                    help={__(
                      "When a visitor clicks a link to a section (#pricing, table of contents), the page stops below this sticky bar so the heading is not hidden. Updates when the bar changes size or is closed.",
                      "sticky-menu-block"
                    )}
                    onChange={(v) =>
                      setAttributes({
                        anchorOffset: { ...anchorOffset, enabled: v },
                      })
                    }
                  />

                  {!!anchorOffset?.enabled && (
                    <NumberControl
                      className="mt15"
                      label={__("Extra Spacing (px)", "sticky-menu-block")}
                      labelPosition="left"
                      min={0}
                      value={anchorOffset?.extra ?? 0}
                      onChange={(v) =>
                        setAttributes({
                          anchorOffset: {
                            ...anchorOffset,
                            extra: Math.max(0, parseInt(v, 10) || 0),
                          },
                        })
                      }
                    />
                  )}
                </PanelBody>

                <PanelBody
                  className="bPlPanelBody"
                  title={__("End Trigger (Stop Point)", "sticky-menu-block")}
                  initialOpen={false}
                >
                  <SelectControl
                    label={__("Stop Sticky At", "sticky-menu-block")}
                    value={stickyStop?.at || "never"}
                    options={[
                      { value: "never", label: __("Never", "sticky-menu-block") },
                      { value: "parent", label: __("End of parent block", "sticky-menu-block") },
                      { value: "container", label: __("End of a container (selector)", "sticky-menu-block") },
                      { value: "element", label: __("Before an element (selector)", "sticky-menu-block") },
                      { value: "px", label: __("After scrolling N px", "sticky-menu-block") },
                      { value: "footer", label: __("Before the footer", "sticky-menu-block") },
                    ]}
                    onChange={(v) =>
                      setAttributes({ stickyStop: { ...stickyStop, at: v } })
                    }
                    help={__(
                      "Where the sticky content stops, so it never covers the footer or the next section.",
                      "sticky-menu-block"
                    )}
                  />

                  {["container", "element"].includes(stickyStop?.at) && (
                    <TextControl
                      className="mt15"
                      label={
                        "container" === stickyStop?.at
                          ? __("Container id or Class Name", "sticky-menu-block")
                          : __("Element id or Class Name", "sticky-menu-block")
                      }
                      placeholder="#pricing or .site-footer"
                      value={stickyStop?.selector || ""}
                      onChange={(v) =>
                        setAttributes({ stickyStop: { ...stickyStop, selector: v } })
                      }
                      help={__(
                        "Use #yourIdName for IDs or .yourClassName for classes.",
                        "sticky-menu-block"
                      )}
                    />
                  )}

                  {"px" === stickyStop?.at && (
                    <NumberControl
                      className="mt15"
                      label={__("Stop After (px)", "sticky-menu-block")}
                      labelPosition="left"
                      min={0}
                      value={stickyStop?.px ?? 0}
                      onChange={(v) =>
                        setAttributes({
                          stickyStop: {
                            ...stickyStop,
                            px: Math.max(0, parseInt(v, 10) || 0),
                          },
                        })
                      }
                    />
                  )}

                  {"never" !== (stickyStop?.at || "never") && (
                    <ToggleControl
                      className="mt15"
                      checked={!!stickyStop?.pushUp}
                      label={__("Push Up Effect", "sticky-menu-block")}
                      help={__(
                        "On: the stop point pushes the sticky content up and it scrolls away naturally. Off: it lets go at once.",
                        "sticky-menu-block"
                      )}
                      onChange={(v) =>
                        setAttributes({ stickyStop: { ...stickyStop, pushUp: v } })
                      }
                    />
                  )}

                  {["parent", "container", "element"].includes(stickyStop?.at) && (
                    <small>
                      {__(
                        "Preview: the stop point is outlined in red in the editor while this block is selected.",
                        "sticky-menu-block"
                      )}
                    </small>
                  )}
                </PanelBody>

                <PanelBody
                  className="bPlPanelBody"
                  title={__("Smart Header (Show on Scroll Up)", "sticky-menu-block")}
                  initialOpen={false}
                >
                  <ToggleControl
                    checked={!!smartHeader?.enabled}
                    label={__("Enable Smart Header", "sticky-menu-block")}
                    help={__(
                      "Hides the sticky bar while the visitor scrolls down to read and brings it back as soon as they scroll up. Always visible near the top.",
                      "sticky-menu-block"
                    )}
                    onChange={(v) =>
                      setAttributes({ smartHeader: { ...smartHeader, enabled: v } })
                    }
                  />
                  <ProFeature>
                    {__("scroll threshold, fade / no animation, speed, and keep visible while a menu is open.", "sticky-menu-block")}
                  </ProFeature>
                </PanelBody>

                <PanelBody
                  className="bPlPanelBody"
                  title={__("Shrink, Logo Swap & Transparent", "sticky-menu-block")}
                  initialOpen={false}
                >
                  <ProFeature>
                    {__("shrink when sticky, sticky logo swap, transparent / glass header until sticky, and sticky text, link and font colours.", "sticky-menu-block")}
                  </ProFeature>
                </PanelBody>

                <PanelBody
                  className="bPlPanelBody"
                  title={__("Sticky Position (Bottom / Side)", "sticky-menu-block")}
                  initialOpen={false}
                >
                  <SelectControl
                    label={__("Stick To", "sticky-menu-block")}
                    value={edgeValue}
                    options={[
                      { value: "top", label: __("Top (default)", "sticky-menu-block") },
                      { value: "bottom", label: __("Bottom of the screen", "sticky-menu-block") },
                    ]}
                    onChange={(v) => setEdge("edge", v)}
                    help={
                      "top" === edgeValue
                        ? __("Top uses the sticky settings above. A bottom bar is always pinned to the bottom of the screen.", "sticky-menu-block")
                        : __("Pinned to the bottom all the time (the top-sticky options do not apply).", "sticky-menu-block")
                    }
                  />

                  {"bottom" === edgeValue && (
                    <>
                      <NumberControl
                        className="mt15"
                        label={__("Distance From Edge (px)", "sticky-menu-block")}
                        labelPosition="left"
                        min={0}
                        value={stickyEdge?.gap ?? 0}
                        onChange={(v) => setEdge("gap", Math.max(0, parseInt(v, 10) || 0))}
                      />
                      <ToggleControl
                        className="mt15"
                        checked={false !== stickyEdge?.safeArea}
                        label={__("Safe Area (iPhone notch / home bar)", "sticky-menu-block")}
                        help={__("Keeps the bar clear of the iPhone home bar and notch.", "sticky-menu-block")}
                        onChange={(v) => setEdge("safeArea", v)}
                      />
                      <ToggleControl
                        className="mt15"
                        checked={false !== stickyEdge?.reserveSpace}
                        label={__("Reserve Space at Page End", "sticky-menu-block")}
                        help={__("Adds the bar's height below the page, so the last content is never hidden behind it.", "sticky-menu-block")}
                        onChange={(v) => setEdge("reserveSpace", v)}
                      />
                    </>
                  )}

                  <div className="mt15">
                    <Button variant="secondary" onClick={insertCtaPreset}>
                      {__("Insert Mobile CTA Bar preset", "sticky-menu-block")}
                    </Button>
                    <p>
                      <small>
                        {__("Bottom bar with Call / WhatsApp / Book now buttons. Edit the links afterwards.", "sticky-menu-block")}
                      </small>
                    </p>
                  </div>
                  <ProFeature>
                    {__("left and right side rails (floating buttons, social bars) with top / middle / bottom position.", "sticky-menu-block")}
                  </ProFeature>
                </PanelBody>

                <PanelBody
                  className="bPlPanelBody"
                  title={__("Sticky Sidebar & Table of Contents", "sticky-menu-block")}
                  initialOpen={false}
                >
                  <ToggleControl
                    checked={!!sidebarMode?.enabled}
                    label={__("Sticky Sidebar Mode", "sticky-menu-block")}
                    help={__(
                      "For sidebars, tables of contents and buy boxes: sticks inside its column and is let go at the end of the content. Put this block inside a Column. A sidebar taller than the screen scrolls inside itself.",
                      "sticky-menu-block"
                    )}
                    onChange={(v) => setSidebar("enabled", v)}
                  />
                  {!!sidebarMode?.enabled && (
                    <NumberControl
                      className="mt15"
                      label={__("Bottom Gap (px)", "sticky-menu-block")}
                      labelPosition="left"
                      min={0}
                      value={sidebarMode?.bottomGap ?? 20}
                      onChange={(v) => setSidebar("bottomGap", Math.max(0, parseInt(v, 10) || 0))}
                    />
                  )}
                  <ProFeature>
                    {__("tall sidebar that floats with the content, and table of contents active-heading highlight.", "sticky-menu-block")}
                  </ProFeature>
                </PanelBody>

                <PanelBody
                  className="bPlPanelBody"
                  title={__("Multi-Sticky Stack", "sticky-menu-block")}
                  initialOpen={false}
                >
                  <ProFeature>
                    {__("several sticky bars stack under each other instead of overlapping, with collapse / fade when a later bar arrives and z-index presets.", "sticky-menu-block")}
                  </ProFeature>
                </PanelBody>

                <PanelBody
                  className="bPlPanelBody"
                  title={__("Close Button (Dismiss)", "sticky-menu-block")}
                  initialOpen={false}
                >
                  <ToggleControl
                    checked={!!dismiss?.enabled}
                    label={__("Show a Close Button", "sticky-menu-block")}
                    help={__(
                      "An accessible close button for announcement bars, cookie notices and promo bars: a real button with a label for screen readers, a visible focus ring, Enter / Space / Esc keys. Closed until the page is loaded again.",
                      "sticky-menu-block"
                    )}
                    onChange={(v) => setDismiss("enabled", v)}
                  />
                  {!!dismiss?.enabled && (
                    <>
                      <TextControl
                        className="mt15"
                        label={__("Button Label (screen readers)", "sticky-menu-block")}
                        value={dismiss?.label ?? "Close"}
                        onChange={(v) => setDismiss("label", v)}
                      />
                      <SelectControl
                        className="mt15"
                        label={__("Icon", "sticky-menu-block")}
                        value={dismiss?.icon || "x"}
                        options={[
                          { value: "x", label: __("✕ Thin cross", "sticky-menu-block") },
                          { value: "bold", label: __("✖ Bold cross", "sticky-menu-block") },
                          { value: "circle", label: __("⊗ Cross in a circle", "sticky-menu-block") },
                        ]}
                        onChange={(v) => setDismiss("icon", v)}
                      />
                      <RangeControl
                        className="mt15"
                        label={__("Icon Size (px)", "sticky-menu-block")}
                        min={10}
                        max={64}
                        value={dismiss?.size ?? 18}
                        onChange={(v) => setDismiss("size", v)}
                      />
                      <SelectControl
                        className="mt15"
                        label={__("Position", "sticky-menu-block")}
                        value={dismiss?.position || "right"}
                        options={[
                          { value: "right", label: __("Right", "sticky-menu-block") },
                          { value: "left", label: __("Left", "sticky-menu-block") },
                        ]}
                        onChange={(v) => setDismiss("position", v)}
                      />
                      <ColorControl
                        className="mt15"
                        label={__("Icon Color", "sticky-menu-block")}
                        value={dismiss?.color || ""}
                        onChange={(v) => setDismiss("color", v)}
                      />
                    </>
                  )}
                  <ProFeature>
                    {__("remember the choice for the browser session or for a number of days (memory key), button background and hover colours.", "sticky-menu-block")}
                  </ProFeature>
                </PanelBody>

                <PanelBody
                  className="bPlPanelBody smbHelpersPanel"
                  title={__("Scroll Progress & Back to Top", "sticky-menu-block")}
                  initialOpen={false}
                >
                  <ToggleControl
                    checked={!!scrollProgress?.enabled}
                    label={__("Reading Progress Bar", "sticky-menu-block")}
                    help={__("A thin bar that fills up while the visitor reads down the page.", "sticky-menu-block")}
                    onChange={(v) => setProgress("enabled", v)}
                  />
                  {!!scrollProgress?.enabled && (
                    <>
                      <SelectControl
                        className="mt15"
                        label={__("Position", "sticky-menu-block")}
                        value={scrollProgress?.position || "barBottom"}
                        options={[
                          { value: "barBottom", label: __("Bottom of this sticky bar", "sticky-menu-block") },
                          { value: "barTop", label: __("Top of this sticky bar", "sticky-menu-block") },
                          { value: "pageTop", label: __("Top of the page (fixed)", "sticky-menu-block") },
                          { value: "pageBottom", label: __("Bottom of the page (fixed)", "sticky-menu-block") },
                        ]}
                        onChange={(v) => setProgress("position", v)}
                      />
                      <ColorControl
                        className="mt15"
                        label={__("Bar Color", "sticky-menu-block")}
                        value={scrollProgress?.color || "#2563eb"}
                        onChange={(v) => setProgress("color", v)}
                      />
                      <ColorControl
                        className="mt15"
                        label={__("Track Color (optional)", "sticky-menu-block")}
                        value={scrollProgress?.track || ""}
                        onChange={(v) => setProgress("track", v)}
                      />
                      <RangeControl
                        className="mt15"
                        label={__("Thickness (px)", "sticky-menu-block")}
                        min={1}
                        max={20}
                        value={scrollProgress?.thickness ?? 4}
                        onChange={(v) => setProgress("thickness", v)}
                      />
                    </>
                  )}

                  <hr />
                  <ToggleControl
                    checked={!!backToTop?.enabled}
                    label={__("Back-to-Top Button", "sticky-menu-block")}
                    help={__("A floating button that appears after scrolling and takes the visitor back to the top.", "sticky-menu-block")}
                    onChange={(v) => setToTop("enabled", v)}
                  />
                  {!!backToTop?.enabled && (
                    <>
                      <NumberControl
                        className="mt15"
                        label={__("Show After Scrolling (px)", "sticky-menu-block")}
                        labelPosition="left"
                        min={0}
                        max={20000}
                        value={backToTop?.showAfter ?? 400}
                        onChange={(v) => setToTop("showAfter", Math.max(0, parseInt(v, 10) || 0))}
                      />
                      <SelectControl
                        className="mt15"
                        label={__("Icon", "sticky-menu-block")}
                        value={backToTop?.icon || "arrow"}
                        options={[
                          { value: "arrow", label: __("↑ Arrow", "sticky-menu-block") },
                          { value: "chevron", label: __("︿ Chevron", "sticky-menu-block") },
                          { value: "double", label: __("⇈ Double chevron", "sticky-menu-block") },
                          { value: "caret", label: __("▲ Triangle", "sticky-menu-block") },
                        ]}
                        onChange={(v) => setToTop("icon", v)}
                      />
                      <SelectControl
                        className="mt15"
                        label={__("Position", "sticky-menu-block")}
                        value={backToTop?.side || "right"}
                        options={[
                          { value: "right", label: __("Bottom right", "sticky-menu-block") },
                          { value: "left", label: __("Bottom left", "sticky-menu-block") },
                        ]}
                        onChange={(v) => setToTop("side", v)}
                      />
                      <RangeControl
                        className="mt15"
                        label={__("Button Size (px)", "sticky-menu-block")}
                        min={28}
                        max={90}
                        value={backToTop?.size ?? 46}
                        onChange={(v) => setToTop("size", v)}
                      />
                      <RangeControl
                        className="mt15"
                        label={__("Distance From Side (px)", "sticky-menu-block")}
                        min={0}
                        max={300}
                        value={backToTop?.offsetX ?? 24}
                        onChange={(v) => setToTop("offsetX", v)}
                      />
                      <RangeControl
                        className="mt15"
                        label={__("Distance From Bottom (px)", "sticky-menu-block")}
                        min={0}
                        max={300}
                        value={backToTop?.offsetY ?? 24}
                        onChange={(v) => setToTop("offsetY", v)}
                        help={__("Raise it above a bottom sticky bar if you use one.", "sticky-menu-block")}
                      />
                      <RangeControl
                        className="mt15"
                        label={__("Roundness (%)", "sticky-menu-block")}
                        min={0}
                        max={50}
                        value={backToTop?.radius ?? 50}
                        onChange={(v) => setToTop("radius", v)}
                      />
                      <ColorControl
                        className="mt15"
                        label={__("Icon Color", "sticky-menu-block")}
                        value={backToTop?.color || "#ffffff"}
                        onChange={(v) => setToTop("color", v)}
                      />
                      <ColorControl
                        className="mt15"
                        label={__("Background", "sticky-menu-block")}
                        value={backToTop?.bg || "#1e293b"}
                        onChange={(v) => setToTop("bg", v)}
                      />
                      <ToggleControl
                        className="mt15"
                        checked={false !== backToTop?.smooth}
                        label={__("Smooth Scroll", "sticky-menu-block")}
                        help={__("Visitors who prefer reduced motion always jump straight to the top.", "sticky-menu-block")}
                        onChange={(v) => setToTop("smooth", v)}
                      />
                      <TextControl
                        className="mt15"
                        label={__("Button Label (screen readers)", "sticky-menu-block")}
                        value={backToTop?.label ?? "Back to top"}
                        onChange={(v) => setToTop("label", v)}
                      />
                    </>
                  )}
                </PanelBody>

                <PanelBody
                  className="bPlPanelBody"
                  title={__("Announcement Bar", "sticky-menu-block")}
                  initialOpen={false}
                >
                  <ProFeature>
                    {__("a ready-made sticky sale / news bar with message, button, coupon code with copy button, countdown timer (fixed date or evergreen) and start / end schedule.", "sticky-menu-block")}
                  </ProFeature>
                </PanelBody>

                <PanelBody
                  className="bPlPanelBody"
                  title={__("Motion Studio", "sticky-menu-block")}
                  initialOpen={false}
                >
                  <ToggleControl
                    checked={false !== reducedMotion}
                    label={__("Respect \"Reduce Motion\"", "sticky-menu-block")}
                    help={__(
                      "Visitors who turned on \"reduce motion\" in their phone or computer settings see no sticky animations. Recommended for accessibility.",
                      "sticky-menu-block"
                    )}
                    onChange={(v) => setAttributes({ reducedMotion: v })}
                  />
                  <ProFeature>
                    {__("separate enter and exit animations (fade, slide, scale, zoom, blur) with direction, distance, duration, delay, easing presets and a visual cubic-bezier / steps editor.", "sticky-menu-block")}
                  </ProFeature>
                </PanelBody>

                      <PanelBody className="bPlPanelBody"
                  title={__("Responsive Controls", "sticky-menu-block")}
                  initialOpen={false}
                  >
                          <AdvertiseCard planLink={PRICING_URL} />


                </PanelBody>
                <PanelBody className="bPlPanelBody"
                  title={__("Floating Video", "sticky-menu-block")}
                  initialOpen={false}
                  >
                          <AdvertiseCard planLink={PRICING_URL} />


                </PanelBody>
                          <AdvertiseCard planLink={PRICING_URL} />




    </>
  );
};

export default General;
