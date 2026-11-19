// --- third-party packages ---
import {
  forwardRef,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import get from 'lodash/get';
import { Col, Form, ListGroup, Row } from 'react-bootstrap';
import ReactDatePicker from 'react-datepicker';
import { Controller } from 'react-hook-form';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { MultiSelect } from 'react-multi-select-component';
import Select from 'react-select';
import { FixedSizeList as List } from 'react-window';

// --- @accounting module ---
import useGET from '@accounting/hooks/use-get.hook';
import useClickOutside from '@accounting/hooks/useClickOutside';
import { focusNextAfter } from '@accounting/utils/focusUtils';
import formatDate from '@accounting/utils/formatDate';
import { formatAmountWhileTyping } from '@accounting/utils/other-text';

// --- local ---
import { AccCustomMultiselectController } from './AccCustomMultiselectController';
import AccDatePickerController from './AccDatePickerController';
import AccReactSelectInputController, {
  AccCreatableSelectInputController
} from './FormController/AccReactSelectInputController';
import Loading from './Loading';
import styles from './CommonInputFields.module.css';
import './__input_field_adjust.css';

// Custom debounce hook
const useDebounce = (value, delay, skipDelayRef) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    if (skipDelayRef?.current) {
      skipDelayRef.current = false;
      setDebouncedValue(value);
      return undefined;
    }

    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const CommonInputFields = forwardRef(
  (
    {
      label,
      type,
      name,
      helpingText,
      errors,
      placeholder = '',
      required,
      control,
      noBottomMargin,
      floatingLabel,
      nestedData,
      isWiderLabel = false,
      labelCol,
      // e2e override for the default `field-<name>` - destructured so it can
      // never leak through ...rest into a control that rejects DOM props.
      testId,
      ...rest
    },
    ref
  ) => {
    const _components = {
      text: (
        <CustomInput
          name={name}
          control={control}
          placeholder={placeholder}
          style={{
            minHeight: '2.7rem'
            // fontSize: '0.85rem'
          }}
          {...rest}
        />
      ),
      number: (
        <CustomInput
          name={name}
          control={control}
          type={'number'}
          placeholder={placeholder}
          {...rest}
          style={{
            textAlign: 'right'
          }}
        />
      ),
      quantityStepper: (
        <CustomQuantityStepper
          name={name}
          control={control}
          placeholder={placeholder}
          {...rest}
        />
      ),
      labelText: (
        <CustomLabelText
          name={name}
          control={control}
          placeholder={placeholder}
          {...rest}
        />
      ),
      textarea: (
        <CustomInput
          as={'textarea'}
          name={name}
          control={control}
          placeholder={placeholder}
          {...rest}
        />
      ),
      htmlTextarea: (
        <CustomTextarea
          name={name}
          control={control}
          placeholder={placeholder}
          {...rest}
        />
      ),
      status: (
        <CustomStatusCheckbox
          type={'checkbox'}
          name={name}
          control={control}
          placeholder={placeholder}
          {...rest}
        />
      ),
      checkbox: (
        <CustomCheckbox
          type={'checkbox'}
          name={name}
          control={control}
          placeholder={placeholder}
          {...rest}
        />
      ),
      date: (
        <CustomDate
          name={name}
          control={control}
          placeholder={placeholder}
          {...rest}
        />
      ),
      datePicker: (
        <CustomDatePicker
          showError={false}
          name={name}
          control={control}
          {...rest}
        />
      ),
      dropdown: (
        <CustomDropdown
          name={name}
          control={control}
          placeholder={placeholder}
          {...rest}
        />
      ),
      // autocomplete2: (
      //   <AutoCompleteCustom
      //     name={name}
      //     control={control}
      //     placeholder={placeholder}
      //     {...rest}
      //   />
      // ),
      autocomplete: (
        <AutoComplete
          name={name}
          control={control}
          placeholder={placeholder}
          {...rest}
        />
      ),
      booleanRadio: (
        <CustomBooleanRadio
          name={name}
          control={control}
          placeholder={placeholder}
          {...rest}
        />
      ),
      searchableDropdown: (
        <AccReactSelectInputController
          control={control}
          name={name}
          hideErrorMessage={true}
          placeholder={placeholder}
          {...rest}
        />
      ),
      creatableSearchableDropdown: (
        <AccCreatableSelectInputController
          control={control}
          name={name}
          hideErrorMessage={true}
          placeholder={placeholder}
          {...rest}
        />
      ),
      searchableMultiselectDropdown: (
        <CustomMultiSelect control={control} name={name} {...rest} />
      ),
      accCustomSearchableMultiselectDropdown: (
        <AccCustomMultiselectController
          control={control}
          name={name}
          ref={ref}
          {...rest}
        />
      ),

      radioGroup: <CustomRadioGroup name={name} control={control} {...rest} />,
      checkboxGroup: <CheckBoxGroup name={name} control={control} {...rest} />,
      color: <ColorPickerController name={name} control={control} {...rest} />
    };
    // return _components[type] || null
    return _components[type] ? (
      <CustomFieldLayout
        isWiderLabel={isWiderLabel}
        labelCol={labelCol}
        label={label}
        required={required}
        helpingText={helpingText}
        errors={errors}
        name={name}
        nestedData={nestedData}
        noBottomMargin={noBottomMargin}
        floatingLabel={floatingLabel}
        testId={testId}>
        {_components[type]}
      </CustomFieldLayout>
    ) : null;
  }
);

CommonInputFields.displayName = 'CommonInputFields';

const AMOUNT_CHAR_PATTERN = /[\d.]/;

const countAmountChars = (text = '') =>
  [...text].filter((char) => AMOUNT_CHAR_PATTERN.test(char)).length;

const restoreAmountCaret = (input, amountCharsBeforeCaret) => {
  if (!input || document.activeElement !== input) return;

  if (amountCharsBeforeCaret <= 0) {
    input.setSelectionRange(0, 0);
    return;
  }

  const { value } = input;
  let seen = 0;
  let caret = value.length;

  for (let i = 0; i < value.length; i += 1) {
    if (AMOUNT_CHAR_PATTERN.test(value[i])) seen += 1;
    if (seen === amountCharsBeforeCaret) {
      caret = i + 1;
      break;
    }
  }

  input.setSelectionRange(caret, caret);
};

export const CustomInput = ({
  name,
  control,
  rules,
  disabled,
  onChangeCustom,
  groupSeparatedAmount = false,
  ...props
}) => {
  // A focused <input type="number"> treats the wheel as a stepper, so merely
  // scrolling the page with the cursor over one silently rewrites whatever
  // amount/rate sits under it - with no visible cue that it happened.
  //
  // Blurring is the fix rather than preventDefault(): React registers `wheel`
  // passively at the root, so preventDefault() from a React onWheel handler is
  // ignored outright. Dropping focus removes the state the browser needs to
  // step the value, and leaves the page scroll itself untouched.
  //
  // Only fires for number inputs that are actually focused - an unfocused one
  // never steps, so every other input is unaffected.
  const handleWheel = (e) => {
    if (
      props?.type === 'number' &&
      document.activeElement === e.currentTarget
    ) {
      e.currentTarget.blur();
    }
    props?.onWheel?.(e);
  };

  // Only ever holds anything while groupSeparatedAmount is on, so for every
  // other consumer the effect below is a single null check per render.
  const pendingAmountCaretRef = useRef(null);

  useLayoutEffect(() => {
    const pending = pendingAmountCaretRef.current;
    if (!pending) return;
    pendingAmountCaretRef.current = null;
    restoreAmountCaret(pending.input, pending.amountCharsBeforeCaret);
  });

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, ...rest } }) => (
        <Form.Control
          autoComplete="off"
          value={
            groupSeparatedAmount
              ? formatAmountWhileTyping(value)
              : (value ?? '')
          }
          {...props}
          {...rest}
          style={props?.style}
          disabled={disabled}
          onWheel={handleWheel}
          onChange={(e) => {
            const input = e.target;
            // Read BEFORE onChangeCustom - it rewrites e.target.value in place,
            // which already moves the caret. Only computed for the opt-in
            // branch; every other consumer skips this entirely.
            const amountCharsBeforeCaret = groupSeparatedAmount
              ? countAmountChars(
                  input.value.slice(
                    0,
                    input.selectionStart ?? input.value.length
                  )
                )
              : 0;

            if (groupSeparatedAmount) {
              pendingAmountCaretRef.current = { input, amountCharsBeforeCaret };
            }

            onChangeCustom && onChangeCustom(e);
            rest.onChange(e);
            control.setError(name, null);
          }}
        />
      )}
      rules={{ ...rules }}
    />
  );
};

