/**
 * @typedef {Object} InputParams
 * @property {String} name
 * @property {String} placeholder
 * @property {*} register
 * @property {*} onChange
 * @property {Boolean} disabled
 */

export const AppInput = ({
  placeholder = null,
  label,
  onChange,
  isRequired,
  disabled = false,
  name,
  twoColumns, // this makes the input to span two columns with proper appearance
  register,
  errors,
  type = 'text',
  isMultiline = false
}) => {
  return name && register ? (
    <div className="form-group mb-3 row">
      <label
        className={`${twoColumns ? 'col-lg-2' : 'col-lg-4'} col-form-label`}
        htmlFor={name}>
        {label}
        {isRequired && <span className="text-danger">&nbsp;*</span>}
      </label>
      <div className={`${twoColumns ? 'col-lg-9' : 'col-lg-6'}`}>
        {isMultiline ? (
          <MultiLineInput
            name={name}
            placeholder={placeholder}
            register={register}
            onChange={onChange}
            disabled={disabled}
          />
        ) : (
          <SingleLineInput
            type={type}
            name={name}
            placeholder={placeholder}
            register={register}
            onChange={onChange}
            disabled={disabled}
          />
        )}
        {/* <input
          type={type}
          className="form-control"
          id={name}
          name={name}
          placeholder={placeholder}
          {...(register && name && register(name, { onChange }))}
          disabled={disabled}
        /> */}
        {errors && <p className="text-danger m-0">{errors?.[name]?.message}</p>}
      </div>
    </div>
  ) : (
    <div className="text-danger fw-bold">
      name and register props are mandatory
    </div>
  );
};

/**
 * Single Line Input <input></input>
 * @param {InputParams} params
 * @returns {JSX.Element}
 */
function SingleLineInput({
  name,
  placeholder,
  register,
  onChange,
  disabled,
  type
}) {
  return (
    <input
      type={type}
      className="form-control"
      id={name}
      name={name}
      placeholder={placeholder}
      {...(register && name && register(name, { onChange }))}
      disabled={disabled}
    />
  );
}

/**
 * Multi Line Input <textarea></textarea>
 * @param {InputParams} params
 * @returns {JSX.Element}
 */
function MultiLineInput({ name, placeholder, register, onChange, disabled }) {
  return (
    <textarea
      name={name}
      placeholder={placeholder}
      {...register(name, { onChange })}
      disabled={disabled}
      id={name}
      className="form-control"
    />
  );
}

