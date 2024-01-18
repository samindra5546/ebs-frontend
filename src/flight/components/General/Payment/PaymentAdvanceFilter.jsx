import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';

const PaymentAdvanceFilter = ({
  searchFields = [],
  show = false,
  setQueryFilters = () => {},
  defaultValues = {},
  setExportPayload = {}
}) => {
  // hook form initialized
  const { control, handleSubmit, reset, setValue } = useForm();

  //   form Submit handler
  const onFormSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    if (searchQuery) {
      setQueryFilters(searchQuery);
    }
    if (data) {
      setExportPayload(data);
    }
  };

  const onFormReset = () => {
    reset();
    setQueryFilters('');
  };

  useEffect(() => {
    if (typeof defaultValues === 'object') {
      Object.entries(defaultValues)?.map(([key, value]) => {
        setValue(key, value);
      });
    }
  }, []);
  return (
    <div className={`collapsible ${show ? 'open' : ''}`}>
      <div className="card m-0">
        <div className="card-body py-3">
          <div className="form-validation">
            <form className="form-valide" onSubmit={handleSubmit(onFormSubmit)}>
              <div className="form-group row">
                {searchFields?.map(
                  ({
                    name = '',
                    label = '',
                    controller: InputController = TextInputController,
                    inputProps = {}
                  }) => (
                    <div className={'form-group mb-3 col-xl-3'} key={name}>
                      <div>
                        <label className="fs-5" htmlFor={`input-${name}`}>
                          {`${label || convertToTitleCase(name)}:`}
                        </label>
                      </div>
                      <div>
                        <InputController
                          control={control}
                          name={name}
                          {...inputProps}
                        />
                      </div>
                    </div>
                  )
                )}
              </div>

              <div className="form-group my-2 d-flex justify-content-center">
                <button
                  type="submit"
                  className="btn btn-primary"
                  //   disabled={isLoading}
                >
                  Filter
                </button>
                <button
                  type="button"
                  onClick={onFormReset}
                  className="btn btn-danger ms-2">
                  Reset
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentAdvanceFilter;
