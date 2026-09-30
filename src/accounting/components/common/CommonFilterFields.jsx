// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import { withoutEmptyValues } from '@accounting/utils/commonFunc';
import { booleanOptions } from '@accounting/utils/constants';

// --- local ---
import SearchModal from '../common/SearchModal';
import AccDatePickerController from './AccDatePickerController';
import CommonInputFields from './CommonInputFields';
import AccReactSelectInputController from './FormController/AccReactSelectInputController';

const CommonFilterFields = ({
  fields,
  getSearchFieldsValue,
  refetch,
  searchValues,
  setSearchPage,
  glType = 'c',
  customQuery = '',
  handleSelectedData = () => {}
}) => {
  const [showModal, setShowModal] = useState(false);
  // const [fieldInfo, setFieldInfo] = useState({});

  const nonEmptySearchValues = withoutEmptyValues(searchValues);

  // console.log("nonEmptySearchValues", nonEmptySearchValues);
  // All Function
  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    clearErrors,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues: nonEmptySearchValues ? nonEmptySearchValues : null
  });

  // dependency
  fields?.forEach((field) => {
    const value = watch(field?.name);

    useEffect(() => {
      field?.clearOnChange?.forEach((name) => {
        setValue(name, null);
      });
    }, [value]);
  });

  React.useEffect(() => {
    reset(nonEmptySearchValues);
  }, [searchValues]);

  const _handleSubmit = (data) => {
    setSearchPage && setSearchPage(1);

    delete data?.reconGlName;
    delete data?.rId;

    const payload = withoutEmptyValues(data);

    getSearchFieldsValue(payload);
  };

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const getItemFromParentGlTable = (obj) => {
    if (!obj) return;

    clearErrors('reconGlId');
    setValue('reconGlId', obj?.id);
    setValue('rId', obj?.accountNo);
    setValue('reconGlName', obj?.accName);
  };

  const getSelectedValueParentGlName = (obj) => {
    if (!obj) {
      setValue('reconGlName', '');
      return;
    }

    clearErrors('reconGlId');
    setValue('reconGlId', obj?.id);
    setValue('rId', obj?.accountNo);
    setValue('reconGlName', obj?.accName);
  };

  const autoSelectedRef = React.useRef({});

  React.useEffect(() => {
    if (!fields || !fields.length) return;

    fields.forEach((field) => {
      const isMulti = field.type === 'searchableMultiselectDropdown';
      const shouldAutoSelect = field.defaultAllSelect;
      const hasOptions = field.options?.length;

      if (!isMulti || !shouldAutoSelect || !hasOptions) return;

      if (autoSelectedRef.current[field.name]) return;

      const allSelected = field.options.map((opt) => ({
        label: opt.label,
        value: opt.value
      }));

      setValue(field.name, allSelected);

      autoSelectedRef.current[field.name] = true;
    });
  }, [fields, setValue]);

  const initialSubmitDone = React.useRef(false);

  React.useEffect(() => {
    if (initialSubmitDone.current) return; // already submitted once

    if (!fields || !fields.length) return;

    // detect required multi-select default fields
    const autoSelectTargets = fields
      .filter(
        (f) => f.type === 'searchableMultiselectDropdown' && f.defaultAllSelect
      )
      .map((f) => f.name);

    // if none need auto-select, trigger submit immediately
    if (!autoSelectTargets.length) {
      initialSubmitDone.current = true;
      getSearchFieldsValue(getValues());
      return;
    }

    // ensure ALL required fields are auto-selected
    const allDone = autoSelectTargets.every(
      (name) => autoSelectedRef.current[name]
    );

    if (!allDone) return;

    // FIRE INITIAL SUBMIT ONCE
    initialSubmitDone.current = true;
    getSearchFieldsValue(getValues());
  }, [fields, getValues, getSearchFieldsValue]);

  const clearAllFilters = () => {
    getSearchFieldsValue({});
    refetch();
    const emptyObject = {};
    for (const key in nonEmptySearchValues) {
      // eslint-disable-next-line no-prototype-builtins
      if (nonEmptySearchValues?.hasOwnProperty(key)) {
        emptyObject[key] = '';
      }
    }
    reset(emptyObject);
  };

  return (
    <div className="odoo-filter-panel" data-testid="filter-panel">
      <div className="form-validation">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields?.length > 0 &&
              fields?.map((field, index) => (
                <FilterCommonInput
                  key={index}
                  type={field?.type}
                  isSearchable={field?.isSearchable}
                  {...(!!field?.isSearchable && {
                    optionMaxWidth: field?.optionMaxWidth,
                    isClearable: field?.isClearable,
                    handleSelectedData: handleSelectedData
                  })}
                  name={field?.name}
                  label={field?.label}
                  control={control}
                  options={field?.options}
                  dataLabel={field?.dataLabel}
                  dataValue={field?.dataValue}
                  field={field}
                  errors={errors}
                  getSelectedValueParentGlName={getSelectedValueParentGlName}
                  setShowModal={setShowModal}
                />
              ))}
          </Row>

          {/* Affirmative first, dismiss second. `Search` is this context's
              single primary action — CommonCardHeader hides its own `New`
              primary while the filter panel is open. */}
          <div className="odoo-filter-actions">
            <button
              type="submit"
              className="btn btn-primary odoo-btn"
              data-testid="filter-search">
              Search
            </button>

            <button
              type="button"
              className="btn btn-secondary odoo-btn"
              data-testid="filter-clear"
              onClick={clearAllFilters}>
              Clear
            </button>
          </div>
        </form>

        <SearchModal
          show={showModal}
          onClose={handleCloseModal}
          size={'lg'}
          criteria={glType}
          getItemFromParentGlTable={getItemFromParentGlTable}
          customQuery={customQuery}
        />
      </div>
    </div>
  );
};

