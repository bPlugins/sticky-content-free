import { escapeHTML } from "../../../../bpl-tools/utils/common";
import {
  getBackgroundCSS,
  getSpaceCSS,
} from "../../../../bpl-tools/utils/getCSS";

import { prefix } from "../../utils/data";


const Style = ({ attributes, id }) => {
  const { background, padding } = attributes;



  return (
    <style
      dangerouslySetInnerHTML={{
        __html: escapeHTML(`
          #${id} .${prefix} {
            ${getBackgroundCSS(background)}
            padding: ${getSpaceCSS(padding)};

                 }
     
        `),
      }}
    />
  );
};

export default Style;
