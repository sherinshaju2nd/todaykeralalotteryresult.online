import Breadcrumbs from "./Breadcrumbs";
import { formatDate } from "@/lib/i18n/format";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/locale";
import { t, type Vars } from "@/lib/i18n/t";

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
 * Every heading, paragraph and list item is English source text and is translated here, with
 * `vars` filling placeholders such as {site}. `numbered` numbers the section headings, as legal
 * documents do; `updated` prints the "last updated" date; `englishOnly` adds a notice on other
 * languages' pages when the text is deliberately kept in English.
 */
const InfoPage = ({
  title,
  path,
  sections,
  vars,
  updated,
  numbered = false,
  englishOnly = false,
  closing,
  children,
}: {
  title: string;
  path: string;
  sections: InfoSection[];
  vars?: Vars;
  /** YYYY-MM-DD */
  updated?: string;
  numbered?: boolean;
  englishOnly?: boolean;
  closing?: string;
  children?: React.ReactNode;
}) => {
  const headed = sections.filter(({ heading }) => Boolean(heading));
  const text = (source: string): string => t(source, vars);
  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: text(title), path }]} />
      <article className="prose">
        <h1>{text(title)}</h1>
        {englishOnly && getLocale() !== DEFAULT_LOCALE ? (
          <p className="legal-note" role="note">
            {t("This page is available in English only. The English text is the one that applies.")}
          </p>
        ) : null}
        {updated ? (
          <p className="legal-updated">
            {t("Last updated:")} <time dateTime={updated}>{formatDate(updated)}</time>
          </p>
        ) : null}
        {sections.map(({ heading, paragraphs = [], list = [], after = [], note }, index) => (
          <section key={heading ?? index} lang={englishOnly ? "en" : undefined}>
            {heading ? (
              <h2>
                {numbered ? `${headed.findIndex((section) => section.heading === heading) + 1}. ` : ""}
                {text(heading)}
              </h2>
            ) : null}
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{text(paragraph)}</p>
            ))}
            {list.length > 0 ? (
              <ul>
                {list.map((item) => (
                  <li key={item.slice(0, 48)}>{text(item)}</li>
                ))}
              </ul>
            ) : null}
            {after.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{text(paragraph)}</p>
            ))}
            {note ? (
              <p className="legal-note" role="note">
                {text(note)}
              </p>
            ) : null}
          </section>
        ))}
        {children}
        {closing ? <p className="legal-closing">{text(closing)}</p> : null}
      </article>
    </div>
  );
};

export default InfoPage;
