import { useQuery } from '@tanstack/react-query';
import React from 'react';
import SelectInputController from '../../../../flight/components/Common/FormComponents/SelectInputController';
import { useForm } from 'react-hook-form';

const CRMAdvanceFilter = () => {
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

  return (
    <div className="card m-0">
      <div className="card-body py-3">
        <div className="form-validation">
          <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
            <div className="row">
              {filterFileds?.map((item, index) => {
                const {
                  name = '',
                  label = '',
                  controller: FormInputController,
                  inputProps = {}
                } = item;
                return (
                  <div className={'form-group mb-3 col-xl-3'} key={name}>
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
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CRMAdvanceFilter;
