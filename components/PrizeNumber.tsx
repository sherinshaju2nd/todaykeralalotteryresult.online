import type { CSSProperties } from "react";

/**
 * The winning ticket as separate characters, so each one can be a 3D piece (app/prize.css).
 * Screen readers get the whole number as one name; the text itself is unchanged.
 */
const PrizeNumber = ({ ticket }: { ticket: string }) => (
  <span className="pn" role="img" aria-label={ticket}>
    {[...ticket].map((char, index) =>
      char === " " ? (
        <span key={index} className="pn-gap">
          {char}
        </span>
      ) : (
        <span key={index} className="pn-c" data-kind={/\d/.test(char) ? "digit" : "letter"} style={{ "--i": index } as CSSProperties}>
          {char}
        </span>
      ),
    )}
  </span>
);

export default PrizeNumber;