// Text input (never native `number`, so a leading `-` can never be typed)
// with +/- stepper buttons on either side. `min`/`max`/`step`/`allowDecimal`
// make it reusable for any bounded quantity field, not just Number of Asset.
export const CustomQuantityStepper = ({
  name,
  control,
  rules,
  disabled = false,
  min = 0,
  max,
  step = 1,
  allowDecimal = false,
  onChangeCustom,
  style,
  ...props
}) => {
  const clamp = (num) => {
    if (Number.isNaN(num)) return min;
    let value = num;
    if (min !== undefined && value < min) value = min;
    if (max !== undefined && value > max) value = max;
    return value;
  };

  const sanitize = (raw) => {
    let input = allowDecimal
      ? raw
          .replace(/[^\d.]/g, '')
          .replace(
            /^(\d*\.)(.*)$/,
            (_, g1, g2) => `${g1}${g2.replace(/\./g, '')}`
          )
      : raw.replace(/[^\d]/g, '');
    return input;
  };

  return (
    <Controller
      name={name}
      control={control}
      rules={{ ...rules }}
      render={({ field: { value, onChange } }) => {
        const canDecrement =
          !disabled && (min === undefined || Number(value || 0) > min);
        const canIncrement =
          !disabled && (max === undefined || Number(value || 0) < max);

        const handleChange = (e) => {
          const sanitized = sanitize(e.target.value);
          e.target.value = sanitized;
          onChangeCustom && onChangeCustom(e);
          onChange(sanitized === '' ? '' : Number(sanitized));
        };

        const handleBlur = () => {
          if (value === '' || value == null) return;
          onChange(clamp(Number(value)));
        };

        const handleStep = (delta) => {
          const next = clamp((Number(value) || 0) + delta);
          onChange(next);
        };

        return (
          <div className="d-flex align-items-center gap-1">
            <Form.Control
              autoComplete="off"
              type="text"
              inputMode={allowDecimal ? 'decimal' : 'numeric'}
              value={value ?? ''}
              disabled={disabled}
              style={{ textAlign: 'right', ...style }}
              onChange={handleChange}
              onBlur={handleBlur}
              {...props}
            />
            <button
              type="button"
              aria-label="Increase"
              className="btn btn-sm p-0 border-0 bg-transparent d-flex align-items-center justify-content-center"
              style={{ width: '1.75rem', height: '1.75rem', flexShrink: 0 }}
              onClick={() => handleStep(step)}
              disabled={!canIncrement}>
              <MdAddCircle size={20} color={canIncrement ? 'green' : 'gray'} />
            </button>
            <button
              type="button"
              aria-label="Decrease"
              className="btn btn-sm p-0 border-0 bg-transparent d-flex align-items-center justify-content-center"
              style={{ width: '1.75rem', height: '1.75rem', flexShrink: 0 }}
              onClick={() => handleStep(-step)}
              disabled={!canDecrement}>
              <MdRemoveCircle size={20} color={canDecrement ? 'red' : 'gray'} />
            </button>
          </div>
        );
      }}
    />
  );
};

export const CustomTextarea = ({
  name,
  control,
  rules,
  disabled,
  onChangeCustom,
  rows = 1,
  errors,
  ...props
}) => {
  return (
    <Controller
      name={name}
      control={control}
      rules={{ ...rules }}
      render={({ field: { value, ...rest } }) => (
        <textarea
          value={value ?? ''}
          rows={rows}
          {...props}
          {...rest}
          disabled={disabled}
          autoComplete="off"
          onChange={(e) => {
            onChangeCustom && onChangeCustom(e);
            rest.onChange(e);
            // Remove manual error clearing
          }}
          className="form-control"
          style={{
            resize: 'both',
            height: 'auto',
            ...props?.style
          }}
        />
      )}
    />
  );
};

