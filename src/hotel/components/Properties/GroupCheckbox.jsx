import React from 'react';
import CustomCheck from '../../../shared/hook-form-components/CustomCheck';

export const GroupCheckbox = ({ control, title, optionList }) => {
  return (
    <>
      <div>
        <h5>{title}</h5>
        <hr />
      </div>

      {Array.isArray(optionList)
        ? optionList.map((item, index) => (
            <div key={index} className="col-sm-6 col-md-4 col-lg-3">
              <CustomCheck
                control={control}
                name={item?.id?.toString()}
                type="checkbox"
                options={[{ label: item?.label, value: true }]}
                defaultValue={false}
                hideLabel
                isSingleSelect
                // onChange={(props) => {
                //   // console.log('📢[GroupCheckbox.jsx:23]: props: ', props);
                //   // props?.handler(props?.value);
                // }}
              />
            </div>
          ))
        : null}
    </>
  );
};
