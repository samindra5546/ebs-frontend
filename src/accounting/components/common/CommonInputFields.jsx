import {
  forwardRef,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { Controller } from 'react-hook-form';
import { FixedSizeList as List } from 'react-window';
import get from 'lodash/get';

//import component
import { Col, Form, ListGroup, Row } from 'react-bootstrap';
// import { Typeahead } from 'react-bootstrap-typeahead'
import ReactDatePicker from 'react-datepicker';

// import hook
import useGET from '../../hooks/use-get.hook';
import useClickOutside from '../../hooks/useClickOutside';
import formatDate from '../../utils/formatDate';

import AccDatePickerController from './AccDatePickerController';
import styles from './CommonInputFields.module.css';
import Select from 'react-select';
import AccReactSelectInputController, {
  AccCreatableSelectInputController
} from './FormController/AccReactSelectInputController';
import Loading from './Loading';
import { MultiSelect } from 'react-multi-select-component';
import { AccCustomMultiselectController } from './AccCustomMultiselectController';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import './__input_field_adjust.css';

// Custom debounce hook
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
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
        label={label}
        required={required}
        helpingText={helpingText}
        errors={errors}
        name={name}
        nestedData={nestedData}
        noBottomMargin={noBottomMargin}
        floatingLabel={floatingLabel}>
        {_components[type]}
      </CustomFieldLayout>
    ) : null;
  }
);

CommonInputFields.displayName = 'CommonInputFields';

export const CustomInput = ({
  name,
  control,
  rules,
  disabled,
  onChangeCustom,
  ...props
}) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, ...rest } }) => (
        <Form.Control
          autoComplete="off"
          value={value ?? ''}
          {...props}
          {...rest}
          style={props?.style}
          disabled={disabled}
          onChange={(e) => {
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

export const CustomCheckbox = ({
  name,
  control,
  text,
  onChange: externalOnChange,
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
          checked={value || false}
          style={{ fontWeight: 'normal', marginBottom: 0 }}
          onChange={(e) => {
            onChange(e.target.checked);
            if (externalOnChange) {
              externalOnChange(e.target.checked);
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
        <div className="d-flex gap-3 common-option-text flex-wrap">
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
          <div className="d-flex gap-3">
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
  ...props
}) => {
  const elementRef = useRef(null);
  const [onFocus, setOnFocus] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const inputRef = useRef('');
  const handleClickOutside = () => {
    setOnFocus(false);
  };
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
        const debouncedSearchTerm = useDebounce(searchTerm, 800);

        const { data, isLoading } = useGET(
          asyncOptionsUrl + debouncedSearchTerm,
          null,
          options ? false : Boolean(debouncedSearchTerm)
        );
        const optionList = options
          ? options?.filter(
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

        const handleOnChange = (selected) => {
          onChange(selected?.value); // Update the form field value with the selected option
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
          if (getSelectedValue) {
            getSelectedValue(
              optionList?.find((item) => item?.[dataValue] === selected?.value),
              selected
            );
          }
          setOnFocus(false);
        };

        const _handleInputChange = (e) => {
          const selectedValue = e.target.value;
          setSearchTerm(selectedValue);
          // Only update form value when selecting an option, not on typing
          // This prevents the form value from changing with each keystroke
        };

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
              name={name}
              onFocus={() => setOnFocus(true)}
              {...props}
            />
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
                    style={{ maxHeight: optionMaxHeight, overflow: 'auto' }}>
                    {_options.map((option, index) => (
                      <ListGroup.Item
                        key={index}
                        onClick={(e) => handleOnChange(option)}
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

export const CustomMultiSelect = ({
  name,
  control,
  // rules,
  options = [],
  disabled,
  onChangeCustom,
  isLoading = false,
  ...props
}) => {
  return (
    <Controller
      name={name}
      control={control}
      // rules={rules}
      render={({ field: { value, onChange } }) => {
        return (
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
            {...props}
          />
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
  nestedData = false
}) => {
  return (
    <Form.Group className={`${noBottomMargin ? '' : 'mb-3'}`}>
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
                <Form.Text className="text-danger">{helpingText}</Form.Text>
              )}
              {nestedData
                ? errors &&
                  Object.keys(errors).length > 0 && (
                    <Form.Text className="text-danger">
                      {get(errors, name, '')?.message}
                    </Form.Text>
                  )
                : errors?.[name] && (
                    <Form.Text className="text-danger">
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
              xs={isWiderLabel ? 8 : 4}
              className="text-end pe-0"
              style={{
                whiteSpace: 'normal', // allow wrapping
                wordBreak: 'break-word' // break long words if needed
              }}>
              <Label label={label} required={required} />
            </Col>
          )}
          <Col xs={label ? (isWiderLabel ? 4 : 8) : 12}>
            <div style={{ width: '100%' }}>{children}</div>
            {helpingText && (
              <Form.Text className="text-muted">{helpingText}</Form.Text>
            )}
            {nestedData
              ? errors &&
                Object.keys(errors).length > 0 && (
                  <Form.Text className="text-danger">
                    {get(errors, name, '')?.message}
                  </Form.Text>
                )
              : errors?.[name] && (
                  <Form.Text className="text-danger">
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
