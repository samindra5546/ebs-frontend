import React from 'react';
import { useForm } from 'react-hook-form';
import { useGetQuery } from '../../../shared/api/Mutations';
import CustomTree from '../../../shared/hook-form-components/CustomTree';

const FacilitiesSetup = () => {
  const { data, isLoading, refetch } = useGetQuery(
    ['facilities'],
    '/facilityType/getAllWithFacilityOrAmenity'
  );
  const { control, handleSubmit, watch } = useForm();
  const onSubmit = ({ facilities }) => {
    console.log({
      facilities: facilities
        .map(
          (i) =>
            i?.options?.length > 0 && i.options.filter((item) => item.checked)
        )
        .flat()
    });
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="card">
        <div className="card-body">
          {data?.length > 0 && (
            <CustomTree
              control={control}
              name="facilities"
              options={data}
              hideLabel
              isShowAsGroupName
            />
          )}

          <button className="btn btn-primary" type="submit">
            Submit
          </button>
        </div>
      </div>
    </form>
  );
};

export default FacilitiesSetup;

