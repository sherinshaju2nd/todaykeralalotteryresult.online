import ScanButton from "./ScanButton";
import { getLocale } from "@/lib/i18n/locale";
import { localizePath } from "@/lib/i18n/paths";
import { t } from "@/lib/i18n/t";

/** Plain GET form: works without JavaScript and lands on the ticket check page with the result. */
const TicketForm = ({ defaultValue = "", label }: { defaultValue?: string; label?: string }) => (
  <form className="ticket-form" action={localizePath(getLocale(), "/check-ticket")} method="get" role="search">
    <label htmlFor="ticket-number">{label ?? t("Ticket number")}</label>
    <div className="ticket-form-row">
      <input
        id="ticket-number"
        name="n"
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={12}
        placeholder="DN 814011"
        defaultValue={defaultValue}
        required
      />
      <button className="btn" type="submit">
        {t("Check ticket")}
      </button>
    </div>
    <p className="ticket-form-hint">{t("Enter the series letters with six digits, or only the final four digits.")}</p>
    <ScanButton className="scan-link" label="Scan with camera" />
  </form>
);

export default TicketForm;
