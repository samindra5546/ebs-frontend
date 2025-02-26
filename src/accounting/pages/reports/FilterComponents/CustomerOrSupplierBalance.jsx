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

const CustomerOrSupplierBalance = React.memo(
  ({ fields = [], initialValues = {}, setQuery = () => {} }) => {
    const [selectedValues, setSelectedValues] = useState({});

    const getOptions = (name) =>
      fields.find((item) => item?.name === name)?.options ?? [];

    const {
      handleSubmit,
      setValue,
      reset,
      control,
      formState: { errors }
    } = useForm({
      resolver: yupResolver(
        yup.object({
          accountIds: yup
            .array()
            .min(1, 'Select at least one option')
            .required('This field is required'),
          toDate: yup.date().required('To Date is Required')
        })
      ),
      defaultValues: initialValues
    });

    useEffect(() => {
      const updatedSelectedValues = {};

      fields.forEach(({ name, type }) => {
        if (type === 'multiselectDropdown') {
          const options = getOptions(name);
          updatedSelectedValues[name] = options;
          setValue(
            name,
            options.map((item) => item.value)
          ); // Initialize form values
        }
      });

      setSelectedValues(updatedSelectedValues);
      // reset(initialValues);
    }, [fields]);

    const handleSelection = (data, fieldName) => {
      setSelectedValues((prev) => ({ ...prev, [fieldName]: data }));
      setValue(
        fieldName,
        data.map((item) => item.value)
      );
    };

    const handleReset = () => {
      reset(initialValues);
      const resetValues = {};
      fields.forEach(({ name, type }) => {
        if (type === 'multiselectDropdown')
          resetValues[name] = getOptions(name);
      });

      setSelectedValues(resetValues);
    };

    const onSubmit = (data) => {
      setQuery({ ...data, toDate: formatDate(data.toDate) });
    };

    return (
      <div className="form-validation">
        <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
          <Row>
            {fields.map((field) => (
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
                        options={field?.options ?? []}
                        className={styles.rmsc}
                        value={selectedValues[field?.name] ?? []}
                        onChange={(data) => handleSelection(data, field?.name)}
                        overrideStrings={{
                          selectSomeItems: 'Select one or more',
                          allItemsAreSelected: 'All are selected'
                        }}
                        ClearSelectedIcon={null}
                        valueRenderer={() => {
                          const selected = selectedValues[field?.name] ?? [];
                          if (
                            selected.length &&
                            field?.options?.length &&
                            selected.length !== field?.options.length
                          ) {
                            return `${selected.length} Selected out of ${field.options.length}`;
                          }
                          return null;
                        }}
                      />
                      {errors[field?.name] && (
                        <p
                          className="text-danger m-0"
                          style={{ fontSize: '0.8rem' }}>
                          {errors[field?.name]?.message}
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
                    required={field?.isRequired}
                    errors={errors}
                    {...(field?.type === 'datePicker' && { canEdit: true })}
                  />
                )}
              </Col>
            ))}
          </Row>

          <div className="col-xl-12 form-group mb-3">
            <div className="d-flex align-items-center flex-wrap gap-2 justify-content-center mt-3">
              <button
                type="reset"
                className="btn btn-danger px-3"
                onClick={handleReset}>
                Reset
              </button>
              <button type="submit" className="btn btn-primary px-3">
                Filter
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }
);

export default CustomerOrSupplierBalance;