const FILTER_COL = { xs: 12, sm: 6, md: 6, lg: 4, xl: 3 };

const FilterFieldLabel = ({ label, name }) =>
  label ? (
    <label
      className="form-label common-field-label d-block mb-1"
      htmlFor={`val-${name}`}
      title={label}>
      {label}
    </label>
  ) : null;

// Strip field-config-only keys so they never reach a DOM element
function sanitizeField(field) {
  const {
    isRequired,
    handler,
    isSearchable,
    col,
    defaultAllSelect,
    floatingLabel,
    noBottomMargin,
    ...rest
  } = field || {};
  return rest;
}

function FilterCommonInput({
  type = '',
  isSearchable = false,
  name = '',
  label = '',
  control = {},
  options = [],
  dataLabel = 'name',
  dataValue = 'id',
  field,
  errors,
  getSelectedValueParentGlName = () => {},
  setShowModal = () => {},
  handleSelectedData = () => {},
  optionMaxWidth = '400px',
  isClearable = true
}) {
  const safeField = sanitizeField(field);
  const colProps = field?.col || FILTER_COL;

  if (isSearchable) {
    return (
      <Col {...colProps} key={name}>
        <div className="form-group mb-3" data-testid={`field-${name}`}>
          <FilterFieldLabel label={label} name={name} />
          <AccReactSelectInputController
            control={control}
            name={name}
            options={
              options?.map((item) => ({
                id: item[dataValue],
                name: item[dataLabel]
              })) ?? []
            }
            optionMaxWidth={optionMaxWidth}
            isClearable={isClearable}
            virtualize={field?.virtualize}
            // The field's own onChangeHandler (e.g. bank -> branch cascades)
            // used to be dropped here: only the panel-level
            // handleSelectedData was called, and no page passes that.
            onChangeHandler={(data) => {
              field?.onChangeHandler?.(data);
              handleSelectedData(name, data);
            }}
          />
        </div>
      </Col>
    );
  }

  if (type === 'date') {
    return (
      <Col {...colProps} key={name}>
        <div className="form-group mb-3" data-testid={`field-${name}`}>
          <FilterFieldLabel label={label} name={name} />
          <AccDatePickerController
            control={control}
            name={name}
            dateOnly
            canEdit
          />
        </div>
      </Col>
    );
  } else if (type === 'autocomplete') {
    return (
      <Col {...colProps} key={field?.name}>
        <div className="position-relative mb-3">
          <CommonInputFields
            label={field?.label}
            errors={errors}
            type={field?.type}
            name={field?.name}
            control={control}
            getSelectedValue={getSelectedValueParentGlName}
            asyncOptionsUrl={field?.asyncOptionsUrl}
            dataLabel={field?.dataLabel}
            dataValue={field?.dataValue}
            placeholder={field?.placeholder}
            onPasteAutoFill
            required={field?.required}
            floatingLabel
            noBottomMargin
          />

          {/* <Button
            className="position-absolute end-0 bottom-0 p-2"
            variant="outline-success"
            onClick={() => setShowModal(true)}>
            <BiSearch size={25} />
          </Button> */}
        </div>
      </Col>
    );
  } else if (type === 'status') {
    return (
      <Col {...colProps} key={name}>
        <div className="form-group mb-3" data-testid={`field-${name}`}>
          <FilterFieldLabel label={label} name={name} />
          {/* Status options carry a boolean `code` (booleanOptions). The
              controller keeps `false` as a real value: it maps with `??`, and
              only null / '' count as empty. */}
          <AccReactSelectInputController
            control={control}
            name={name}
            labelKey="name"
            valueKey="code"
            placeholder={field?.placeholder || '--- Select ---'}
            isClearable={field?.isClearable}
            options={options?.length > 0 ? options : booleanOptions(true)}
          />
        </div>
      </Col>
    );
  } else {
    return (
      <Col key={field?.name} {...colProps}>
        <div className="position-relative mb-3">
          <CommonInputFields
            label={field?.label}
            errors={errors}
            type={field?.type}
            name={field?.name}
            control={control}
            {...safeField}
            {...(field?.name === 'accParent' && {
              asyncOptionsUrl:
                API.ChartOfParentAccountGetByGLCodeAndTypeId +
                `?isActive=true&glCode=`
            })}
            floatingLabel
            noBottomMargin
          />
          {/* {field?.name === 'accParent' && (
            <Button
              className="position-absolute end-0 bottom-0"
              variant="outline-success"
              style={{ padding: 6 }}
              onClick={() => setShowModal(true)}>
              <BiSearch size={25} />
            </Button>
          )} */}
        </div>
      </Col>
    );
  }
}

export default CommonFilterFields;
