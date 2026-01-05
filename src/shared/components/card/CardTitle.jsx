export const AppCardTitle = ({ text, isRequired }) => {
  return (
    <h4 className="card-title">
      {text}
      {isRequired && ' '}
      {isRequired && <span className="text-danger">*</span>}
    </h4>
  );
};

/**
 * isRequired adds a * sign to the right of the title text
 */
