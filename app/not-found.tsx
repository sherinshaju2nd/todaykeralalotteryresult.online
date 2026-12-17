import Link from "next/link";

const NotFound = () => (
  <div className="wrap stack">
    <header className="page-head">
      <h1>Page not found</h1>
      <p className="lead">There is no page at this address. The draw may not exist, or the link may be mistyped.</p>
    </header>
    <p>
      <Link className="btn" href="/">
        Go to today's result
      </Link>{" "}
      <Link className="btn btn-quiet" href="/results">
        Browse past results
      </Link>
    </p>
  </div>
);

export default NotFound;
