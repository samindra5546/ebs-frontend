import React, { Fragment, useEffect, useRef, useState } from 'react';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import {
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import FormLabel from '../../../shared/components/FormLabel';
import CustomCheck from '../../../shared/hook-form-components/CustomCheck';
import { TagImageDropzone } from './TagImageDropzone';
import { imageDimensionChecker } from '../../../shared/utils/helperUtils';

const TagSetup = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [hotelTagId, setHotelTagId] = useState(null);
  const [imagePath, setImagePath] = useState('');
  const [editableRowData, setEditableRowData] = useState({});
  const inputFormRef = useRef(null);

  //get all tag identifier
  const { data: tagIdentifierList } = useGetQuery(
    ['tag_identifier'],
    `/tagIdentifiers`
  );

  //POST Add tag
  const { mutate: hotelTagCreateMutate, isLoading: hotelTagCreateLoading } =
    usePostMutation(`/tags`, {
      onSuccess: (response) => {
        setEditableRowData(response?.data?.data);
        setHotelTagId(response?.data?.data?.id);
        setFormValues(response?.data?.data);

        // refetch();
      }
    });
  //Put Update tag
  const { mutate: hotelTagUpdateMutate, isLoading: hotelTagUpdateLoading } =
    usePutMutation(`/tags/${hotelTagId}`, {
      onSuccess: (response) => {
        setHotelTagId(response?.data?.data?.id);
        setFormValues(response?.data?.data);
        setEditableRowData(response?.data?.data);
        // refetch();
      }
    });

  // tag category create schema
  const hotelTagSchema = yup
    .object({
      name: yup.string().trim().required('Tag name is required'),
      description: yup
        .string()
        .max(255, 'Description must be less than 255 characters'),
      image: yup
        .mixed()
        .test('fileSize', 'Maximum file size 6MB', (value) => {
          return value?.size <= 6000000;
        })
        .test(
          'fileDimension',
          'Image should be width 250px and height 250px',
          (value) => imageDimensionChecker(250, 250, value)
        )
        .required('Image is required')
    })
    .required();

  const hotelTagUpdateSchema = yup
    .object()
    .shape({
      name: yup.string().trim().required('Tag name is required'),
      description: yup
        .string()
        .max(255, 'Description must be less than 255 characters'),
      image: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 6MB', (value) => {
              return value?.size <= 6000000;
              //6000000
            })
            .test(
              'fileDimension',
              'Image should be width 250px and height 250px',
              async (value) => await imageDimensionChecker(250, 250, value)
            )
            .required('Image is required');
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(hotelTagId ? hotelTagUpdateSchema : hotelTagSchema),
    defaultValues: {
      isActive: true,
      name: '',
      colorCode: '#000000',
      textColorCode: '#dddddd'
    }
  });

  const onSubmit = async (data) => {
    const { image, ...rest } = data;
    const formData = new FormData();
    formData.append('request', JSON.stringify(rest));
    setImagePath(data?.image);

    if (data?.image instanceof File) {
      formData.append('icon', data?.image);
    } else {
      try {
        const response = await fetch(data?.image + '?' + new Date().getTime());
        const blob = await response.blob();
        const urlObj = new URL(data?.image);
        const fileName = urlObj.pathname.split('/').pop();
        const existingFile = new File([blob], fileName, {
          type: 'image/webp'
        });
        formData.append('icon', existingFile);
        setValue('image', data?.image);
      } catch (error) {
        console.error('Error fetching the image:', error);
      }
    }

    if (hotelTagId) {
      hotelTagUpdateMutate(formData);
    } else {
      hotelTagCreateMutate(formData);
    }
  };

  const setFormValues = (data) => {
    setValue('name', data?.name);
    setValue('description', data?.description);
    setValue('tagIdentifierId', data?.tagIdentifierId);
    setValue('colorCode', data?.colorCode);
    setValue('textColorCode', data?.textColorCode);
    setValue('isActive', data?.isActive);
    setValue('image', data?.iconPath);
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const tagUpdateHandler = (data) => {
    clearErrors();
    setHotelTagId(data?.id);
    // setSinglePackageCategory(data);
    setFormValues(data);
  };

  useEffect(() => {
    if (state) {
      tagUpdateHandler(state);
      setEditableRowData(state);
    }
  }, [state]);

  // const activeStatus = watch('isActive');

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu={'Tag Setup'}
        motherMenu="Hotel Tag"
        pageContent={'Tag Setup'}
      />

      <div className="d-flex justify-content-between align-items-center p-1">
        <h2>Tag Setup</h2>

        <CreateOrBackToList path={'/hotel-tag-list'} type="list" />
      </div>

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  action="#"
                  method="post"
                  onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-8 form-group mb-3">
                      <CustomInput
                        isRequired
                        name={'name'}
                        label="Tag Name"
                        control={control}
                        placeholder={'Enter Tag Name'}
                      />
                    </div>
                    <div className="col-xl-8 form-group mb-3">
                      <CustomInput
                        name={'description'}
                        label="Description"
                        control={control}
                        placeholder={'Message'}
                      />
                    </div>
                    <div className="col-xl-8 form-group mb-3">
                      <CustomSelect
                        name={'tagIdentifierId'}
                        label="Tag Identifier"
                        control={control}
                        options={tagIdentifierList?.map((item) => ({
                          label: item?.name,
                          value: item?.id
                        }))}
                      />
                    </div>

                    <div className="col-xl-8 mb-3">
                      <div className="row">
                        <div className="col-lg-4">
                          <FormLabel title="Color Code" required />
                        </div>
                        <div className="col-lg-2">
                          <CustomInput
                            hideLabel
                            isRequired
                            type="color"
                            name={'colorCode'}
                            label="Color Code"
                            control={control}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="col-xl-8 mb-3">
                      <div className="row">
                        <div className="col-lg-4">
                          <FormLabel title="Text Color Code" required />
                        </div>
                        <div className="col-lg-2">
                          <CustomInput
                            hideLabel
                            isRequired
                            type="color"
                            name={'textColorCode'}
                            label="Text Color Code"
                            control={control}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="col-xl-8 mb-3">
                      <div className="row">
                        <div className="col-lg-4">
                          <FormLabel title="Category Icon" required />
                        </div>
                        <div className="col-lg-8">
                          <TagImageDropzone
                            control={control}
                            lenghtInfo={`(Width: 250px X Height: 250px)`}
                            aspectRatioInfo={'100/100'}
                            // widthInfo={"350px"}
                            registerName={'image'}
                            registerpath={(v) =>
                              setValue(`image.path`, v?.path)
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div className="col-xl-8 mb-3">
                      <CustomCheck
                        type="switch"
                        label="Status"
                        name="isActive"
                        control={control}
                        isRequired
                        options={[
                          { label: 'Active', value: true },
                          { label: 'Inactive', value: false }
                        ]}
                        isSwitchSingleItem
                        inlineLabel
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="form-group mb-3 row gap-4 mt-2">
                      <div className="col-lg-8 ms-auto d-flex gap-2">
                        {!hotelTagId ? (
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={hotelTagCreateLoading}>
                            {hotelTagCreateLoading ? `Saving...` : 'Save Tag'}
                          </button>
                        ) : (
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={hotelTagUpdateLoading}>
                            {hotelTagUpdateLoading ? 'Updating...' : 'Update'}
                          </button>
                        )}
                        {hotelTagId && (
                          <button
                            type="button"
                            onClick={() => {
                              setFormValues(editableRowData);
                              clearErrors();
                            }}
                            className="btn btn-info">
                            Reset
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            hotelTagId ? navigate('/hotel-tag-list') : reset();
                          }}
                          className="btn btn-danger">
                          {hotelTagId ? 'Cancel' : 'Reset'}
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default TagSetup;
