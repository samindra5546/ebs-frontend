export const AppCardTitle = ({ text, isRequired, hasSeparator }) => {
  return (
    <>
      <h4 className="card-title">
        {text}
        {isRequired && ' '}
        {isRequired && <span className="text-danger">*</span>}
      </h4>
      {hasSeparator && <hr />}
    </>
  );
};

