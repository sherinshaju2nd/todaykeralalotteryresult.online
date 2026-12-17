import Breadcrumbs from "./Breadcrumbs";
import { formatDate } from "@/lib/time";

export interface InfoSection {
  heading?: string;
  paragraphs?: string[];
  /** Bullet points, shown after the paragraphs. */
  list?: string[];
  /** Paragraphs that follow the list. */
  after?: string[];
  /** A highlighted warning, shown last in the section. */
  note?: string;
}

/**
 * Shared shell of the plain text pages (about, contact, privacy, terms, disclaimer).
 * `numbered` numbers the section headings, as legal documents do; `updated` prints the
 * "last updated" date; `closing` is a final acknowledgement line.
 */
const InfoPage = ({
  title,
  path,
  sections,
  updated,
  numbered = false,
  closing,
  children,
}: {
  title: string;
  path: string;
  sections: InfoSection[];
  /** YYYY-MM-DD */
  updated?: string;
  numbered?: boolean;
  closing?: string;
  children?: React.ReactNode;
}) => {
  const headed = sections.filter(({ heading }) => Boolean(heading));
  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: title, path }]} />
      <article className="prose">
        <h1>{title}</h1>
        {updated ? (
          <p className="legal-updated">
            Last updated: <time dateTime={updated}>{formatDate(updated)}</time>
          </p>
        ) : null}
        {sections.map(({ heading, paragraphs = [], list = [], after = [], note }, index) => (
          <section key={heading ?? index}>
            {heading ? (
              <h2>
                {numbered ? `${headed.findIndex((section) => section.heading === heading) + 1}. ` : ""}
                {heading}
              </h2>
            ) : null}
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{paragraph}</p>
            ))}
            {list.length > 0 ? (
              <ul>
                {list.map((item) => (
                  <li key={item.slice(0, 48)}>{item}</li>
                ))}
              </ul>
            ) : null}
            {after.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{paragraph}</p>
            ))}
            {note ? (
              <p className="legal-note" role="note">
                {note}
              </p>
            ) : null}
          </section>
        ))}
        {children}
        {closing ? <p className="legal-closing">{closing}</p> : null}
      </article>
    </div>
  );
};

export default InfoPage;
