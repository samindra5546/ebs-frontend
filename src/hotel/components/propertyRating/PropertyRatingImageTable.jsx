import React from 'react';
import { useFieldArray } from 'react-hook-form';
import { PropertyRatingImageTableRows } from './PropertyRatingImageTableRows';

export const PropertyRatingImageTable = ({ control, setValue }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `reviewImages`
  });

  return (
    <div className="mt-3">
      <div className="row gx-5">
        {fields?.map((item, index) => {
          return (
            <PropertyRatingImageTableRows
              key={item?.id}
              index={index}
              control={control}
              remove={remove}
              setValue={setValue}
              image={null}
            />
          );
        })}
      </div>

      <div className="d-flex justify-content-end ">
        <button
          type="button"
          style={{ background: '#EAE0FF' }}
          className="btn"
          onClick={() => {
            append();
          }}>
          {fields?.length > 0 ? '+ Add More' : `+ Add Image`}
        </button>
      </div>
    </div>
  );
};
