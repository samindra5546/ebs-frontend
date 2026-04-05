export default function ErrorButton({ onClick, icon, label }) {
  return (
    <button
      className="btn btn-success d-flex align-items-center gap-1 btn-sm px-2"
      onClick={onClick}>
      <i className="material-icons d-block">{icon}</i>
      <span>{label}</span>
    </button>
  );
}
