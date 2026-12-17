import Link from "@/components/Link";
import { t } from "@/lib/i18n/t";

const NotFound = () => (
  <div className="wrap stack">
    <header className="page-head">
      <h1>{t("Page not found")}</h1>
      <p className="lead">
        {t("There is no page at this address. The draw may not exist, or the link may be mistyped.")}
      </p>
    </header>
    <p>
      <Link className="btn" href="/">
        {t("Go to today's result")}
      </Link>{" "}
      <Link className="btn btn-quiet" href="/results">
        {t("Browse past results")}
      </Link>
    </p>
  </div>
);

export default NotFound;
