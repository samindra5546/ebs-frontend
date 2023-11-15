export const AppSwitch = ({ isChecked, label, name, register }) => {
  return (
    <div className="form-group mb-3 row">
      <label className="col-lg-4 col-form-label" htmlFor={name}>
        {label}
      </label>
      <div className="col-lg-6">
        <div className="form-check form-switch">
          <input
            defaultChecked={isChecked}
            className="form-check-input"
            type="checkbox"
            role="switch"
            id={name}
            {...(register && name && register(name))}
          />
          <label className="form-check-label" htmlFor={name}>
            {label}
          </label>
        </div>
      </div>
    </div>
  );
};
