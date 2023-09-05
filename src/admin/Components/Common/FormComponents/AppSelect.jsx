export const AppSelect = ({
  label,
  placeholder,
  items,
  isRequired,
  name,
  register,
  errors,
}) => {
  return (
    <div className="form-group mb-3 row">
      <label className="col-lg-4 col-form-label" htmlFor={name}>
        {label}
        {isRequired && <span className="text-danger">&nbsp;*</span>}
      </label>
      <div className="col-lg-6">
        <select
          className="form-select"
          id={name}
          name={name}
          {...(register && name && register(name))}
        >
          <option value={0} hidden>
            {placeholder || "Select one"}
          </option>

          {items?.map(({ name, value }) => (
            <option value={value} key={value}>
              {name}
            </option>
          ))}
        </select>
        {errors && <p className="text-danger m-0">{errors?.[name]?.message}</p>}
      </div>
    </div>
  );
};
