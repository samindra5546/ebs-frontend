import React from 'react';
import { useForm } from 'react-hook-form';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../../utilities/helperUtils';

const FilterFormBuilder = ({
  searchFields = [],
  show = false,
  setQueryFilters = () => {}
}) => {
  if (!searchFields?.length) {
    return;
  }

  const { control, handleSubmit, reset } = useForm();

  const onFormSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    if (searchQuery) {
      setQueryFilters(searchQuery);
    }
  };

  const onFormReset = () => {
    reset();
    setQueryFilters('');
  };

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

          <div className="form-group my-2">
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
  );
};

export default FilterFormBuilder;
