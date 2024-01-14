import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import JoditEditor from 'jodit-react';
import React, { Fragment, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import ImageDropzone from '../../components/Common/ImageDropzone';
import TableSearchBar from '../../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import useFlightCreate from '../../hooks/useFlightCreate';
import useFlightUpdate from '../../hooks/useFlightUpdate';
import BlogsTable from '../../components/Features/Blogs/BlogsTable';

const Blogs = () => {
  const [blogId, setBlogId] = useState('');
  const inputFormRef = useRef(null);
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const editor = useRef(null);

  const { ImageConfiguration = {} } = useConfigurationContext();

  const B2CServiceBannerImageUrlWidth =
    ImageConfiguration?.B2CServiceBannerImageUrlWidth;
  const B2CServiceBannerImageUrlHeight =
    ImageConfiguration?.B2CServiceBannerImageUrlHeight;
  const B2CServiceFeaturedImageUrlWidth =
    ImageConfiguration?.B2CServiceFeaturedImageUrlWidth;
  const B2CServiceFeaturedImageUrlHeight =
    ImageConfiguration?.B2CServiceFeaturedImageUrlHeight;

  // getting All data
  const {
    isLoading: blogsLoading,
    refetch,
    data: blogsData = {}
  } = useQuery(
    [
      `/api/BlogPost/GetAll?HeaderName=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting Single Data
  const { refetch: singleDataRefetch } = useQuery(
    [`/api/BlogPost/Get/${blogId}`],

    {
      enabled: !!blogId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        b2cServiceHandler(data);
      },
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      }
    }
  );

  const schema = yup
    .object({
      headerName: yup
        .string()
        .trim()
        .required('Title is required')
        .max(200, 'Title should be less than 200 characters'),
      contentBody: yup.string().required('Blog details is required'),
      webBannerImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 3MB', (value) => {
              return value?.size <= 3000000;
            })
            .required('This is required field');
        } else {
          return yup.string().required('This is required field');
        }
      }),
      mobileBannerImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 3MB', (value) => {
              return value?.size <= 3000000;
            })
            .required('This is required field');
        } else {
          return yup.string().required('This is required field');
        }
      })
    })
    .required();

  // ADD mutation
  const { mutate: blogAddMutate, isLoading: blogAddMutateLoading } =
    useFlightCreate({
      endpoint: '/api/BlogPost/Add',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // PUT mutation
  const { mutate: blogUpdateMutate, isLoading: blogUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/BlogPost/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
        setBlogId('');
      }
    });

  // submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(schema)
  });

  // on submit
  const onSubmit = (data) => {
    setValue(
      'webBannerImage',
      typeof data.webBannerImage === 'object' ? data.webBannerImage : null
    );
    setValue(
      'mobileBannerImage',
      typeof data.mobileBannerImage === 'object' ? data.mobileBannerImage : null
    );

    const mutateFunction = blogId ? blogUpdateMutate : blogAddMutate;
    mutateFunction(data);
  };

  // update handler
  const b2cServiceHandler = (data) => {
    setBlogId(data?.id);
    clearErrors();
    setValue('id', data.id);
    setValue('headerName', data.headerName);
    setValue('contentBody', `${data.contentBody}`);
    setValue('webBannerImage', `${data.webBannerPath}`);
    setValue('mobileBannerImage', data.mobileBannerPath);
    setFocus('headerName');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Blogs"
        motherMenu="Features"
        pageContent="Features"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {blogId ? 'Update' : 'Create'} Blog
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      {/* Name  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-headerName">
                          Blog Title
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-headerName"
                            name="val-headerName"
                            placeholder="Enter title here"
                            autoComplete="on"
                            {...register('headerName')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.headerName?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/*  Web Banner Image */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Web Banner Image
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-7">
                          <ImageDropzone
                            control={control}
                            lengthInfo={`(Recommended size: Width: ${B2CServiceFeaturedImageUrlWidth}px X Height: ${B2CServiceFeaturedImageUrlHeight}px)`}
                            registerName={'webBannerImage'}
                            aspectRatioInfo={6 / 2}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* Mobile Banner image */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Mobile Banner Image
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-7">
                          <ImageDropzone
                            control={control}
                            lengthInfo={`(Recommended size: Width: ${B2CServiceBannerImageUrlWidth}px X Height: ${B2CServiceBannerImageUrlHeight}px)`}
                            registerName={'mobileBannerImage'}
                            aspectRatioInfo={6 / 2}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-12">
                      {/* ContentBody input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-2 col-form-label"
                          htmlFor="val-description">
                          Content Body
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-9">
                          <Controller
                            name="contentBody"
                            control={control}
                            defaultValue=""
                            render={({ field: { onChange, value } }) => (
                              <JoditEditor
                                ref={editor}
                                config={{
                                  minHeight: 350,
                                  uploader: {
                                    insertImageAsBase64URI: true
                                  }
                                }}
                                value={value}
                                onBlur={(newContent) => onChange(newContent)}
                              />
                            )}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.contentBody?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* action button  */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!blogId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={blogAddMutateLoading}>
                              {blogAddMutateLoading ? `Saving...` : 'Save'}
                            </button>
                          ) : (
                            <button type="submit" className="btn btn-primary">
                              {blogUpdateLoading ? 'Updating...' : 'Update'}
                            </button>
                          )}
                          {blogId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleDataRefetch();
                              }}
                              className="btn btn-info">
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setBlogId('');
                            }}
                            className="btn btn-danger">
                            {blogId ? 'Cancel' : 'Reset'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Blog List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <BlogsTable
                data={blogsData?.data}
                dataLoading={blogsLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                setId={setBlogId}
                refetch={refetch}
                blogId={blogId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Blogs;