export const ColorPickerController = ({
  control,
  name,
  defaultValue = '#d9d9d9',
  disabled = false
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, ...rest }, fieldState: { error } }) => (
        <>
          <input
            type="color"
            className="form-control"
            id={`color-picker-${name}`}
            disabled={disabled}
            {...rest}
            value={value ?? defaultValue}
          />

          {/* {error && <p className="text-danger m-0">{error.message}</p>} */}
        </>
      )}
    />
  );
};

export const CustomLabelText = ({ name, control, ...props }) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, ...rest } }) => (
        <input
          style={{
            width: '100%',
            background: 'none',
            border: 'none',
            fontSize: '16px'
          }}
          autoComplete="off"
          value={value ?? ''}
          {...props}
          {...rest}
          onChange={(e) => {
            rest.onChange(e);
            control.setError(name, null);
          }}
        />
      )}
    />
  );
};

export const CustomStatusCheckbox = ({ name, control, ...props }) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, ...rest } }) => (
        <Form.Check label={'Active'} checked={!!value} {...props} {...rest} />
      )}
    />
  );
};

// `inverted` shows the box as the NEGATION of the stored value and writes the
// negation back, so the label can read the opposite way to the field without
// the form or the payload changing - e.g. an "Include Tax" box over `isIgnore`
// (checked <=> isIgnore false). externalOnChange receives the STORED value.
export const CustomCheckbox = ({
  name,
  control,
  text,
  onChange: externalOnChange,
  inverted = false,
  ...props
}) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange, ...rest } }) => (
        <Form.Check
          className="fw-none common-option-text"
          label={text}
          id={name}
          checked={inverted ? !value : value || false}
          style={{ fontWeight: 'normal', marginBottom: 0 }}
          onChange={(e) => {
            const storedValue = inverted ? !e.target.checked : e.target.checked;
            onChange(storedValue);
            if (externalOnChange) {
              externalOnChange(storedValue);
            }
          }}
          {...props}
          {...rest}
        />
      )}
    />
  );
};

// Custom RadioGroup component
const CustomRadioGroup = ({
  name,
  options,
  control,
  dataLabel,
  dataValue,
  onChangeCallback,
  ...rest
}) => {
  const _options = options?.map((option) => ({
    label: option[dataLabel] ?? '',
    value: option[dataValue] ?? ''
  }));
  return (
    <>
      {_options?.length > 0 && (
        <div className="d-flex gap-3 common-option-text flex-wrap radio-option-group">
          {_options?.map((option, index) => (
            <label key={index} className="form-check form-check-inline">
              <Controller
                {...rest}
                name={name}
                control={control}
                render={({ field }) => {
                  return (
                    <input
                      type="radio"
                      className="form-check-input"
                      {...field}
                      value={option?.value}
                      checked={field.value == option.value}
                      onChange={(e) => {
                        field.onChange(e);
                        if (onChangeCallback) {
                          onChangeCallback(e.target.value, option);
                        }
                      }}
                    />
                  );
                }}
              />
              <span className="form-check-label"> {option.label}</span>
            </label>
          ))}
        </div>
      )}
    </>
  );
};

//checkboxgroup
const CheckBoxGroup = ({
  name,
  options,
  control,
  dataLabel,
  dataValue,
  emptyOptionMsg = 'No Options Available',
  setValue = () => {},
  getValue = () => {},
  isLoading = false,
  showSearch = false,
  isReset = false,
  height,
  ...rest
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [allSelected, setAllSelected] = useState(false);

  const resetForm = () => {
    setSearchQuery('');
    setAllSelected('');
  };

  useEffect(() => {
    resetForm();
  }, [isReset]);

  // Map options to include `label`, `value`, and a `uniqueKey`
  const _options = useMemo(
    () =>
      options?.map((option, index) => ({
        ...option,
        label: option[dataLabel] ?? '',
        value: option[dataValue] ?? false,
        title: option['title'] || '',
        uniqueKey: `${option[dataValue] ?? false}-${index}`
      })),
    [options, dataLabel, dataValue]
  );

  const defSelectAll = () => {
    const value = getValue(name);
    if (value && typeof value === 'object') {
      const allChecked =
        // Object.values(value)?.length > 0 &&
        Object.values(value).every((option) => !!option?.value === true);
      setAllSelected(!!allChecked);
    }
  };

  // Filter options based on search query while preserving `checked` state
  const filteredOptions = useMemo(() => {
    return _options?.filter((option) =>
      option.label.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, _options]);

  useEffect(() => {
    defSelectAll();
  }, [filteredOptions]);

  // Handle select/unselect all functionality
  const handleSelectAll = (isChecked) => {
    setAllSelected(isChecked);
    filteredOptions.forEach((option, index) => {
      setValue(`${name}.${option.uniqueKey}`, {
        id: option.id,
        value: isChecked
      });
    });
  };

  return (
    <>
      {isLoading ? (
        <Loading />
      ) : (
        <>
          {_options?.length > 0 && showSearch && (
            <div className="mb-3">
              <Row>
                <Col xl={6} lg={6} md={6}>
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="form-control"
                  />
                </Col>
                <Col xl={6} lg={6} md={6}>
                  <div className="d-flex align-items-center">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      id="selectAll"
                      className="form-check-input"
                    />
                    <label className="col-form-label ps-2" htmlFor="selectAll">
                      Select All ({filteredOptions?.length})
                    </label>
                  </div>
                </Col>
              </Row>
            </div>
          )}

          {filteredOptions?.length > 0 ? (
            <List
              height={height ? height : 400}
              itemCount={Math.ceil(filteredOptions.length / 2)}
              itemSize={35}
              width="100%">
              {({ index, style }) => (
                <div style={{ ...style, display: 'flex' }}>
                  {[0, 1].map((offset) => {
                    const optionIndex = index * 2 + offset;
                    if (optionIndex >= filteredOptions.length) return null;

                    const option = filteredOptions[optionIndex];
                    return (
                      <Col key={option.uniqueKey} xl={6} lg={6} md={6} sm={12}>
                        <label
                          className="common-option-text"
                          style={{ width: '100%' }}>
                          <Controller
                            name={`${name}.${option.uniqueKey}`}
                            control={control}
                            defaultValue={{
                              id: option.id,
                              value: option.value
                            }}
                            {...rest}
                            render={({ field: { value, onChange } }) => (
                              <input
                                type="checkbox"
                                id={`val-${option.uniqueKey}`}
                                className="form-check-input"
                                checked={Boolean(value?.value)}
                                disabled={option.disabled}
                                onChange={(e) => {
                                  onChange({
                                    id: option.id,
                                    value: e.target.checked
                                  });
                                  setTimeout(() => {
                                    defSelectAll();
                                  }, 0);
                                }}
                              />
                            )}
                          />
                          <span title={option?.title}> {option.label}</span>
                        </label>
                      </Col>
                    );
                  })}
                </div>
              )}
            </List>
          ) : (
            <div className="text-center text-danger common-option-text">
              {emptyOptionMsg}
            </div>
          )}
        </>
      )}
    </>
  );
};

export const CustomBooleanRadio = ({
  name,
  control,
  disabled,
  trueLabel = 'Yes',
  falseLabel = 'No',
  ...props
}) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange, ...rest } }) => {
        return (
          <div className="d-flex gap-3 flex-wrap radio-option-group">
            <Form.Check
              id={`${name}-true`}
              label={trueLabel}
              type={'radio'}
              value={true}
              checked={value === true}
              onChange={() => onChange(true)}
              disabled={disabled}
              {...rest}
            />
            <Form.Check
              id={`${name}-false`}
              label={falseLabel}
              type={'radio'}
              value={false}
              checked={value === false}
              onChange={() => onChange(false)}
              disabled={disabled}
              {...rest}
            />
          </div>
        );
      }}
    />
  );
};

