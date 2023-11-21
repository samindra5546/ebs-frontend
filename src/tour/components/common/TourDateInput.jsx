export const TourDateInput = ({
  placeholder = null,
  label,
  isRequired = false,
  name,
  register,
  onChange,
  errors,
  min = null
  // Example: min="2000-01-02" (Year-Month-Day)
}) => {
  return (
    <div className="form-group mb-3 row">
      <label className="col-lg-4 col-form-label" htmlFor={name}>
        {label}
        {isRequired && <span className="text-danger">&nbsp;*</span>}
      </label>
      <div className="col-lg-6">
        <input
          type="date"
          className="form-control"
          id={name}
          placeholder={placeholder}
          min={min}
          {...(register && name && register(name, { onChange }))}
        />
        {errors && <p className="text-danger m-0">{errors?.[name]?.message}</p>}
      </div>
    </div>
  );
};
