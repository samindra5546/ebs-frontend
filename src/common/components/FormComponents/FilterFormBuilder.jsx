import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import useUrlPagination from '../../hooks/useUrlPagination';
import TextInputController from './TextInputController';

const FilterFormBuilder = ({
  show = false,
  searchFields = [],
  setQueryFilters = () => {},
  defaultValues = {},
  filterButtonText = 'Filter',
  disableButtons = false,
  validationSchema = null
}) => {
  if (!searchFields?.length) {
    return;
  }

  const { control, handleSubmit, reset, setValue, watch } = useForm({
    resolver: validationSchema ? yupResolver(validationSchema) : null
  });

  console.log(watch('fromDate'));

  const { setPage } = useUrlPagination();

  const onFormSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    setQueryFilters(searchQuery);
    setPage(1);
  };

  const onFormReset = () => {
    reset(defaultValues);
    setQueryFilters('');
  };

  useEffect(() => {
    if (typeof defaultValues === 'object') {
      Object.entries(defaultValues)?.map(([key, value]) => {
        setValue(key, value);
      });
    }
  }, []);

  useEffect(() => {
    !show && onFormReset();
  }, [show]);

  return (
    <div className={`collapsible ${show ? 'open' : ''}`}>
      <hr />
      <div className="form-validation">
        <form className="form-valide" onSubmit={handleSubmit(onFormSubmit)}>
          <div className="form-group row">
            {searchFields?.map(
              ({
                name = '',
                label = '',
                required = false,
                controller: InputController = TextInputController,
                inputProps = {}
              }) => (
                <div className={'form-group mb-3 col-xl-3'} key={name}>
                  <div>
                    <label className="fs-5" htmlFor={`input-${name}`}>
                      {`${label || convertToTitleCase(name)}:`}
                      {required ? (
                        <span className="text-danger ms-1">*</span>
                      ) : (
                        ''
                      )}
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

          <div className="form-group my-2">
            <button
              type="submit"
              className="btn btn-primary px-3"
              disabled={disableButtons}>
              {filterButtonText}
            </button>
            <button
              type="button"
              disabled={disableButtons}
              onClick={onFormReset}
              className="btn btn-danger ms-2 px-3">
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FilterFormBuilder;
