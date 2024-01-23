import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useForm } from 'react-hook-form';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';

const CRMAdvanceFilter = ({ show, setAdvanceSearchQuery }) => {
  const { control, reset, handleSubmit } = useForm();

  //.........getting Services type data.........//
  const { data: { data: servicesData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForB2CServiceCode'
  ]);

  //.........getting Services type data.........//
  const { data: { data: supportsData = [] } = {} } = useQuery([
    '/api/Support/DropdownForSupportType'
  ]);

  const filterFileds = [
    {
      name: 'CustomerId',
      controller: TextInputController
    },
    {
      name: 'ServiceId',
      controller: SelectInputController,
      inputProps: {
        options: servicesData
      }
    },
    {
      name: 'SupportTypeId',
      controller: SelectInputController,
      inputProps: {
        options: supportsData
      }
    }
  ];

  const onSubmit = (data) => {
    const searchQuery = Object?.entries(data)
      .filter((query = []) => Boolean(query[1]))
      ?.map(([key, value]) => `${key}=${value}`)
      .join('&');
    if (searchQuery) {
      setAdvanceSearchQuery(searchQuery);
    }
  };

  return (
    <>
      {show && (
        <div className="card m-0">
          <div className="card-body py-3">
            <div className="form-validation">
              <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                <div className="row">
                  {filterFileds?.map((item) => {
                    const {
                      name = '',
                      label = '',
                      controller: FormInputController,
                      inputProps = {}
                    } = item;
                    return (
                      <div className={'form-group mb-3 col-xl-4'} key={name}>
                        <div>
                          <label className="fs-5" htmlFor={`input-${name}`}>
                            {`${label || convertToTitleCase(name)}:`}
                          </label>
                        </div>
                        <div>
                          <FormInputController
                            control={control}
                            name={name}
                            {...inputProps}
                          />
                        </div>
                      </div>
                    );
                  })}
                  {/* action button  */}
                  <div className="form-group mb-3 row gap-2">
                    <div className="col-lg-12  d-flex  flex-wrap  gap-1 ">
                      <button type="submit" className="btn btn-primary">
                        Filter
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => {
                          reset();
                          setAdvanceSearchQuery({});
                        }}>
                        Reset
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CRMAdvanceFilter;
