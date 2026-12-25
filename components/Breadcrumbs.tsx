import BackButton from "./BackButton";
import JsonLd from "./JsonLd";
import Link from "./Link";
import { getLocale } from "@/lib/i18n/locale";
import { localizePath } from "@/lib/i18n/paths";
import { t } from "@/lib/i18n/t";
import { absoluteUrl } from "@/lib/site";

export interface Crumb {
  /** Display label. */
  label: string;
  path: string;
}

/** Pages opened from the bottom bar: the start of a tab, so there is nothing to go back to. */
const TAB_ROOTS = ["/check-ticket", "/lotteries", "/results"];

/**
 * Where the visitor is: an app bar with a back button on phones, a breadcrumb trail on wide screens
 * (app/app.css shows one of them), and the matching BreadcrumbList structured data.
 */
const Breadcrumbs = ({ items }: { items: Crumb[] }) => {
  const trail: Crumb[] = [{ label: t("Home"), path: "/" }, ...items];
  const current = trail[trail.length - 1];
  const parent = trail[trail.length - 2];
  return (
    <>
      <div className="app-head">
        {TAB_ROOTS.includes(current.path) ? null : (
          <BackButton href={localizePath(getLocale(), parent.path)} label={t("Back")} />
        )}
        <span className="app-title" aria-hidden="true">
          {current.label}
        </span>
      </div>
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
