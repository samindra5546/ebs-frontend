import React from 'react';
import PropertyRatingImageDropzone from './PropertyRatingImageDropzone';
export const PropertyRatingImageTableRows = ({
  index,
  control,
  remove,
  setValue
}) => {
  return (
    <div key={index} className="mb-2 mt-2 col-lg-6">
      <div className="row border border-3 rounded">
        <div className="form-group mb-3 col-lg-12">
          <label
            className="col-lg-12 col-form-label py-2"
            htmlFor={`locationContents.${index}.file`}>
            {` Select Image  #${index + 1}`}
          </label>
          <div className="col-lg-12">
            <PropertyRatingImageDropzone
              index={index}
              control={control}
              aspectRatioInfo={'350/150'}
              registerName={`reviewImages.${index}.images`}
              setValue={setValue}
              acceptType={{
                'image/jpeg': [],
                'image/png': [],
                'image/webp': [],
                'image/svg': ['.svg']
              }}
            />
            <div className="mt-2">
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  remove(index);
                }}>
                <i className="fa fa-trash px-2"></i>
                {`Image`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
