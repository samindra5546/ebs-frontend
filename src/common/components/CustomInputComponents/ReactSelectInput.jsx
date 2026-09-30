// --- third-party packages ---
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import Select from 'react-select';

// --- other modules ---
import { convertToTitleCase } from '@/utilities/helperUtils';

// --- local ---
import VirtualizedMenuList from './VirtualizedMenuList';

const ReactSelectInput = forwardRef(
  (
    {
      id = '',
      className = '',
      options = [],
      isMulti = false,
      isLoading = false,
      readOnly = false,
      isClearable = false,
      labelKey = 'name',
      valueKey = 'id',
      onChange = () => {},
      value = '',
      placeholder = null,
      showLabelForSlug = false,
      // 'auto' | true | false - see VirtualizedMenuList.
      virtualize = 'auto'
    },
    ref
  ) => {
    const internalRef = useRef(null);

    useImperativeHandle(ref, () => ({
      focus: () => {
        internalRef.current?.focus?.();
      }
    }));

    const getOptionLabel = useMemo(
      () => (option) =>
        !showLabelForSlug
          ? convertToTitleCase(option?.[labelKey])
          : option?.[labelKey],
      [labelKey, showLabelForSlug]
    );

    const getOptionValue = useMemo(
      () => (option) => option?.[valueKey],
      [valueKey]
    );

    const placeholderText =
      placeholder ?? (isMulti ? 'Select one or more' : '--- Select ---');

    const selectedOption = useMemo(() => {
      // Return the option OBJECT from `options`, not a rebuilt {id, name}: react-
      // select recognises the current value by reference when it opens the menu
      // (that is how it lands on - and scrolls to - the selected option), and
      // matches it via getOptionValue, which reads `valueKey` - a rebuilt object
      // with hardcoded `id` never matched for any other valueKey.
      return options.find((o) => o?.[valueKey] === value) ?? null;
    }, [value, options, valueKey, labelKey]);

    const handleSelectChange = (newValue) => {
      const selectedOption = isMulti ? newValue : newValue?.[valueKey];
      onChange(selectedOption);
    };

    return (
      <Select
        ref={internalRef}
        isMulti={isMulti}
        virtualize={virtualize}
        inputId={id ? `${id}` : null}
        classNamePrefix="select"
        className={className}
        placeholder={placeholderText}
        isClearable={isClearable}
        isLoading={isLoading}
        isDisabled={readOnly}
        options={options}
        getOptionLabel={getOptionLabel}
        getOptionValue={getOptionValue}
        onChange={handleSelectChange}
        value={isMulti ? value : selectedOption}
        components={{ MenuList: VirtualizedMenuList }}
        menuPortalTarget={window?.document?.body}
      />
    );
  }
);

ReactSelectInput.displayName = 'ReactSelectInput';

export default ReactSelectInput;
