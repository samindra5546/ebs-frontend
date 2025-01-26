import React from 'react';
import { SinglePointOfInterest } from './singlePointOfInterest';

function PointsOfInterest({ setAddPoi, control, remove, append, fields }) {
  return (
    <>
      {fields?.map((item, index, arr) => {
        return (
          <SinglePointOfInterest
            disableDelete={arr?.length <= 1}
            key={item?.id}
            index={index}
            control={control}
            remove={remove}
            pointsOfInterests={item}
            setAddPoi={setAddPoi}
          />
        );
      })}

      <div className="d-flex justify-content-end">
        <button
          type="button"
          style={{
            backgroundColor: '#362465',
            color: 'white',
            marginRight: '2rem'
          }}
          className="btn mb-3"
          onClick={() => {
            append({
              poiName: '',
              description: '',
              isActive: true,
              pointsOfInterestContents: [
                {
                  file: null,
                  position: ''
                  // videoLink: ''
                }
              ]
            });
          }}>
          + Add Points of Interest
        </button>
      </div>
    </>
  );
}

export default PointsOfInterest;
