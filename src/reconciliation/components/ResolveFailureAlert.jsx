/**
 * A refused resolution, shown INSIDE its modal rather than as a SweetAlert: a
 * dialog on top of a Bootstrap modal fights it for focus, and the user needs
 * the form still in front of them to act on the reason.
 *
 * `failure` is `toFailureDetails(...)`'s `{ message, failures, warnings }`.
 * `children` go above the message, for context the caller knows about (e.g.
 * "the voucher is already posted"); `note` goes below it, for what to do next.
 */
const ResolveFailureAlert = ({ failure, fallback, children, note }) => {
  if (!failure) return null;

  const details = [...(failure.failures ?? []), ...(failure.warnings ?? [])];

  return (
    <div className="alert alert-danger mt-3 mb-0 py-2 px-3 fs-12">
      {children}
      <div className="fw-semibold">{failure.message || fallback}</div>
      {note && <div>{note}</div>}
      {details.length > 0 && (
        <ul className="mb-0 ps-3">
          {details.map((text, index) => (
            // Server text as React text nodes - never markup.
            <li key={index}>{text}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ResolveFailureAlert;
