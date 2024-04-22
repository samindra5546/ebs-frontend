export const AppCardTitle = ({ text, isRequired }) => {
  return isRequired ? (
    <h4 className="card-title">
      {text} <span className="text-danger">*</span>
    </h4>
  ) : (
    <h4 className="card-title">{text}</h4>
  );
};

