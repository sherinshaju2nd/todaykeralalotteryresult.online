"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { compactTicket, matchTicketEntry, parseTicketInput } from "@/lib/ticketMatch";

export interface FinderLabels {
  title: string;
  hint: string;
  none: string;
  /** "{count} matching number" / "{count} matching numbers", already translated. */
  one: string;
  many: string;
  clear: string;
}

/** The numbers of the result this finder sits in, plus the first prize number shown beside it. */
const collectNumbers = (scope: HTMLElement, firstTicket: string): HTMLElement[] => [
  ...Array.from(document.querySelectorAll<HTMLElement>(".first-number")).filter(
    (element) => firstTicket !== "" && compactTicket(element.textContent ?? "") === firstTicket,
  ),
  ...Array.from(scope.querySelectorAll<HTMLElement>(".nums li")),
];

/**
 * Highlights the visitor's number inside the result on the page as they type, by the same rules
 * as the ticket checker. Works on the numbers already rendered, so it needs no request, and it
 * keeps up when new numbers arrive during a live draw.
 */
const NumberFinder = ({ labels, firstTicket = "" }: { labels: FinderLabels; firstTicket?: string }) => {
  const id = useId();
  const root = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState("");
  /** Matches for a usable query; null while the query is empty or too short. */
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const scope = root.current?.closest<HTMLElement>(".result-scope");
    if (!scope) return;
    const input = parseTicketInput(query);
    const first = compactTicket(firstTicket);

    const apply = () => {
      const found = collectNumbers(scope, first).reduce((total, element) => {
        const hit = matchTicketEntry(input, element.textContent ?? "") !== null;
        element.classList.toggle("is-match", hit);
        return hit ? total + 1 : total;
      }, 0);
      scope.classList.toggle("is-finding", input.valid);
      setCount(input.valid ? found : null);
    };
    apply();

    // A live draw adds numbers while the page is open: check the new ones too.
    const observer = new MutationObserver(apply);
    observer.observe(scope, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      scope.classList.remove("is-finding");
      collectNumbers(scope, first).forEach((element) => element.classList.remove("is-match"));
    };
  }, [query, firstTicket]);

  const showFirstMatch = () => {
    document.querySelector(".is-match")?.scrollIntoView({ block: "center" });
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    showFirstMatch();
  };

  const countText = (count === 1 ? labels.one : labels.many).replace("{count}", String(count ?? 0));

  return (
    <form className="finder" ref={root} onSubmit={onSubmit} role="search">
      <label htmlFor={id}>{labels.title}</label>
      <div className="finder-row">
        <input
          id={id}
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={12}
          placeholder="4011"
          value={query}
          onChange={({ target }) => setQuery(target.value)}
          aria-describedby={`${id}-status`}
        />
        {query ? (
          <button type="button" className="finder-clear" onClick={() => setQuery("")}>
            {labels.clear}
          </button>
        ) : null}
      </div>
      <p className="finder-status" id={`${id}-status`} role="status">
        {count === null ? (
          labels.hint
        ) : count === 0 ? (
          <span className="finder-none">{labels.none}</span>
        ) : (
          <button type="button" className="finder-jump" onClick={showFirstMatch}>
            {countText} <span aria-hidden="true">↓</span>
          </button>
        )}
      </p>
    </form>
  );
};

export default NumberFinder;
