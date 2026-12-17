import Breadcrumbs from "./Breadcrumbs";

export interface InfoSection {
  heading?: string;
  paragraphs: string[];
}

/** Shared shell of the plain text pages (about, contact, privacy, terms, disclaimer). */
const InfoPage = ({
  title,
  path,
  sections,
  children,
}: {
  title: string;
  path: string;
  sections: InfoSection[];
  children?: React.ReactNode;
}) => (
  <div className="wrap stack">
    <Breadcrumbs items={[{ label: title, path }]} />
    <article className="prose">
      <h1>{title}</h1>
      {sections.map(({ heading, paragraphs }, index) => (
        <section key={heading ?? index}>
          {heading ? <h2>{heading}</h2> : null}
          {paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
        </section>
      ))}
      {children}
    </article>
  </div>
);

export default InfoPage;
