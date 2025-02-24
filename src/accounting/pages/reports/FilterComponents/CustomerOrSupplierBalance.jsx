import React, { useEffect, useState } from 'react';
import CommonInputFields, {
  Label
} from '../../../components/common/CommonInputFields';
import { Col, Row } from 'react-bootstrap';
import { MultiSelect } from 'react-multi-select-component';
import styles from '../../../pages/chequeManagement/common.module.css';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import formatDate from '../../../utils/formatDate';

const CustomerOrSupplierBalance = ({ fields = [], initialValues = {} }) => {
  const multiSelectOptions =
    fields?.find((item) => item?.name === 'accountId')?.options ?? [];

  const [selected, setSelected] = useState([]);

  useEffect(() => {
    if (Array.isArray(multiSelectOptions) && multiSelectOptions.length > 0) {
      setSelected(multiSelectOptions);
    }
    reset({
      ...initialValues,
      accountId: getDropDownValues()
    });
  }, [multiSelectOptions]);

  const {
    handleSubmit,
    setValue,
    getValues,
    reset,
    control,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(
      yup
        .object({
          accountId: yup
            .array()
            .min(1, 'Select at least one option')
            .required('This field is required'),
          toDate: yup.date().required('To Date is Required')
          // accountId: yup.string().required('Select One')
        })
        .required()
    ),
    defaultValues: initialValues
  });

  const getDropDownValues = () => {
    const initiallySelectedValues = multiSelectOptions?.map(
      (item) => item?.value
    );

    return initiallySelectedValues;
  };

  const convertStringToBoolean = (val) => {
    switch (val) {
      case 'yes':
        return true;
      case 'no':
        return false;

      default:
        return null;
    }
  };

  const handleReset = () => {
    // isEnabled(true);
    reset();
    setValue('accountId', getDropDownValues());
    setSelected(multiSelectOptions);
  };

  const handleSelection = (data) => {
    // console.log(data);
    setSelected(data);
    const selectedValues = data?.map((item) => item?.value);
    setValue('accountId', selectedValues);
  };

  const onSubmit = (data) => {
    const formData = {
      ...data,
      toDate: formatDate(data.toDate),
      glType: convertStringToBoolean(data?.glType)
    };
    console.log(formData);
  };

  return (
    <div className="form-validation">
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <Row>
          {fields?.map((field) => (
            <Col key={field?.name} xs={12} sm={12} lg={6} xl={4} xxl={4}>
              {field?.type === 'multiselectDropdown' ? (
                <Row>
                  {field?.label && (
                    <Col xs={4}>
                      <Label
                        label={field?.label}
                        required={field?.isRequired}
                      />
                    </Col>
                  )}
                  <Col xs={field?.label ? 8 : 12}>
                    <MultiSelect
                      options={field?.options?.length > 0 ? field?.options : []}
                      // isOpen={true}
                      className={`${styles.rmsc}`}
                      value={selected}
                      onChange={handleSelection}
                      // isCreatable={true}
                      overrideStrings={{
                        selectSomeItems: 'Select one or more',
                        allItemsAreSelected: 'All are selected'
                      }}
                      ClearSelectedIcon={null}
                      valueRenderer={() => {
                        if (
                          selected?.length > 0 &&
                          field?.options?.length > 0 &&
                          selected?.length !== field?.options?.length
                        )
                          return `${selected?.length} Selected out of ${field?.options?.length}`;
                        else return;
                      }}
                    />
                    {errors?.accountId && (
                      <p
                        className="text-danger m-0"
                        style={{ fontSize: '0.8rem' }}>
                        {errors?.accountId?.message}
                      </p>
                    )}
                  </Col>
                </Row>
              ) : (
                <CommonInputFields
                  control={control}
                  type={field?.type}
                  name={field?.name}
                  label={field?.label}
                  placeholder={field?.placeholder}
                  // disabled={field?.disabled}
                  required={field?.isRequired}
                  // floatingLabel={field?.floatingLabel}
                  // noBottomMargin={field?.noBottomMargin}
                  errors={errors}
                  //   {...(field?.type === 'searchableDropdown' && {
                  //     labelKey: field?.dataLabel,
                  //     valueKey: field?.dataValue,
                  //     options: field?.options,
                  //     isClearable: true
                  //     // onChangeHandler: (data) =>
                  //     //   handleSearchableDropdown(data, field)
                  //   })}

                  {...(field?.type === 'dropdown' && {
                    dataLabel: field?.dataLabel,
                    dataValue: field?.dataValue,
                    options: field?.options,
                    getSelectedValue: (data) => {
                      setValue(
                        'glType',
                        data?.id?.toString()?.toLowerCase() || ''
                        // { shouldDirty: true }
                      );
                    }
                  })}
                  {...(field?.type === 'datePicker' && {
                    canEdit: true
                    // min: field?.name === 'toDate' ? new Date(fromDate) : '',
                    // onDateSelect: (e) => handleDatePickerChange(e, field?.name)
                  })}
                />
              )}
            </Col>
          ))}
        </Row>

        {/* action button  */}
        <div className="col-xl-12 form-group mb-3">
          <div className="d-flex align-items-center flex-wrap gap-2 justify-content-center mt-3">
            <button
              type="reset"
              className="btn btn-danger px-3"
              onClick={handleReset}
              // disabled={!isDirty}
            >
              Reset
            </button>

            <button
              type="submit"
              className="btn btn-primary px-3"
              // disabled={!isDirty}
            >
              Filter
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CustomerOrSupplierBalance;

