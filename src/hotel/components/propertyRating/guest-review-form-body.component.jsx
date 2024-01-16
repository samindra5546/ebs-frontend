import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useFieldArray, useForm } from 'react-hook-form';
import { AppInput } from '../../../tour/components/common/AppInput';
import { AppSelectControlled } from '../../../tour/components/common/app-select-controlled.component';
import { useHotelPost, useHotelQuery } from '../../api/hotelQueryClient';
import { Fragment } from 'react';
import CustomDatePicker from '../../../tour/components/hook-form-components/CustomDatePicker';
import { PropertyRatingImageTable } from './PropertyRatingImageTable';

export const GuestReviewFormBody = ({ propertyId }) => {
  const PropertyReviewSchema = yup.object({
    rating: yup
      .number()
      .transform((val, orig) => (orig == '' ? undefined : val))
      .typeError('Invalid data')
      .required('Rating is required'),
    ratingOutOf: yup
      .number()
      .notRequired()
      .transform((val, orig) => (orig == '' ? undefined : val))
      .typeError('Invalid data'),
    aggregatorId: yup.string().required('Aggregator is required')
  });

  const {
    control,
    handleSubmit,
    reset,
    clearErrors,
    register,
    resetField,
    setValue,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(PropertyReviewSchema)
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: `reviewImages`
  });

  // data for major rating area dropdown
  const { data: aggregatorDropdown } = useHotelQuery(
    ['hotel-aggregator-dropdown'],
    `/hotelAggregator/dropdown`,
    {
      select: (data) =>
        data?.map((majorRatingAreaDropdown) => ({
          id: majorRatingAreaDropdown.id,
          name: majorRatingAreaDropdown?.name
        }))
    }
  );

  //   Add Property Rating
  const { mutate: addGuestReviewMutate } = useHotelPost(`/propertyWiseReview`, {
    onSuccess: () => {
      reset(), clearErrors(), remove();
    }
  });

  const formSubmit = (data) => {
    const formData = new FormData();
    formData.append('rating', data?.rating);
    formData.append('reviewDate', data?.reviewDate);
    formData.append('reviewerName', data?.reviewerName);
    formData.append('comments', data?.comments);
    formData.append('propertyId', propertyId);
    formData.append('aggregatorId', data?.aggregatorId);
    data.ratingOutOf !== undefined &&
      formData.append('ratingOutOf', data?.ratingOutOf);

    if (data?.reviewImages !== undefined) {
      const reviewImagesFile = data?.reviewImages.map(
        (contentItem) => contentItem?.images
      );
      reviewImagesFile.map((reviewImage) => {
        if (reviewImage instanceof File) {
          formData.append('images', reviewImage);
        }
      });
    }

    addGuestReviewMutate(formData);
  };

  return (
    <>
      <form onSubmit={handleSubmit(formSubmit)}>
        <Fragment>
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Guest Review</h4>
            </div>

            <div className="card-body">
              <div className="form-validation">
                <div className="row">
                  <div className="col-lg-12">
                    <div className="row">
                      <div className="col-lg-6">
                        <AppInput
                          isRequired
                          name="rating"
                          label="Rating"
                          placeholder="Enter rating"
                          onChange={(e) => {
                            if (!Number.isNaN(parseInt(e.target.value))) {
                              clearErrors(['rating']);
                            } else {
                              resetField('rating');
                            }
                          }}
                          register={register}
                          errors={errors}
                        />
                      </div>
                      <div className="col-lg-6">
                        <AppInput
                          name="ratingOutOf"
                          label="Rating out of"
                          placeholder="Enter rating out of"
                          onChange={(e) => {
                            if (!Number.isNaN(parseInt(e.target.value))) {
                              clearErrors(['ratingOutOf']);
                            } else {
                              resetField('ratingOutOf');
                            }
                          }}
                          register={register}
                          errors={errors}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-lg-12">
                    <div className="row">
                      <div className="col-lg-6">
                        <AppSelectControlled
                          items={aggregatorDropdown}
                          name="aggregatorId"
                          label="Aggregator"
                          placeholder="Select aggregator"
                          isRequired
                          control={control}
                        />
                      </div>
                      <div className="col-lg-6">
                        <AppInput
                          name="reviewerName"
                          label="Reviewer Name"
                          placeholder="Enter reviewer name"
                          register={register}
                          errors={errors}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-lg-12">
                    <div className="row">
                      <div className="col-lg-6">
                        <div className="form-group mb-3 row">
                          <label className="col-lg-4 col-form-label">
                            Review Date
                          </label>
                          <div className="col-lg-6">
                            <CustomDatePicker
                              isRequired
                              name="reviewDate"
                              label="Review Date"
                              hideLabel
                              control={control}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-lg-12">
                    <div className="row">
                      <label className="col-lg-2 col-form-label">
                        Comments
                      </label>
                      <div className="col-lg-6">
                        <textarea
                          rows={4}
                          type="text"
                          className="form-txtarea form-control"
                          placeholder="Write comments here..."
                          {...register('comments')}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors?.comments?.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Fragment>

        {/* Upload image */}
        <Fragment>
          <div className="card">
            <Fragment>
              <div className="card-header">
                <h4 className="card-title">Upload Image</h4>
              </div>
              <div className="py-2 px-4">
                <PropertyRatingImageTable
                  setValue={setValue}
                  control={control}
                  fields={fields}
                  append={append}
                  remove={remove}
                />
              </div>
            </Fragment>
          </div>
        </Fragment>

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
              onClick={() => {
                reset();
              }}>
              Reset
            </button>
          </div>
        </div>
      </form>
    </>
  );
};
