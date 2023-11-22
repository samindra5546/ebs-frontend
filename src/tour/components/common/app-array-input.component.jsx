export const AppArrayInput = ({
  placeholder = null,
  label,
  onChange,
  isRequired,
  fieldName,
  indexNumber,
  propertyName,
  twoColumns, // this makes the input to span two columns with proper appearance
  register,
  errors,
  type = 'text'
}) => {
  const name = `${fieldName}.${indexNumber}.${propertyName}`;
  return (
    <div className="form-group mb-3 row">
      <label
        className={`${twoColumns ? 'col-lg-2' : 'col-lg-4'} col-form-label`}
        htmlFor={name}>
        {label}
        {isRequired && <span className="text-danger">&nbsp;*</span>}
      </label>
      <div className={`${twoColumns ? 'col-lg-9' : 'col-lg-6'}`}>
        <input
          type={type}
          className="form-control"
          id={name}
          name={name}
          placeholder={placeholder}
          {...(register && name && register(name, { onChange }))}
        />
        {errors && (
          <p className="text-danger m-0">
            {errors?.[fieldName]?.[indexNumber]?.[propertyName]?.message}
          </p>
        )}
      </div>
    </div>
  );
};
