import { hasFirstPrize, type Draw } from "@/lib/draws";
import { getPrizeTiers, type PrizeTier } from "@/lib/prizes";
import { plural, titleCase } from "@/lib/text";

/** The first prize ticket, shown as the main number of a result. */
export const FirstPrize = ({ draw }: { draw: Draw }) => {
  const tier = getPrizeTiers(draw).find(({ key }) => key === "1st");
  if (!hasFirstPrize(draw) || !tier) {
    return (
      <div className="first is-pending">
        <p className="first-label">1st Prize</p>
        <p className="first-pending">Not announced yet</p>
      </div>
    );
  }
  const location = titleCase(draw.first.location);
  return (
    <div className="first">
      <p className="first-label">
        1st Prize{tier.amount ? <span className="first-amount"> {tier.amount}</span> : null}
      </p>
      <p className="first-number">{draw.first.ticket}</p>
      {location ? <p className="first-place">Ticket sold in {location}</p> : null}
    </div>
  );
};

const TierBlock = ({ tier }: { tier: PrizeTier }) => (
  <section className={`tier tier-${tier.key}`}>
    <header className="tier-head">
      <h3>{tier.label}</h3>
      {tier.amount ? <span className="tier-amount">{tier.amount}</span> : null}
      <span className="tier-count">{plural(tier.tickets.length, "number")}</span>
    </header>
    <ul className="nums">
      {tier.tickets.map((ticket, index) => (
        <li key={`${ticket}-${index}`}>{ticket}</li>
      ))}
    </ul>
  </section>
);

/** Every prize tier below the first prize. `layout="table"` is the ruled result-sheet look. */
export const PrizeTiers = ({ draw, layout = "blocks" }: { draw: Draw; layout?: "blocks" | "table" }) => {
  const tiers = getPrizeTiers(draw).filter(({ key }) => key !== "1st");
  if (tiers.length === 0) {
    return <p className="empty">The other prize tiers have not been published yet. They are added as the draw goes on.</p>;
  }
  if (layout === "table") {
    return (
      <div className="sheet-scroll">
        <table className="sheet">
          <thead>
            <tr>
              <th scope="col">Prize</th>
              <th scope="col">Amount</th>
              <th scope="col">Winning numbers</th>
            </tr>
          </thead>
          <tbody>
            {tiers.map((tier) => (
              <tr key={tier.key}>
                <th scope="row">{tier.label}</th>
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
    );
  }
  return (
    <div className="tiers">
      {tiers.map((tier) => (
        <TierBlock key={tier.key} tier={tier} />
      ))}
    </div>
  );
};