export const CustomDate = ({ name, control, placeholder, ...props }) => {
  return (
    <Controller
      defaultValue={undefined}
      name={name}
      control={control}
      render={({ field: { ref, value, onChange, ...rest } }) => (
        <div ref={ref} className="customDatePickerWidth">
          <ReactDatePicker
            showYearDropdown
            showMonthDropdown
            autoComplete="off"
            selected={value ? new Date(value) : null}
            {...rest}
            {...props}
            onChange={(value) =>
              onChange(value ? formatDate(value) : undefined)
            }
            dateFormat={'dd MMM, yyyy'}
            placeholderText={placeholder}
            className="form-control input-datepicker cursor-pointer "
          />
        </div>
      )}
    />
  );
};

export const CustomDatePicker = ({ name, control, ...props }) => {
  return <AccDatePickerController control={control} name={name} {...props} />;
};

export const CustomDropdown = ({
  name,
  control,
  placeholder,
  options,
  getSelectedValue,
  asyncOptionsUrl,
  dataLabel,
  dataValue,
  fnCustomLabel,
  showToolTip = false,
  toolTipKey = '',
  ...props
}) => {
  // Get fetch dropdown.
  const { data, isLoading } = useGET(
    asyncOptionsUrl,
    null,
    Boolean(asyncOptionsUrl)
  );

  const optionList = options ?? data?.data ?? [];
  const _options = optionList?.map((option) => ({
    ...option,
    label: fnCustomLabel ? fnCustomLabel(option) : (option[dataLabel] ?? ''),
    value: option[dataValue] ?? ''
  }));

  const fnShowPlaceholderItem = () => {
    if (asyncOptionsUrl) {
      if (isLoading) return 'Loading...';
      if (!_options?.length) return placeholder ?? 'No options are available';
    }
    return placeholder || '--- Select ---';
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange: fieldOnChange, ...rest } }) => {
        const selectedOption =
          _options?.find(
            (opt) => opt.value?.toString() === value?.toString()
          ) || null;

        const handleOnChange = (option) => {
          fieldOnChange(option?.value ?? '');
          getSelectedValue &&
            getSelectedValue(
              optionList?.find(
                (item) =>
                  item?.[dataValue]?.toString() === option?.value?.toString()
              )
            );
        };

        return (
          <Select
            classNamePrefix="select"
            isSearchable={false}
            isDisabled={props?.disabled}
            isLoading={Boolean(asyncOptionsUrl) && isLoading}
            options={_options}
            value={selectedOption}
            onChange={handleOnChange}
            placeholder={fnShowPlaceholderItem()}
            menuPortalTarget={document?.body}
            styles={{
              control: (base, state) => ({
                ...base,
                boxShadow: state.isFocused ? 'none' : base.boxShadow,
                borderColor: state.isFocused
                  ? 'var(--focus-highlight)'
                  : base.borderColor,
                opacity: props.disabled ? (value ? 0.9 : 0.7) : 1,
                transition: 'all .3s ease-in-out',
                marginBottom: props.customBottomMargin || '',
                minWidth: props.customMinWidth || ''
              }),
              menu: (base) => ({ ...base, zIndex: 9999 })
            }}
            {...(showToolTip && {
              formatOptionLabel: (option) => (
                <span title={option[toolTipKey]}>{option.label}</span>
              )
            })}
          />
        );
      }}
    />
  );
};

// export const AutoCompleteCustom = ({
//   name,
//   control,
//   options,
//   onChange,
//   dataLabel,
//   asyncOptionsUrl,
//   dataValue,
//   getSelectedValue,
//   inputDisable,
//   ...props
// }) => {
//   const ref = useRef(null)
//   const [isInputChange, setIsInputChange] = useState(false)
//   return (
//     <Controller
//       name={name}
//       control={control}
//       render={({ field: { value, onChange: fieldOnChange, ...rest } }) => {
//         const { data, isLoading } = useGET(
//           asyncOptionsUrl + value,
//           null,
//           Boolean(value)
//         )
//         const optionList = options ?? data?.data ?? []
//         const _options = optionList?.map((option) => ({
//           label: option[dataLabel] ?? '',
//           value: option[dataValue] ?? '',
//         }))
//         if (
//           inputDisable &&
//           isInputChange &&
//           !_options?.length &&
//           value?.toString()?.length === 4
//         ) {
//           ref.current?.clear()
//           fieldOnChange('')
//         }
//         const handleOnChange = (selected) => {
//           setIsInputChange(false)
//           const selectedValue =
//             selected.length > 0 ? selected[0]['value'] : null
//           fieldOnChange(selectedValue) // Update the form field value with the selected option
//           getSelectedValue &&
//             getSelectedValue(
//               optionList?.find((item) => item?.[dataValue] === selectedValue),
//               selectedValue
//             )
//         }
//         return (
//           <Typeahead
//             id={dataValue}
//             labelKey={'label'}
//             {...(value && !isInputChange
//               ? { selected: [{ label: value, value }] }
//               : {
//                   defaultInputValue: value ?? ref.current?.clear(),
//                 })}
//             options={_options}
//             isLoading={isLoading}
//             onChange={handleOnChange}
//             onInputChange={(_, e) => {
//               setIsInputChange(true)
//               fieldOnChange(e.target.value)
//             }}
//             {...rest}
//             {...props}
//             ref={ref}
//           />
//         )
//       }}
//     />
//   )
// }

