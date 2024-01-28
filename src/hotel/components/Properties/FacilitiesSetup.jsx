import React from 'react';
import CustomTitle from '../../../shared/components/CustomTitle';
import CustomTree from '../../../shared/hook-form-components/CustomTree';
import { useForm } from 'react-hook-form';
import { CustomCheck } from '../../../shared/hook-form-components';

const FacilitiesSetup = () => {
  const data = [
    {
      label: 'Safety & Security',
      checked: false,
      options: [{ label: '24 Hours Security', checked: true }]
    },
    {
      label: 'General',
      checked: false,
      options: [
        { label: 'Accessible Bathroom', checked: false },
        { label: 'Early Check-In', checked: false },
        { label: 'Gala Dinner', checked: false },
        { label: 'Lockers', checked: false },
        { label: 'Air Conditioning', checked: false },
        { label: 'Early Check-Out', checked: false },
        { label: 'Garden', checked: false },
        { label: 'No Alcohol', checked: false },
        { label: 'Check-In', checked: false },
        { label: 'Disability Friendly', checked: false },
        { label: 'Highchairs', checked: false },
        { label: 'Pay First', checked: false },
        { label: 'Check-Out', checked: false },
        { label: 'Elevator', checked: false },
        { label: 'ID Required', checked: false },
        { label: 'Smoke Detector', checked: false }
      ]
    },
    {
      label: 'Food & Drinks',
      checked: false,
      options: [
        { label: 'Accessible Bathroom', checked: false },
        { label: 'Early Check-In', checked: false },
        { label: 'Gala Dinner', checked: false },
        { label: 'Lockers', checked: false },
        { label: 'Air Conditioning', checked: false },
        { label: 'Early Check-Out', checked: false },
        { label: 'Garden', checked: false },
        { label: 'No Alcohol', checked: false },
        { label: 'Check-In', checked: false },
        { label: 'Disability Friendly', checked: false },
        { label: 'Highchairs', checked: false },
        { label: 'Pay First', checked: false },
        { label: 'Check-Out', checked: false },
        { label: 'Elevator', checked: false },
        { label: 'ID Required', checked: false },
        { label: 'Smoke Detector', checked: false }
      ]
    }
  ];
  const { control } = useForm();
  return (
    <div className="card">
      <div className="card-body">
        <CustomTree
          control={control}
          name="facilities"
          options={data}
          hideLabel
          isShowAsGroupName
        />
      </div>
    </div>
  );
};

export default FacilitiesSetup;

