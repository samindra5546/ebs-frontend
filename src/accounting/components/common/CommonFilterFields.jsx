//hook
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import React from 'react';

//components
import { Button, Col, Row } from 'react-bootstrap';

// APIs

//notification toast
import { BiSearch } from 'react-icons/bi';
import { API } from '../../api/endpoints';
import { booleanOptions } from '../../utils/constants';
import { withoutEmptyValues } from '../../utils/commonFunc';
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

  return (
    <div className="card-body">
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

          <div className="d-flex align-items-center justify-content-center gap-3">
            <Button
              variant="danger"
              onClick={() => {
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
              }}>
              Clear
            </Button>

            <Button type="submit" variant="success">
              {'Search'}
            </Button>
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
  if (isSearchable) {
    return (
      <Col xs={12} sm={12} md={6} lg={4} xl={3} key={name}>
        <div className="position-relative">
          <div className="mb-3 form-group row">
            <label
              className="col-lg-4 common-field-label text-lg-end"
              htmlFor={`val-${name}`}>
              {label}
              {/* <span className="text-danger">&nbsp;*</span> */}
            </label>
            <div className="col-lg-8">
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
          </div>
        </div>
      </Col>
    );
  }

  if (type === 'date') {
    return (
      <Col xs={12} sm={12} md={6} lg={4} xl={3} key={name}>
        <div className="form-group mb-3 row">
          <label
            className="col-lg-4 col-form-label common-field-label text-lg-end"
            htmlFor={`val-${name}`}
            style={{
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              paddingRight: '7px'
            }}>
            {label}
          </label>
          <div className="col-lg-8">
            <AccDatePickerController
              control={control}
              name={name}
              dateOnly
              canEdit
            />
          </div>
        </div>
      </Col>
    );
  } else if (type === 'autocomplete') {
    return (
      <Col xs={12} sm={12} md={6} lg={4} xl={3} key={field?.name}>
        <div className="position-relative">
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
          />

          <Button
            className="position-absolute top-0 p-2"
            variant="outline-success"
            style={{ right: 0 }}>
            <BiSearch
              size={25}
              onClick={() => {
                setShowModal(true);
              }}
            />
          </Button>
        </div>
      </Col>
    );
  } else if (type === 'status') {
    return (
      <Col xs={12} sm={12} md={6} lg={4} xl={3} key={name}>
        <div className="form-group mb-3 row">
          <label
            className="col-lg-4 col-form-label common-field-label text-lg-end"
            htmlFor={`val-${name}`}
            style={{
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              paddingRight: '7px'
            }}>
            {label}
          </label>
          <div className="col-lg-8">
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
        </div>
      </Col>
    );
  } else {
    return (
      <Col
        key={field?.name}
        {...(field.col || { xs: 12, sm: 12, md: 6, lg: 4, xl: 3 })}>
        <div className="position-relative">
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
          />
          {field?.name === 'accParent' && (
            <Button
              className="position-absolute top-0 "
              variant="outline-success"
              style={{ padding: 6, left: '77%' }}>
              <BiSearch
                size={25}
                onClick={() => {
                  setShowModal(true);
                }}
              />
            </Button>
          )}
        </div>
      </Col>
    );
  }
}

export default CommonFilterFields;
