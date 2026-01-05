import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  CustomAdvanceSelect,
  CustomDatePicker,
  CustomInput,
  CustomSelect
} from '../../hook-form-components';
import CustomClearableInput from '../../hook-form-components/CustomClearableInput';

function CustomFilter({
  title = 'Table Title',
  onSearchCallback,
  fieldArray = [],
  isPrimarySearch = false,
  setIsDateSelected = () => {}
}) {
  const { control, handleSubmit, reset } = useForm();
  const [isOpen, setIsOpen] = useState(false);

  const primaryField = [...fieldArray]?.at(0);

  const sanitizeAndSubmit = (data) => {
    const sanitizedData = sanitizePayload(data);
    onSearchCallback(sanitizedData);
  };

  const sanitizePayload = (data) => {
    Object.keys(data).forEach((key) => {
      if (typeof data[key] === 'string') {
        data[key] = data[key].trim();
      }
    });

    return data;
  };

  return (
    <>
      <form onSubmit={handleSubmit(sanitizeAndSubmit)}>
        <section>
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">{title}</h4>
            <div className="d-flex gap-2 align-items-center">
              {isPrimarySearch && (
                <>
                  <CustomClearableInput
                    hideLabel
                    control={control}
                    name={primaryField?.name}
                    placeholder={primaryField.placeholder}
                    handleClear={function () {
                      reset();
                      onSearchCallback();
                    }}
                    handleSubmit={() => {
                      onSearchCallback();
                    }}
                  />

                  <button className="btn btn-primary px-3" type="submit">
                    Search
                  </button>
                </>
              )}

              <div onClick={() => setIsOpen((state) => !state)} role="button">
                <div
                  className={`d-flex justify-content-center align-items-center rounded-1 action-btn-rounded ${isOpen ? 'bg-danger' : 'bg-primary'}`}>
                  <i
                    className={`fa text-white fs-5 d-block ${isOpen ? 'fa-times' : 'fa-filter'}`}></i>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className={`collapsible ${isOpen ? 'open' : ''}`}>
          <div className=" card-body py-3">
            <div className="row">
              {fieldArray
                ?.slice(isPrimarySearch ? 1 : 0)
                .map((field, index) => {
                  return (
                    <div key={index} className="col-xl-3 mb-3">
                      {field.type === 'input' ? (
                        <CustomInput
                          control={control}
                          name={field?.name}
                          label={field?.label}
                          placeholder={
                            field?.placeholder ?? `Enter ${field?.label}`
                          }
                          inlineLabel={false}
                          {...field?.fieldProps}
                        />
                      ) : field.type === 'select' ? (
                        <CustomSelect
                          control={control}
                          name={field?.name}
                          label={field?.label}
                          placeholder={field?.placeholder}
                          options={field?.options}
                          defaultValue=""
                          inlineLabel={false}
                          isClearable
                          {...field?.fieldProps}
                        />
                      ) : field.type === 'search' ? (
                        <CustomAdvanceSelect
                          control={control}
                          name={field?.name}
                          label={field?.label}
                          options={field?.options}
                          inlineLabel={false}
                          {...field?.fieldProps}
                        />
                      ) : field?.type === 'date' ? (
                        <div className="mt-2">
                          <CustomDatePicker
                            control={control}
                            name={field?.name}
                            label={field?.label}
                            inlineLabel={false}
                            {...field?.fieldProps}
                          />
                        </div>
                      ) : (
                        <CustomInput
                          control={control}
                          name={field?.name}
                          label={field?.label}
                          placeholder={field?.placeholder}
                          inlineLabel={false}
                          {...field?.fieldProps}
                        />
                      )}
                    </div>
                  );
                })}

              <div className="form-group mb-3 row gap-2">
                <div className="col-lg-12  d-flex justify-content-end align-items-center flex-wrap gap-2">
                  <button type="submit" className="btn btn-primary px-3">
                    Filter
                  </button>
                  <button
                    type="reset"
                    className="btn btn-danger px-3"
                    onClick={() => {
                      reset();
                      onSearchCallback();
                      setIsDateSelected(false);
                    }}>
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </>
  );
}

export default CustomFilter;
