//hook
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

//components
import { Col, Row } from 'react-bootstrap';
import { MdClose } from 'react-icons/md';

// APIs

//notification toast
import { API } from '../../api/endpoints';
import { withoutEmptyValues } from '../../utils/commonFunc';
import { booleanOptions } from '../../utils/constants';
import SearchModal from '../common/SearchModal';
import AccDatePickerController from './AccDatePickerController';
import CommonInputFields from './CommonInputFields';
import AccReactSelectInputController from './FormController/AccReactSelectInputController';
import ReactSelectInputController from './FormController/ReactSelectInputController';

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

  // ---- Facet chips ------------------------------------------------------
  // Applied criteria read back as removable chips (skill §"Search and Filter
  // Rules"). Purely additive: the underlying submit/reset behaviour below is
  // unchanged, a chip's ✕ just re-submits without that one key.
  const fieldLabelByName = React.useMemo(() => {
    const map = {};
    (fields ?? []).forEach((field) => {
      if (field?.name) map[field.name] = field?.label || field.name;
    });
    return map;
  }, [fields]);

  const describeFacetValue = (value) => {
    if (Array.isArray(value)) return `${value.length} selected`;
    if (value && typeof value === 'object')
      return `${value.label ?? value.name ?? value.value ?? ''}`;
    return `${value}`;
  };

  const facets = Object.entries(nonEmptySearchValues ?? {})
    .filter(([key]) => key !== 'reconGlName' && key !== 'rId')
    .map(([key, value]) => ({
      key,
      label: `${fieldLabelByName[key] ?? key}: ${describeFacetValue(value)}`
    }));

  const removeFacet = (key) => {
    const next = { ...(nonEmptySearchValues ?? {}) };
    delete next[key];
    setValue(key, null);
    getSearchFieldsValue(withoutEmptyValues(next));
  };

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
    <div className="odoo-filter-panel">
      <div className="form-validation">
        {!!facets.length && (
          <div className="odoo-filter-facets">
            <span className="odoo-filter-facets-label">Applied:</span>
            {facets.map((facet) => (
              <span className="odoo-facet" key={facet.key}>
                <span className="odoo-facet-label">{facet.label}</span>
                <button
                  type="button"
                  className="odoo-facet-remove"
                  onClick={() => removeFacet(facet.key)}
                  aria-label={`Remove filter ${facet.label}`}
                  title="Remove filter">
                  <MdClose size={14} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="odoo-filter-sections">
          <span className="odoo-filter-section-title">Filters</span>
          <span className="odoo-filter-section-title">Group By</span>
          <span className="odoo-filter-section-title">Favorites</span>
        </div>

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
            <button type="submit" className="btn btn-primary odoo-btn">
              Search
            </button>

            <button
              type="button"
              className="btn btn-secondary odoo-btn"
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
  placeholder,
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
        <div className="form-group mb-3">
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
            onChangeHandler={(data) => handleSelectedData(name, data)}
          />
        </div>
      </Col>
    );
  }

  if (type === 'date') {
    return (
      <Col {...colProps} key={name}>
        <div className="form-group mb-3">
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
        <div className="form-group mb-3">
          <FilterFieldLabel label={label} name={name} />
          <ReactSelectInputController
            control={control}
            name={name}
            labelKey="name"
            valueKey="code"
            placeholder={placeholder}
            // isClearable={true}
            options={options?.length > 0 ? options : booleanOptions(true)}
            {...safeField}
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
