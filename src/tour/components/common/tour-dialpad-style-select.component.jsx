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
  onOptionSelect = () => {}, // prop function, contains the selected item in the parameter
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
        className="rounded-1 overflow-hidden"
        style={{
          width: '12.5rem',
          backgroundColor: '#F1F5F9',
          border: '1px solid #D8B4FE'
        }}>
        <div
          className="overflow-hidden"
          style={{
            display: 'grid',
            gridTemplateColumns: 'auto auto',
            gap: '0.5rem',
            padding: expandPanel ? '0.5rem' : '0',
            opacity: expandPanel ? '1' : '0',
            height: expandPanel ? '13.4rem' : '0rem',
            transitionProperty: 'opacity, height, padding',
            transitionDuration: '0.2s, 0.4s, 0.4s',
            transitionTimingFunction: 'ease-in-out'
          }}>
          {items?.map((item, index) => (
            <div
              key={index}
              role="button"
              className="g-col-6 text-center rounded-1"
              onClick={() => {
                setExpandPanel(false);
                setValue(name, item?.value);
                // setActiveValue(item?.value);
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
          onClick={() => {
            setExpandPanel(true);
          }}
          style={{
            opacity: expandPanel ? '0' : '1',
            height: expandPanel ? '0rem' : '2rem',
            transitionProperty: 'opacity, height',
            transitionDuration: '0.2s, 0.4s',
            transitionTimingFunction: 'ease-in-out'
          }}>
          {getValues(name)
            ? getValues(name)
            : `Child ${
                indexNumber + 1 > 0 && indexNumber + 1 < 10
                  ? `0${indexNumber + 1}`
                  : indexNumber + 1
              }`}
        </div>
      </div>
      {errors && (
        <p className="text-danger m-0">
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
