export default function AttachmentViewTableCell({
  href = '/',
  message = 'View File'
}) {
  return href && href !== '/' ? (
    <a
      href={href}
      target="_blank"
      className="d-flex gap-2 align-items-center justify-content-center"
      rel="noreferrer">
      {message}
      <i className="fa-solid fa-arrow-up-right-from-square"></i>
    </a>
  ) : (
    <span className="d-flex justify-content-center">N/A</span>
  );
}
