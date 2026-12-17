import Link from "next/link";
import JsonLd from "./JsonLd";
import { absoluteUrl } from "@/lib/site";

export interface Crumb {
  label: string;
  path: string;
}

/** Visible breadcrumb trail plus matching BreadcrumbList structured data. */
const Breadcrumbs = ({ items }: { items: Crumb[] }) => {
  const trail: Crumb[] = [{ label: "Home", path: "/" }, ...items];
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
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
