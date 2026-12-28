import { InspectorControls } from "@wordpress/block-editor";

import General from "./General/General";

const Settings = ({ attributes, setAttributes, device }) => (
  <InspectorControls>
    <div className="bPlTabPanel">
      <General attributes={attributes} setAttributes={setAttributes} device={device} />
    </div>
  </InspectorControls>
);
export default Settings;
