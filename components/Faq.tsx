import type { FaqItem } from "@/sites/config";

const Faq = ({ heading, items }: { heading: string; items: FaqItem[] }) => (
  <section className="faq" aria-labelledby="faq-heading">
    <h2 id="faq-heading">{heading}</h2>
    {items.map(({ q, a }) => (
      <details key={q}>
        <summary>{q}</summary>
        <p>{a}</p>
      </details>
    ))}
  </section>
);

export default Faq;
