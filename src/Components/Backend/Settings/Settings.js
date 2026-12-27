import { __ } from "@wordpress/i18n";
import { InspectorControls } from "@wordpress/block-editor";
import { TabPanel } from "@wordpress/components";

import { tabController } from "../../../utils/functions";
import General from "./General/General";
import Style from "./Style/Style";


const Settings = ({
  attributes,
  setAttributes,
  device,
}) => {


  return (
    <>
      <InspectorControls>
        <TabPanel
          className="bPlTabPanel"
          activeClass="activeTab"
          tabs={[
            { name: "general", title: __("General", "sticky-menu-block") },
            { name: "style", title: __("Style", "sticky-menu-block") },
          ]}
          onSelect={(tabName) => tabController(tabName)}
        >
          {(tab) => (
            <>
              {tab.name === "general" && (
                <General
                  attributes={attributes}
                  setAttributes={setAttributes}
                  device={device}
                />
              )}
              {tab.name === "style" && (
                <Style
                  attributes={attributes}
                  setAttributes={setAttributes}
                />
              )}
            </>
          )}
        </TabPanel>
      </InspectorControls>
    

    </>
  );
};
export default Settings;
