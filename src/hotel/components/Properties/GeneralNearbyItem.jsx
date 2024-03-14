import React from 'react';
import {
  CustomInput,
  CustomInputWithUnit,
  CustomSelect
} from '../../../shared/hook-form-components';

const GeneralNearbyItem = ({ control, index, remove, nearbyListData }) => {
  return (
    <div className="row mb-3">
      <div className="col-lg-4">
        <CustomSelect
          control={control}
          name={`nearby.${index}.nearbyType`}
          label="Nearby Attractions Type"
          placeholder="Airport"
          options={nearbyListData}
          position="6"
          isLabelCenter
        />
      </div>
      <div className="col-lg-4">
        <CustomInput
          control={control}
          name={`nearby.${index}.attractionName`}
          label="Attraction Name"
          placeholder="Shahjalal Airport"
          position="6"
          isLabelCenter
        />
      </div>
      <div className="col-lg-4 d-flex justify-content-between align-items-center gap-3">
        <CustomInputWithUnit
          control={control}
          name={`nearby.${index}.distance`}
          label="Distance From Property"
          placeholder="20"
          unitOptions={[
            { label: 'Mile (MI)', value: 'MI' },
            { label: 'Kilometer (KM)', value: 'KM' },
            { label: 'Meter (M)', value: 'M' }
          ]}
          position="6"
          isLabelCenter
        />

        <div
          className="material-icons text-white bg-danger rounded-circle fs-6 fw-bold c-pointer p-1"
          onClick={() => remove(index)}>
          close
        </div>
      </div>
    </div>
  );
};

export default GeneralNearbyItem;

