import {
  Background,
  BBlocksAds,
  HelpPanel,
  
} from "../../../../../../bpl-tools/Components";
import {
  PanelBody,
  __experimentalNumberControl as NumberControl,


} from "@wordpress/components";
import { SpaceControl } from "../../../../../../bpl-tools/Components/Deprecated";
import { __ } from "@wordpress/i18n";
import { AdvertiseCard,  } from "../../../../../../bpl-tools/ProControls";

const General = ({ attributes, setAttributes }) => {
  const {
    topPosition,
    minScreenWidth,
    maxScreenWidth,
    background,
    padding,
    
  } = attributes || {};


  return (
    <>
      <div className="bPlInspectorInfo">
        <BBlocksAds />
      </div>
      <HelpPanel
        slug="sticky-menu-block"
        docsLink="https://bblockswp.com/docs/sticky-content-block"
      />
      <AdvertiseCard planLink="/wp-admin/admin.php?page=sticky-content-dashboard#/pricing" />

    
                <PanelBody
                  className="bPlPanelBody"
                  title={__(" Default Sticky Settings", "sticky-menu")}
                  initialOpen={true}
                >
                  <NumberControl
                    label={__("Top Position (px):", "sticky-menu")}
                    labelPosition="left"
                    value={topPosition}
                    onChange={(val) =>
                      setAttributes({ topPosition: parseInt(val) })
                    }
                  />

                  <NumberControl
                    className="mt20"
                    label={__("Min Screen Width:", "sticky-menu")}
                    labelPosition="left"
                    value={minScreenWidth}
                    onChange={(val) =>
                      setAttributes({ minScreenWidth: parseInt(val) })
                    }
                  />
                  <small>
                    {__(
                      'Element will not be sticky when viewport width smaller than "min screen width"',
                      "sticky-menu"
                    )}
                  </small>

                  <NumberControl
                    className="mt20"
                    label={__("Max Screen Width:", "sticky-menu")}
                    labelPosition="left"
                    value={maxScreenWidth}
                    onChange={(val) =>
                      setAttributes({ maxScreenWidth: parseInt(val) })
                    }
                  />
                  <small>
                    {__(
                      'Element will not be sticky when viewport width larger than "max screen width"',
                      "sticky-menu"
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
                    label={__("Padding:", "sticky-menu")}
                    value={padding}
                    onChange={(val) => setAttributes({ padding: val })}
                    defaults={{ vertical: "10px", horizontal: "20px" }}
                  />
                </PanelBody>
                      <PanelBody className="bPlPanelBody"
                  title={__("Responsive Controls", "sticky-menu")}
                  initialOpen={false}
                  >
                          <AdvertiseCard planLink="/wp-admin/admin.php?page=sticky-content-dashboard#/pricing" />


                </PanelBody>
                <PanelBody className="bPlPanelBody"
                  title={__("Floating Video", "sticky-menu")}
                  initialOpen={false}
                  >
                          <AdvertiseCard planLink="/wp-admin/admin.php?page=sticky-content-dashboard#/pricing" />


                </PanelBody>
                          <AdvertiseCard planLink="/wp-admin/admin.php?page=sticky-content-dashboard#/pricing" />
                
                
            
      
    </>
  );
};

export default General;
