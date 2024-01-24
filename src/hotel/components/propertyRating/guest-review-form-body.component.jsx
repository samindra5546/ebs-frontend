import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { Fragment } from 'react';
import CustomDatePicker from '../../../tour/components/hook-form-components/CustomDatePicker';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import {
  CustomImageUpload,
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import FormLabel from '../../../shared/components/FormLabel';

const GuestReviewFormBody = ({ propertyId }) => {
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

  const { control, handleSubmit, reset, clearErrors } = useForm({
    mode: 'all',
    resolver: yupResolver(PropertyReviewSchema),
    defaultValues: {
      rating: '',
      ratingOutOf: '',
      aggregatorId: '',
      reviewImages: []
    }
  });

  // data for major rating area dropdown
  const { data: aggregatorDropdown } = useGetQuery(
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
  const { mutate: addGuestReviewMutate } = usePostMutation(
    `/propertyWiseReview`,
    {
      onSuccess: () => {
        reset(), clearErrors();
      }
    }
  );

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
      data?.reviewImages.map((reviewImage) => {
        if (reviewImage instanceof File) {
          formData.append('images', reviewImage);
        }
      });
    }
    addGuestReviewMutate(formData);
  };

  const handleInputOnChange = (e, handleChange) => {
    if (!Number.isNaN(parseInt(e.target.value)) || e.target.value === '') {
      handleChange(e);
    }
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
                  <div className="col-lg-6 mb-3">
                    <CustomInput
                      isRequired
                      name="rating"
                      label="Rating"
                      placeholder="Enter rating"
                      onChange={handleInputOnChange}
                      control={control}
                    />
                  </div>
                  <div className="col-lg-6 mb-3">
                    <CustomInput
                      name="ratingOutOf"
                      label="Rating out of"
                      placeholder="Enter rating out of"
                      onChange={handleInputOnChange}
                      control={control}
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-lg-6 mb-3">
                    <CustomSelect
                      options={aggregatorDropdown}
                      name="aggregatorId"
                      label="Aggregator"
                      placeholder="Select aggregator"
                      isRequired
                      control={control}
                    />
                  </div>
                  <div className="col-lg-6 mb-3">
                    <CustomInput
                      name="reviewerName"
                      label="Reviewer Name"
                      placeholder="Enter reviewer name"
                      control={control}
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-lg-6 mb-3">
                    <div className="form-group row">
                      <div className="col-lg-4">
                        <FormLabel title="Review Date" required />
                      </div>
                      <div className="col-lg-8">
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

                <div className="row">
                  <div className="col-lg-12 mb-3">
                    <div className="form-group row">
                      <div className="col-lg-2">
                        <FormLabel title="Comments" />
                      </div>
                      <div className="col-lg-6">
                        <CustomInput
                          isMultiline
                          control={control}
                          placeholder="Write comments here..."
                          name="comments"
                          label="Comments"
                          hideLabel
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* upload images */}
                <div className="row">
                  <div className="col-lg-12">
                    <div className="form-group row">
                      <div className="col-lg-2">
                        <FormLabel title="Upload Images" />
                      </div>
                      <div className="col-lg-6">
                        <CustomImageUpload
                          control={control}
                          name={`reviewImages`}
                          hideLabel
                          aspectRatioInfo={'350/150'}
                          isMultiUpload
                          btnText="Browse Images"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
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

export default GuestReviewFormBody;
