import React from 'react';
import CustomTitle from '../../../shared/components/CustomTitle';
import CustomTree from '../../../shared/hook-form-components/CustomTree';
import { useForm } from 'react-hook-form';
import { useGetQuery } from '../../../shared/api/Mutations';
import { DevTool } from '@hookform/devtools';
import CustomImageUpload from '../../../shared/hook-form-components/CustomImageUpload';

const FacilitiesSetup = () => {
  // const data = [
  //   {
  //     label: 'Safety & Security',
  //     checked: false,
  //     options: [{ label: '24 Hours Security', checked: true }]
  //   },
  //   {
  //     label: 'General',
  //     checked: false,
  //     options: [
  //       { label: 'Accessible Bathroom', checked: false },
  //       { label: 'Early Check-In', checked: false },
  //       { label: 'Gala Dinner', checked: false },
  //       { label: 'Lockers', checked: false },
  //       { label: 'Air Conditioning', checked: false },
  //       { label: 'Early Check-Out', checked: false },
  //       { label: 'Garden', checked: false },
  //       { label: 'No Alcohol', checked: false },
  //       { label: 'Check-In', checked: false },
  //       { label: 'Disability Friendly', checked: false },
  //       { label: 'Highchairs', checked: false },
  //       { label: 'Pay First', checked: false },
  //       { label: 'Check-Out', checked: false },
  //       { label: 'Elevator', checked: false },
  //       { label: 'ID Required', checked: false },
  //       { label: 'Smoke Detector', checked: false }
  //     ]
  //   },
  //   {
  //     label: 'Food & Drinks',
  //     checked: false,
  //     options: [
  //       { label: 'Accessible Bathroom', checked: false },
  //       { label: 'Early Check-In', checked: false },
  //       { label: 'Gala Dinner', checked: false },
  //       { label: 'Lockers', checked: false },
  //       { label: 'Air Conditioning', checked: false },
  //       { label: 'Early Check-Out', checked: false },
  //       { label: 'Garden', checked: false },
  //       { label: 'No Alcohol', checked: false },
  //       { label: 'Check-In', checked: false },
  //       { label: 'Disability Friendly', checked: false },
  //       { label: 'Highchairs', checked: false },
  //       { label: 'Pay First', checked: false },
  //       { label: 'Check-Out', checked: false },
  //       { label: 'Elevator', checked: false },
  //       { label: 'ID Required', checked: false },
  //       { label: 'Smoke Detector', checked: false }
  //     ]
  //   }
  // ];

  const { data, isLoading, refetch } = useGetQuery(
    ['facilities'],
    '/facilityType/getAllWithFacilityOrAmenity'
  );
  const { control, handleSubmit } = useForm();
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
              options={data ?? []}
              hideLabel
              isShowAsGroupName
            />
          )}

          <div>
            <CustomImageUpload
              control={control}
              name="test"
              isMultiUpload
              nestedKey="test1"
            />
          </div>

          <button className="btn btn-primary" type="submit">
            Submit
          </button>
        </div>
      </div>
      <DevTool control={control} placement="top-left" />
    </form>
  );
};

export default FacilitiesSetup;

