import React, { useState } from 'react';

/**
 *
 * this component can be used with both array type and non-array type inputs
 *
 * How to use the props:-
 *
 * use fieldName, indexNumber, and propertyName in case of schema objects like the following
 * children = [ { name: "Tom", age: 12 }, { name: "Jerry", age: 6 } ]
 *
 * use fieldName, indexNumber, and don't use propertyName in case of input like
 * childAges = [12, 6]
 *
 * and use only the fieldName in case of input like
 * childAge = 12
 *
 * each element in the items prop of this component must have a unique `value` property
 * structure of each element in the items array: { label: string, value: number }
 */
export const TourDialpadStyleSelect = ({
  items,
  setValue = () => {},
  getValues = () => {},
  onOptionSelect = () => {}, // prop function, outputs the selected item to this components parent
  placeholderFn = () => {}, // returns a string that is used as a placeholder
  fieldName,
  indexNumber,
  propertyName,
  register,
  errors
}) => {
  let name = '';
  if (propertyName) {
    name = `${fieldName}.${indexNumber}.${propertyName}`;
  } else {
    if (fieldName) {
      name = `${fieldName}.${indexNumber}`;
    } else {
      name = fieldName;
    }
  }

  const [expandPanel, setExpandPanel] = useState(false);

  return (
    <div>
      <input type="hidden" {...register(name)} />
      <div
        role="button"
        onClick={() => setExpandPanel((prev) => !prev)}
        className="rounded-1 overflow-hidden d-flex justify-content-center align-items-center"
        style={{
          width: '12.5rem',
          height: expandPanel ? '13.6rem' : '2rem',
          transitionProperty: 'opacity, height',
          transitionDuration: '0.2s',
          transitionTimingFunction: 'ease-in-out',
          backgroundColor: '#F1F5F9',
          border: '1px solid #D8B4FE'
        }}>
        <div style={{ width: '92%', height: '92%' }}>
          <div
            className="overflow-hidden"
            style={{
              display: 'grid',
              gridTemplateColumns: 'auto auto',
              gap: '0.5rem',
              height: expandPanel ? '100%' : '0',
              opacity: expandPanel ? '1' : '0',
              transitionProperty: 'height, opacity',
              transitionDuration: '0.2s',
              transitionTimingFunction: 'ease-in-out'
            }}>
            {items?.map((item, index) => (
              <div
                key={index}
                role="button"
                className="g-col-6 text-center rounded-1"
                onClick={() => {
                  setValue(name, item?.value, { shouldValidate: true });
                  onOptionSelect(item);
                }}
                style={{
                  backgroundColor: 'white',
                  border: '1px solid #CBD5E1'
                }}>
                {item?.label}
              </div>
            ))}
          </div>
          <div
            role="button"
            className="d-flex justify-content-center align-items-center"
            style={{
              opacity: expandPanel ? '0' : '1',
              height: expandPanel ? '0' : '100%',
              transitionProperty: 'opacity, height',
              transitionDuration: '0.2s',
              transitionTimingFunction: 'ease-in-out'
            }}>
            {getValues(name) ? getValues(name) : placeholderFn()}
          </div>
        </div>
      </div>
      {errors && (
        <p className="text-danger m-0 fs-6">
          {propertyName
            ? errors?.[fieldName]?.[indexNumber]?.[propertyName]?.message
            : indexNumber
              ? errors?.[fieldName]?.[indexNumber]?.message
              : errors?.[fieldName]?.message}
        </p>
      )}
    </div>
  );
};