export const AutoComplete = ({
  name,
  control,
  options,
  onChange,
  dataLabel,
  accName = 'accName',
  asyncOptionsUrl,
  dataValue,
  getSelectedValue,
  onUseMemo = true,
  inputDisable,
  onPasteAutoFill = false,
  optionMaxHeight = '250px',
  // Opt-in: after picking an option, move focus on to the next control.
  // Off by default because AutoComplete backs ~21 different screens and
  // auto-advancing focus would be surprising in search/filter contexts; the
  // voucher's Account Details popup switches it on for data-entry flow.
  advanceFocusOnSelect = false,
  showSearchSpinner = false,
  // Opt-in, for a caller that runs its OWN server search and feeds the results
  // back through `options` - e.g. one on a service other than accounting, which
  // `asyncOptionsUrl` cannot reach (it fetches with accounting's useGET).
  // Called with the typed text on every keystroke, never on a selection.
  // First used by the requisition detail rows' Product field (2026-11-19).
  onSearchTermChange,
  // Opt-in: the same input spinner as `showSearchSpinner`, for such a caller's
  // request. `showSearchSpinner` only follows `asyncOptionsUrl` requests.
  isSearchingOptions = false,
  // Opt-in: Enter belongs to this field and never submits the enclosing form.
  // With no row highlighted it picks the ONLY option on offer; pressed while
  // the search is still running, it picks the only result once it arrives
  // (type a full name or code, press Enter, done). Off by default: on filter
  // screens Enter falling through to the form is the expected behaviour.
  // First used by the requisition detail rows' product picker (2026-11-19).
  selectSingleOptionOnEnter = false,
  ...props
}) => {
  const elementRef = useRef(null);
  const [onFocus, setOnFocus] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const inputRef = useRef('');
  const skipDebounceRef = useRef(false);
  // Enter pressed while the search was still running (selectSingleOptionOnEnter).
  const pendingEnterRef = useRef(false);
  // -1 = nothing highlighted, so Enter falls through to its normal meaning
  // instead of silently selecting the first row.
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const listRef = useRef(null);
  const handleClickOutside = () => {
    setOnFocus(false);
    setHighlightedIndex(-1);
    pendingEnterRef.current = false;
  };

  // Keep the highlighted row scrolled into view - the list is a plain
  // `overflow: auto` ListGroup, so arrowing past the visible window would
  // otherwise move an invisible highlight.
  useEffect(() => {
    if (highlightedIndex < 0 || !listRef.current) return;
    listRef.current
      .querySelector(`[data-option-index="${highlightedIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex]);
  // console.log(inputRef.current.value)
  useClickOutside(elementRef, handleClickOutside); // Use the custom hook

  // The options dropdown is `position: fixed` (see render below) so it can
  // escape a scrolling ancestor - e.g. EntryTable.jsx's horizontally
  // scrollable table, which clips a `position: absolute` popup since that
  // only escapes normal document flow, not overflow clipping (`fixed` does,
  // unless a transformed ancestor exists - none here). Fixed positioning is
  // viewport-relative, so the input's actual on-screen rect has to be
  // computed and kept in sync while the dropdown is open.
  const [dropdownRect, setDropdownRect] = useState(null);

  useEffect(() => {
    if (!onFocus) return undefined;

    const updateDropdownRect = () => {
      const rect = inputRef.current?.getBoundingClientRect?.();
      if (!rect) return;
      setDropdownRect({ top: rect.bottom, left: rect.left, width: rect.width });
    };

    updateDropdownRect();
    // capture: true so this also fires for scroll events from nested
    // scrollable ancestors (e.g. the table's own scroll container), not
    // just the window itself.
    window.addEventListener('scroll', updateDropdownRect, true);
    window.addEventListener('resize', updateDropdownRect);
    return () => {
      window.removeEventListener('scroll', updateDropdownRect, true);
      window.removeEventListener('resize', updateDropdownRect);
    };
  }, [onFocus]);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange, ...rest } }) => {
        // Sync searchTerm with form value when it changes externally
        useEffect(() => {
          if (searchTerm !== value) {
            setSearchTerm(value || '');
          }
        }, [value]);

        // Debounce the search term for API calls
        const debouncedSearchTerm = useDebounce(
          searchTerm,
          800,
          skipDebounceRef
        );

        const isAsyncSearch = !options && Boolean(asyncOptionsUrl);
        const { data, isFetching } = useGET(
          asyncOptionsUrl + debouncedSearchTerm,
          null,
          isAsyncSearch && Boolean(debouncedSearchTerm)
        );
        const isSearching =
          (showSearchSpinner &&
            isAsyncSearch &&
            onFocus &&
            Boolean(searchTerm) &&
            (searchTerm !== debouncedSearchTerm || isFetching)) ||
          (isSearchingOptions && onFocus && Boolean(searchTerm));
        // Are results for what is typed still on their way? (Spinner aside -
        // this ignores focus and `showSearchSpinner`.)
        const isSearchPending = isAsyncSearch
          ? searchTerm !== debouncedSearchTerm || isFetching
          : isSearchingOptions;
        const optionList = options
          ? options?.filter(
              (option) =>
                option[dataLabel]
                  ?.toString()
                  ?.toLowerCase()
                  .includes(searchTerm?.toString()?.toLowerCase() ?? '') ||
                option['accName']
                  ?.toString()
                  ?.toLowerCase()
                  .includes(searchTerm?.toString()?.toLowerCase() ?? '')
            )
          : data?.data?.filter(
              (option) =>
                option[dataLabel]
                  ?.toString()
                  ?.toLowerCase()
                  .includes(
                    debouncedSearchTerm?.toString()?.toLowerCase() ?? ''
                  ) ||
                option['accName']
                  ?.toString()
                  ?.toLowerCase()
                  .includes(
                    debouncedSearchTerm?.toString()?.toLowerCase() ?? ''
                  )
            );

        // transform option data
        const _options = optionList?.map((option) => ({
          label: option[dataLabel] ?? '',
          value: option[dataValue] ?? '',
          accName: option[accName] ?? ''
        }));
        // onClick edit account info set to func getSelectedValue
        useEffect(() => {
          if (!onFocus && data?.data?.length === 1 && value) {
            getSelectedValue && getSelectedValue(data?.data[0]);
          }
        }, [onUseMemo ? (value, data?.data?.length) : null]);

        const handleOnChange = async (selected) => {
          onChange(selected?.value); // Update the form field value with the selected option
          if (isAsyncSearch && (selected?.value || '') !== searchTerm) {
            skipDebounceRef.current = true;
          }
          setSearchTerm(selected?.value || ''); // Update the input display value

          if (inputDisable) {
            // Check if the selected value is in the available options
            if (
              !_options?.some((option) =>
                option?.value?.includes(selected?.value)
              )
            ) {
              // If not, reset the field value
              onChange('');
            }
          }
          //using this func, get full object of selected option
          // Keep the promise: the consumer's handler may be async, and may be
          // what ENABLES the field we're about to move focus to (see below).
          let pendingSelection;
          if (getSelectedValue) {
            pendingSelection = getSelectedValue(
              optionList?.find((item) => item?.[dataValue] === selected?.value),
              selected
            );
          }
          setOnFocus(false);
          setHighlightedIndex(-1);

          if (!advanceFocusOnSelect) return;

          // Data-entry flow: committing this cell should carry on to the next
          // control, so the user never has to reach for the mouse.
          //
          // The await matters. In the voucher popup, `getSelectedValue` is
          // handleCOA_detail, which only enables the S / C / E field after
          // `await getBudget(...)` - a network round trip - resolves and sets
          // the recon-GL dropdown URL. Advancing synchronously looked past a
          // field that was still disabled at that instant, so focus skipped
          // S / C / E entirely and landed on the first dynamic dimension even
          // though a recon GL had just been chosen. Waiting for the handler,
          // then one frame for React to commit the now-enabled field, makes
          // the advance see the real post-selection state.
          try {
            await pendingSelection;
          } catch {
            // The consumer's handler owns its own error reporting; a failure
            // there must not strand focus.
          }
          requestAnimationFrame(() => focusNextAfter(inputRef.current));
        };

        const _handleInputChange = (e) => {
          const selectedValue = e.target.value;
          setSearchTerm(selectedValue);
          // A new word is a new search: an earlier Enter no longer applies.
          pendingEnterRef.current = false;
          onSearchTermChange?.(selectedValue);
          // Results are about to change, so any previous highlight is stale.
          setHighlightedIndex(-1);
          // Only update form value when selecting an option, not on typing
          // This prevents the form value from changing with each keystroke
        };

        // Keyboard operation of the options list. Previously the list was
        // click-only: it could be opened and read, but not used from the
        // keyboard at all, and Enter fell through to the enclosing <form>
        // (submitting it). Arrow keys move a highlight while focus stays in
        // the input - the standard combobox pattern, and more robust than
        // moving DOM focus onto the rows themselves.
        const hasOpenList = onFocus && _options?.length > 0;

        const _handleKeyDown = (event) => {
          if (event.key === 'Escape') {
            pendingEnterRef.current = false;
            if (!onFocus) return;
            event.preventDefault();
            event.stopPropagation();
            setOnFocus(false);
            setHighlightedIndex(-1);
            return;
          }

          if (event.key === 'Tab') {
            // Leave the field: close up, but let Tab do its normal thing.
            pendingEnterRef.current = false;
            setOnFocus(false);
            setHighlightedIndex(-1);
            return;
          }

          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            // Re-open after a previous selection/escape without retyping.
            if (!onFocus) setOnFocus(true);
            if (!_options?.length) return;
            event.preventDefault();
            const delta = event.key === 'ArrowDown' ? 1 : -1;
            setHighlightedIndex((prev) => {
              const count = _options.length;
              if (prev < 0) return delta > 0 ? 0 : count - 1;
              return (((prev + delta) % count) + count) % count;
            });
            return;
          }

          if (event.key === 'Enter') {
            if (hasOpenList && highlightedIndex >= 0) {
              event.preventDefault();
              event.stopPropagation();
              handleOnChange(_options[highlightedIndex]);
              return;
            }
            // Otherwise leave Enter alone so surrounding behaviour is
            // unchanged - unless the consumer opted in to owning it.
            if (!selectSingleOptionOnEnter) return;
            event.preventDefault();
            event.stopPropagation();
            if (!searchTerm?.toString().trim()) return;
            if (isSearchPending) {
              // Picked by the effect below once the results are in.
              pendingEnterRef.current = true;
              return;
            }
            if (_options?.length === 1) handleOnChange(_options[0]);
          }
        };

        // Completes an Enter pressed mid-search: the only result is picked;
        // none or several leave the list for the user.
        useEffect(() => {
          if (!pendingEnterRef.current || isSearchPending) return;
          pendingEnterRef.current = false;
          if (_options?.length === 1) handleOnChange(_options[0]);
        }, [isSearchPending, _options?.length]);

        useEffect(() => {
          if (onPasteAutoFill) {
            const selectedValue = debouncedSearchTerm
              ?.toString()
              ?.toLowerCase();

            if (inputDisable && selectedValue) {
              // Check if the selected value is in the available options
              if (
                value &&
                !_options?.some((option) =>
                  option?.value?.includes(selectedValue)
                )
              ) {
                // If not, reset the field value
                onChange('');
                setSearchTerm('');
                return;
              }
            }

            if (getSelectedValue) {
              getSelectedValue(
                optionList?.find((item) => item?.[dataValue] === selectedValue),
                selectedValue
              );
            }
          }
        }, [onPasteAutoFill ? data : null]);

        useEffect(() => {
          if (onPasteAutoFill) {
            const selectedValue = debouncedSearchTerm
              ?.toString()
              ?.toLowerCase();

            if (inputDisable && selectedValue) {
              // Check if the selected value is in the available options
              if (
                value &&
                !_options?.some((option) =>
                  option?.value?.includes(selectedValue)
                )
              ) {
                // If not, reset the field value
                onChange('');
                setSearchTerm('');
                return;
              }
            }

            if (getSelectedValue) {
              getSelectedValue(
                optionList?.find((item) => item?.[dataValue] === selectedValue),
                selectedValue
              );
            }
          }
        }, [
          onPasteAutoFill && options?.length > 0 ? debouncedSearchTerm : null
        ]);

        return (
          <div style={{ position: 'relative', width: '100%' }} ref={elementRef}>
            <Form.Control
              ref={inputRef}
              autoComplete="off"
              as="input"
              type="text"
              value={searchTerm || ''}
              onChange={_handleInputChange}
              onKeyDown={_handleKeyDown}
              name={name}
              onFocus={() => setOnFocus(true)}
              role="combobox"
              aria-expanded={hasOpenList}
              aria-autocomplete="list"
              aria-controls={`${name}-options`}
              aria-activedescendant={
                highlightedIndex >= 0
                  ? `${name}-option-${highlightedIndex}`
                  : undefined
              }
              aria-busy={isSearching}
              {...props}
              style={{
                ...props?.style,
                ...(isSearching && { paddingRight: '2.25rem' })
              }}
            />
            {isSearching && (
              <span
                className={styles.inputSpinner}
                role="status"
                aria-label="Searching"
              />
            )}
            <Suspense fallback={<h2>Loading...</h2>}>
              <div
                style={{
                  position: 'fixed',
                  background: 'var(--card-bg)',
                  zIndex: 9999,
                  top: dropdownRect?.top ?? 0,
                  left: dropdownRect?.left ?? 0,
                  width: dropdownRect?.width ?? '100%'
                }}>
                {_options && _options.length > 0 && onFocus && dropdownRect && (
                  <ListGroup
                    ref={listRef}
                    id={`${name}-options`}
                    role="listbox"
                    // Scoped hook for the highlight colour - see
                    // `.autocomplete-option-list` in _reset.scss. Kept off the
                    // global `.list-group-item.active` so unrelated list groups
                    // (e.g. the email sidebar) are untouched.
                    className="autocomplete-option-list"
                    style={{ maxHeight: optionMaxHeight, overflow: 'auto' }}>
                    {_options.map((option, index) => (
                      <ListGroup.Item
                        key={index}
                        id={`${name}-option-${index}`}
                        data-option-index={index}
                        role="option"
                        aria-selected={index === highlightedIndex}
                        active={index === highlightedIndex}
                        // Pointer stays on mousedown-free selection via onClick;
                        // hovering syncs the highlight so mouse and keyboard
                        // never disagree about which row is current.
                        onMouseEnter={() => setHighlightedIndex(index)}
                        onClick={() => handleOnChange(option)}
                        style={{ cursor: 'pointer' }}>
                        {/* <span className="d-block fw-bold">
                          {option?.accName}
                        </span>
                        <span>{option?.label}</span> */}
                        <span
                          className="d-block fw-bold"
                          style={{
                            wordWrap: 'break-word',
                            overflowWrap: 'break-word',
                            whiteSpace: 'normal'
                          }}>
                          {option?.accName}
                        </span>
                        <span
                          style={{
                            wordWrap: 'break-word',
                            overflowWrap: 'break-word',
                            whiteSpace: 'normal'
                          }}>
                          {option?.label}
                        </span>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                )}
              </div>
            </Suspense>
          </div>
        );
      }}
    />
  );
};

/**
 * The options list's own scroll cap, in px.
 *
 * `MAX` is the library's own default; we only ever shrink below it. `MIN` stops
 * a control sitting right at the bottom of the viewport from collapsing the
 * list to a sliver - below that it is better to overflow slightly than to show
 * half a row.
 */
const OPTIONS_MAX_HEIGHT = 260;
const OPTIONS_MIN_HEIGHT = 120;
/** Breathing room between the open panel and the bottom of the viewport. */
const OPTIONS_VIEWPORT_MARGIN = 12;

export const CustomMultiSelect = ({
  name,
  control,
  // rules,
  options = [],
  disabled,
  onChangeCustom,
  isLoading = false,
  onMenuToggle,
  ...props
}) => {
  const wrapperRef = useRef(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  /**
   * Caps the options list to the room actually left below the control.
   *
   * The library hard-codes `.rmsc .options { max-height: 260px }`, which is
   * fine mid-page and wrong near the bottom of a short viewport: the panel
   * opens downward from `top: 100%`, so those 260px ran past the fold and the
   * last options were unreachable - no page scroll could bring them back,
   * because an absolutely-positioned panel adds no height to the document.
   *
   * Measured against the VIEWPORT rather than the footer element. The footer
   * is only what happens to be down there; the real constraint is the fold,
   * and footer-relative maths would be wrong whenever the page is scrolled
   * such that the footer sits below it (or a page renders without one).
   *
   * The panel's own chrome (the search box, the 8px offset) is measured from
   * the DOM instead of assumed, so a `disableSearch` consumer or a changed
   * `--rmsc-h` cannot silently make this overshoot.
   */
  const syncOptionsHeight = useCallback(() => {
    const wrapper = wrapperRef.current;
    const panel = wrapper?.querySelector('.dropdown-content');
    const list = panel?.querySelector('.options');
    if (!wrapper || !panel || !list) return;

    const panelTop = panel.getBoundingClientRect().top;
    const chrome = panel.getBoundingClientRect().height - list.offsetHeight;

    const available =
      window.innerHeight - panelTop - chrome - OPTIONS_VIEWPORT_MARGIN;

    const capped = Math.min(
      OPTIONS_MAX_HEIGHT,
      Math.max(OPTIONS_MIN_HEIGHT, Math.round(available))
    );

    wrapper.style.setProperty('--rmsc-options-max-h', `${capped}px`);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    // The panel mounts in the same commit as the toggle, so measure after
    // paint - before that `.dropdown-content` is not in the DOM yet.
    const frame = requestAnimationFrame(syncOptionsHeight);

    // Capture phase: the page scrolls inside .content-body, not the window, so
    // a bubbling listener would never see it. Same recipe as the voucher
    // Account Details popup.
    window.addEventListener('scroll', syncOptionsHeight, true);
    window.addEventListener('resize', syncOptionsHeight);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', syncOptionsHeight, true);
      window.removeEventListener('resize', syncOptionsHeight);
    };
  }, [isMenuOpen, syncOptionsHeight]);

  const handleMenuToggle = (open) => {
    setIsMenuOpen(open);
    onMenuToggle?.(open);
  };

  return (
    <Controller
      name={name}
      control={control}
      // rules={rules}
      render={({ field: { value, onChange } }) => {
        return (
          <div ref={wrapperRef}>
            <MultiSelect
              options={options}
              value={Array.isArray(value) ? value : []}
              onChange={(selected) => {
                onChangeCustom && onChangeCustom(selected);
                onChange(selected);
                control.setError(name, null);
              }}
              className={disabled ? styles.rmscDisabled : styles.rmsc}
              disabled={disabled}
              overrideStrings={{
                selectSomeItems: 'Select one or more',
                allItemsAreSelected: 'All are selected'
              }}
              ClearSelectedIcon={null}
              valueRenderer={() => {
                if (
                  value?.length &&
                  options.length &&
                  value.length !== options.length
                ) {
                  return `${value.length} Selected out of ${options.length}`;
                }
                return null;
              }}
              isLoading={isLoading}
              onMenuToggle={handleMenuToggle}
              {...props}
            />
          </div>
        );
      }}
    />
  );
};

//Field Layout
export const CustomFieldLayout = ({
  label,
  required,
  helpingText,
  errors,
  name,
  children,
  noBottomMargin = false,
  floatingLabel = false,
  isWiderLabel = false,
  labelCol,
  nestedData = false,
  testId
}) => {
  /**
   * The label/input split is relative to whatever column this field sits in,
   * so the same 4/8 default lands the label at a different page x-position in
   * a full-width wrapper than in a half-width one. `labelCol` lets a
   * full-width field opt into a narrower label column and stay aligned with
   * the half-width fields beside it (a 6-wide column with a 4/12 label ends at
   * the same place as a 12-wide column with a 2/12 label).
   *
   * Omitted, behaviour is exactly as before: 8 with isWiderLabel, else 4.
   */
  const labelWidth = labelCol ?? (isWiderLabel ? 8 : 4);
  const inputWidth = 12 - labelWidth;

  // e2e hooks. Every field is `field-<RHF name>`, whichever of the ~25 field
  // types it renders. Dimension fields are `dimension_<guid>` and those GUIDs
  // differ per environment, so specs match them by prefix + label instead:
  // getByTestId(/^field-dimension_/).filter({ hasText: 'Department' }).
  const fieldTestId = testId ?? (name ? `field-${name}` : undefined);
  // Only tag the error node when it actually carries a message - the
  // nestedData branch renders an empty <Form.Text> whenever the form has ANY
  // error, which would make "is this field in error?" assertions lie.
  const errorMessage = nestedData
    ? get(errors, name, '')?.message
    : errors?.[name]?.message;
  const errorTestId =
    fieldTestId && errorMessage ? `${fieldTestId}-error` : undefined;
  const helpTestId = fieldTestId ? `${fieldTestId}-help` : undefined;

  return (
    <Form.Group
      className={`${noBottomMargin ? '' : 'mb-3'}`}
      data-testid={fieldTestId}>
      {floatingLabel ? (
        <>
          {label && (
            <Row>
              <Col xs={12}>
                <Label label={label} required={required} />
              </Col>
            </Row>
          )}
          <Row>
            <Col xs={12}>
              <div style={{ width: '100%' }}>{children}</div>
              {helpingText && (
                <Form.Text className="text-danger" data-testid={helpTestId}>
                  {helpingText}
                </Form.Text>
              )}
              {nestedData
                ? errors &&
                  Object.keys(errors).length > 0 && (
                    <Form.Text
                      className="text-danger"
                      data-testid={errorTestId}>
                      {get(errors, name, '')?.message}
                    </Form.Text>
                  )
                : errors?.[name] && (
                    <Form.Text
                      className="text-danger"
                      data-testid={errorTestId}>
                      {errors?.[name]?.message}
                    </Form.Text>
                  )}
            </Col>
          </Row>
        </>
      ) : (
        <Row className="align-items-center">
          {label && (
            <Col
              xs={labelWidth}
              className="text-end pe-0"
              style={{
                whiteSpace: 'normal', // allow wrapping
                wordBreak: 'break-word' // break long words if needed
              }}>
              <Label label={label} required={required} />
            </Col>
          )}
          <Col xs={label ? inputWidth : 12}>
            <div style={{ width: '100%' }}>{children}</div>
            {helpingText && (
              <Form.Text className="text-muted" data-testid={helpTestId}>
                {helpingText}
              </Form.Text>
            )}
            {nestedData
              ? errors &&
                Object.keys(errors).length > 0 && (
                  <Form.Text className="text-danger" data-testid={errorTestId}>
                    {get(errors, name, '')?.message}
                  </Form.Text>
                )
              : errors?.[name] && (
                  <Form.Text className="text-danger" data-testid={errorTestId}>
                    {errors?.[name]?.message}
                  </Form.Text>
                )}
          </Col>
        </Row>
      )}
    </Form.Group>
  );
};

// Label Component
export const Label = ({ label, required, className, style }) =>
  label ? (
    <Form.Label className={`common-field-label w-100 ${className}`}>
      {/* <span style={{ fontSize: '0.85rem' }}> {label} </span> */}
      <span style={style}> {label} </span>
      {required && <span className="text-danger">*</span>}
    </Form.Label>
  ) : (
    <></>
  );

export default CommonInputFields;
