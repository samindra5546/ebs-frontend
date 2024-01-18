import React from 'react';
import CustomCheck from '../../../shared/hook-form-components/CustomCheck';

export const GroupCheckbox = ({ control, title, itemList }) => {
  return (
    <>
      <div>
        <h5>{title}</h5>
        <hr />
      </div>

      {Array.isArray(itemList)
        ? itemList.map((item, index) => (
            <div key={index} className="col-sm-6 col-md-4 col-lg-3">
              <CustomCheck
                control={control}
                name={item?.value}
                type="checkbox"
                options={[{ label: item?.label, value: true }]}
                defaultValue={item?.isActive}
                hideLabel
                onChange={(props) => {
                  // console.log('📢[GroupCheckbox.jsx:23]: props: ', props);
                  // props?.handler(props?.value);
                }}
              />
            </div>
          ))
        : null}
    </>
  );
};
