/**
 * F13 Site-Wide Display Rules is a Pro feature. The free plugin only shows its document settings
 * panel, with the upgrade card, while editing the `smb` post type (Sticky Content → ShortCodes).
 */
import { registerPlugin } from "@wordpress/plugins";
import { useSelect } from "@wordpress/data";
import { __ } from "@wordpress/i18n";

import { AdvertiseCard } from "../../../bpl-tools/ProControls";
import { PRICING_URL } from "../utils/pricingUrl";

const DisplayRulesAdvertPanel = ({ Panel: PluginDocumentSettingPanel }) => {
  const postType = useSelect((select) => select("core/editor")?.getCurrentPostType?.(), []);

  if ("smb" !== postType) return null;

  return (
    <PluginDocumentSettingPanel
      name="smb-display-rules-advert"
      title={__("Site-Wide Display Rules", "sticky-menu-block")}
      className="smbDisplayRulesPanel"
      initialOpen
    >
      <p style={{ marginTop: 0 }}>
        {__(
          "Show this sticky content across the whole site, on chosen pages, post types, archives or URLs, for chosen users, devices and dates, without adding a shortcode anywhere.",
          "sticky-menu-block"
        )}
      </p>
      <AdvertiseCard planLink={PRICING_URL} />
    </PluginDocumentSettingPanel>
  );
};

// Looked up from the global at render time (not imported): importing
// @wordpress/editor would make the block script load wp-editor on the
// Widgets screen too, and this script runs before wp-editor is loaded.
const Render = () => {
  const PluginDocumentSettingPanel =
    window.wp?.editor?.PluginDocumentSettingPanel || window.wp?.editPost?.PluginDocumentSettingPanel;
  return PluginDocumentSettingPanel ? <DisplayRulesAdvertPanel Panel={PluginDocumentSettingPanel} /> : null;
};

registerPlugin("smb-display-rules-advert", { render: Render });
