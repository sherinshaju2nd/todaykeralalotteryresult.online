import NumberFinder from "./NumberFinder";
import PrizeNumber from "./PrizeNumber";
import ShareButton from "./ShareButton";
import { hasFirstPrize, type Draw } from "@/lib/draws";
import { t, tCount } from "@/lib/i18n/t";
import { getPrizeTiers, type PrizeTier } from "@/lib/prizes";
import { titleCase } from "@/lib/text";

/** The first prize ticket, shown as the main number of a result. */
export const FirstPrize = ({ draw }: { draw: Draw }) => {
  const tier = getPrizeTiers(draw).find(({ key }) => key === "1st");
  if (!hasFirstPrize(draw) || !tier) {
    return (
      <div className="first is-pending">
        <p className="first-label">{t("1st Prize")}</p>
        <p className="first-pending">{t("Not announced yet")}</p>
      </div>
    );
  }
  const place = titleCase(draw.first.location);
  return (
    <div className="first" data-prize="balls">
      <p className="first-label">
        {t("1st Prize")}
        {tier.amount ? <span className="first-amount"> {tier.amount}</span> : null}
      </p>
      <p className="first-number">
        <PrizeNumber ticket={draw.first.ticket ?? ""} />
      </p>
      {place ? <p className="first-place">{t("Sold at {place}", { place })}</p> : null}
    </div>
  );
};

const TierBlock = ({ tier }: { tier: PrizeTier }) => (
  <section className={`tier tier-${tier.key}`}>
    <header className="tier-head">
      <h3>{t(tier.label)}</h3>
      {tier.amount ? <span className="tier-amount">{tier.amount}</span> : null}
      <span className="tier-count">{tCount(tier.tickets.length, "{count} number", "{count} numbers")}</span>
    </header>
    <ul className="nums">
      {tier.tickets.map((ticket, index) => (
        <li key={`${ticket}-${index}`}>{ticket}</li>
      ))}
    </ul>
  </section>
);

/** Find-your-number box and share button shown above the prize tiers of a result. */
const ResultTools = ({ draw }: { draw: Draw }) => (
  <div className="result-tools">
    <NumberFinder
      firstTicket={hasFirstPrize(draw) ? draw.first.ticket : undefined}
      labels={{
        title: t("Find your number in this result"),
        hint: t("Enter the full ticket number, or just its last four digits."),
        none: t("Not among the numbers on this page."),
        one: t("{count} matching number"),
        many: t("{count} matching numbers"),
        clear: t("Clear"),
      }}
    />
    <ShareButton
      labels={{
        share: t("Share this result"),
        copied: t("Link copied"),
        failed: t("Could not share. Please copy the address from your browser bar."),
      }}
    />
  </div>
);

/** Every prize tier below the first prize. `layout="table"` is the ruled result-sheet look. */
export const PrizeTiers = ({ draw, layout = "blocks" }: { draw: Draw; layout?: "blocks" | "table" }) => {
  const tiers = getPrizeTiers(draw).filter(({ key }) => key !== "1st");
  if (tiers.length === 0) {
    return (
      <p className="empty">
        {t("The other prize tiers are not out yet. They appear here as the draw goes on.")}
      </p>
    );
  }
  if (layout === "table") {
    return (
      <div className="result-scope">
        <ResultTools draw={draw} />
        <div className="sheet-scroll">
          <table className="sheet">
            <thead>
              <tr>
                <th scope="col">{t("Prize")}</th>
                <th scope="col">{t("Amount")}</th>
                <th scope="col">{t("Winning numbers")}</th>
              </tr>
            </thead>
            <tbody>
              {tiers.map((tier) => (
                <tr key={tier.key}>
                  <th scope="row">{t(tier.label)}</th>
                  <td className="sheet-amount">{tier.amount || "–"}</td>
                  <td>
                    <ul className="nums">
                      {tier.tickets.map((ticket, index) => (
                        <li key={`${ticket}-${index}`}>{ticket}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  return (
    <div className="result-scope">
      <ResultTools draw={draw} />
      <div className="tiers">
        {tiers.map((tier) => (
          <TierBlock key={tier.key} tier={tier} />
        ))}
      </div>
    </div>
  );
};
