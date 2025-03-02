import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import useUrlPagination from '../../hooks/useUrlPagination';
import PermissionWrapper from '../AuthorizationComponents/PermissionWrapper';
import TextInputController from './TextInputController';

const FilterFormBuilder = ({
  show = false,
  searchFields = [],
  setQueryFilters = () => {},
  defaultValues = {},
  filterButtonText = 'Filter',
  disableButtons = false,
  validationSchema = null,
  reportDownloadHandler,
  submitActionButtons = [
    {
      title: filterButtonText,
      className: 'btn btn-primary px-3'
    }
  ],
  mutate
}) => {
  const { setPage, setSize } = useUrlPagination();
  const { control, handleSubmit, reset, setValue } = useForm({
    resolver: validationSchema ? yupResolver(validationSchema) : null
  });

  const onFormSubmit = (data, e) => {
    const submitter = e?.nativeEvent?.submitter;

    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    if (submitter?.name === 'excel') {
      reportDownloadHandler('excel', searchQuery);
      return;
    }

    if (submitter?.name === 'csv') {
      reportDownloadHandler('csv', searchQuery);
      return;
    }

    setQueryFilters(searchQuery);
    setPage(1);
    mutate();
  };

  const onFormReset = () => {
    reset(defaultValues);
    setQueryFilters('');
    setPage(1);
    setSize(10);
  };

  useEffect(() => {
    if (typeof defaultValues === 'object') {
      Object.entries(defaultValues)?.forEach(([key, value]) => {
        setValue(key, value);
      });
    }
  }, []);

  useEffect(() => {
    !show && onFormReset();
  }, [show]);

  if (!searchFields?.length) {
    return;
  }

  return (
    <div className={`collapsible ${show ? 'open' : ''}`}>
      <hr />
      <div className="form-validation px-1">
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
            {submitActionButtons?.map(
              ({ title, className, name, icon, permissionCode = '0001' }) => (
                <PermissionWrapper componentCode={permissionCode} key={name}>
                  <button
                    type="submit"
                    name={name}
                    className={`${className} me-2`}
                    disabled={disableButtons}>
                    {icon}
                    {title}
                  </button>
                </PermissionWrapper>
              )
            )}
            <button
              type="button"
              disabled={disableButtons}
              onClick={onFormReset}
              className="btn btn-danger px-3">
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FilterFormBuilder;
