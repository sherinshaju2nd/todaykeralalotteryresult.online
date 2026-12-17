/** Plain GET form: works without JavaScript and lands on /check-ticket with the result. */
const TicketForm = ({ defaultValue = "", label = "Ticket number" }: { defaultValue?: string; label?: string }) => (
  <form className="ticket-form" action="/check-ticket" method="get" role="search">
    <label htmlFor="ticket-number">{label}</label>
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
        Check ticket
      </button>
    </div>
    <p className="ticket-form-hint">Series and six digits, or just the last four digits.</p>
  </form>
);

export default TicketForm;
