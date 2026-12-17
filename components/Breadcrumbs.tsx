import JsonLd from "./JsonLd";
import Link from "./Link";
import { t } from "@/lib/i18n/t";
import { absoluteUrl } from "@/lib/site";

export interface Crumb {
  /** Already in the page language. */
  label: string;
  path: string;
}

/** Visible breadcrumb trail plus matching BreadcrumbList structured data. */
const Breadcrumbs = ({ items }: { items: Crumb[] }) => {
  const trail: Crumb[] = [{ label: t("Home"), path: "/" }, ...items];
  return (
    <>
      <nav className="crumbs" aria-label={t("Breadcrumb")}>
        <ol>
          {trail.map(({ label, path }, index) => (
            <li key={path}>
              {index === trail.length - 1 ? <span aria-current="page">{label}</span> : <Link href={path}>{label}</Link>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: trail.map(({ label, path }, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: label,
            item: absoluteUrl(path),
          })),
        }}
      />
    </>
  );
};

export default Breadcrumbs;
