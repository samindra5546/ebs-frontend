import React from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import {
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';

const RatingFormBody = ({ propertyId }) => {
  const PropertyRatingSchema = yup.object({
    overallRating: yup
      .number()
      .required('Overall rating is required')
      .transform((val, orig) => (orig == '' ? undefined : val))
      .typeError('Invalid data. Enter only number'),
    ratingOutOf: yup
      .number()
      .notRequired()
      .transform((val, orig) => (orig == '' ? undefined : val))
      .typeError('Invalid data. Enter only number'),
    ratingAreaId: yup.string().required('Major rating area is required')
  });

  const { control, handleSubmit, reset, clearErrors } = useForm({
    mode: 'all',
    resolver: yupResolver(PropertyRatingSchema)
  });

  // data for major rating area dropdown
  const { data: majorRatingAreaDropdown } = useGetQuery(
    ['major-rating-area-dropdown'],
    `/ratingArea/dropdown`,
    {
      select: (data) =>
        data?.map((majorRatingAreaDropdown) => ({
          id: majorRatingAreaDropdown.id,
          name: majorRatingAreaDropdown?.name
        }))
    }
  );

  //   POST Add Property Rating
  const { mutate: addRatingMutate } = usePostMutation(`/propertyWiseRating`, {
    onSuccess: () => {
      reset(), clearErrors();
    }
  });

  const handleFormSubmit = async (data) => {
    const newObj = {
      ...data,
      ratingOutOf: data?.ratingOutOf,
      ratingAreaId: parseInt(data?.ratingAreaId),
      propertyId: propertyId
    };
    addRatingMutate(newObj);
  };

  const handleInputOnChange = (e, handleChange) => {
    if (!Number.isNaN(parseInt(e.target.value)) || e.target.value === '') {
      handleChange(e);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Property Wise Rating</h4>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-lg-8 mb-3">
              <CustomInput
                isRequired
                name="overallRating"
                label="Overall Rating"
                placeholder="Enter Overall Rating"
                onChange={handleInputOnChange}
                control={control}
              />
            </div>
          </div>
          <div className="row">
            <div className="col-lg-8 mb-3">
              <CustomInput
                name="ratingOutOf"
                label="Rating Out Of"
                placeholder="Enter Rating Out Of"
                onChange={handleInputOnChange}
                control={control}
              />
            </div>
          </div>
          <div className="row">
            <div className="col-lg-8 mb-3">
              <CustomSelect
                options={majorRatingAreaDropdown}
                name="ratingAreaId"
                label="Major Rating Area"
                placeholder="Select major rating area"
                isRequired
                control={control}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-12 mt-2">
        <div className="form-group mb-3 row gap-2">
          <div className="d-flex justify-content-end gap-2">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!propertyId}
              style={{
                backgroundColor: '#362465',
                padding: '0 25px',
                fontSize: '14px'
              }}>
              Save
            </button>
            <button
              type="button"
              className="btn btn-danger"
              style={{
                padding: '0 25px',
                fontSize: '14px'
              }}
              onClick={() => reset()}>
              Reset
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default RatingFormBody;
