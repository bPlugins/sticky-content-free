import { InnerBlocks, useBlockProps } from "@wordpress/block-editor";
import { withSelect } from "@wordpress/data";
import Settings from "./Settings/Settings";
import Style from "../Common/Style";
import { prefix } from "../../utils/data";
import ClipBoard from "./ClipBoard";

const Edit = (props) => {
  const { attributes, setAttributes, clientId, currentPostId, CPTType } = props;



  const id = `${prefix}-${clientId}`;
  const shortcode = `[smb id=${currentPostId}]`;

  // Exclude Sticky Content Block from InnerBlock
  const allBlocks = wp.blocks.getBlockTypes().map((b) => b.name);
  const ALLOWED_BLOCKS = allBlocks.filter((b) => b !== "smb/sticky");

  return (
    <>
      <Settings
        attributes={props.attributes}
        setAttributes={setAttributes}
       
      />

      <div {...useBlockProps()} id={id}>
        <Style attributes={attributes} id={id} />
        {CPTType === "smb" && <ClipBoard shortCode={shortcode} />}

        <div className={prefix} id={id}>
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
      </div>
    </>
  );
};
export default withSelect((select) => {
  const currentPostId = select("core/editor").getCurrentPostId();
  const CPTType = select("core/editor").getCurrentPostType?.();

  return {
    currentPostId,
    CPTType,
  };
})(Edit);
