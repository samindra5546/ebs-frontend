export const AppInput = ({
  placeholder = null,
  label,
  isRequired,
  name,
  register,
  errors,
  type = "text",
}) => {
  return (
    <div className="form-group mb-3 row">
      <label className="col-lg-4 col-form-label" htmlFor={name}>
        {label}
        {isRequired && <span className="text-danger">&nbsp;*</span>}
      </label>
      <div className="col-lg-6">
        <input
          type={type}
          className="form-control"
          id={name}
          name={name}
          placeholder={placeholder}
          {...(register && name && register(name))}
        />
        {errors && <p className="text-danger m-0">{errors?.[name]?.message}</p>}
      </div>
    </div>
  );
};
