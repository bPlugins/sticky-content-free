import { __ } from "@wordpress/i18n";
import { Button } from "@wordpress/components";
import { PRICING_URL } from "../../utils/pricingUrl";

/** The one upgrade card, at the top of the block's settings. */
export const ProCard = () => (
  <div className="stmbProCard">
    <h4>{__("Sticky Content Pro", "sticky-menu-block")}</h4>
    <p>{__("More sticky options and controls.", "sticky-menu-block")}</p>
    <Button variant="primary" href={PRICING_URL} target="_blank" rel="noopener noreferrer">
      {__("See the Pro version", "sticky-menu-block")}
    </Button>
  </div>
);

/** One line at the end of a free panel: what Pro adds to it. */
export const ProNote = ({ children }) => (
  <p className="stmbProNote">
    <strong>{__("Pro:", "sticky-menu-block")}</strong> {children}{" "}
    <a href={PRICING_URL} target="_blank" rel="noopener noreferrer">
      {__("Learn more", "sticky-menu-block")}
    </a>
  </p>
);
