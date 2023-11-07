import { yupResolver } from '@hookform/resolvers/yup';
import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import useUrlPagination from '../../../hooks/useUrlPagination';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import PackageTagTables from './PackageTagTables';
import {
  useTourPost,
  useTourPut,
  useTourQuery
} from '../../tour-api/tourQueryClient';
import { useLocation, useNavigate } from 'react-router-dom';

export const PackageTag = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [packageTagId, setPackageTagId] = useState('');
  const [showTagList, setShowTagList] = useState(true);
  const [singlePackageTag, setSinglePackageTag] = useState({});
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  //getting all package tag data
  const {
    isLoading: allPackageTagLoading,
    data: allPackageTag,
    refetch
  } = useTourQuery(
    ['packageTags', page, size],
    `/packageTags?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    {
      onSuccess: (data) => {
        rollbackPageByRecords(data?.totalElements);
      }
    }
  );

  // package tag create mutation
  const { mutate: packageTagCreateMutate, isLoading: packageTagCreateLoading } =
    useTourPost('/packageTags', {
      onSuccess: (response) => {
        refetch();
        setPackageTagId(response?.data?.id);
        setSinglePackageTag(response?.data);
        setFormValues(response?.data);
      }
    });

  // package tag update mutation
  const { mutate: packageTagUpdateMutate, isLoading: packageTagUpdateLoading } =
    useTourPut('/packageTags/updatePackageTag', {
      onSuccess: (response) => {
        refetch();
        setPackageTagId(response?.data?.id);
        setSinglePackageTag(response?.data);
        setFormValues(response?.data);
      }
    });

  const { data: tagIdentifierList } = useTourQuery(
    ['tag_identifier'],
    `/tourIdentifiers`
  );

  const packageTagSchema = yup
    .object({
      tagName: yup
        .string()
        .trim()
        .required('Package tag name is required')
        .max(20, "Tag name shouldn't be larger than 20 characters"),
      tagDescription: yup
        .string()
        .trim()
        .nullable()
        .max(255, 'Description should be less than 255 characters'),
      colorCode: yup.string().trim().required('Color code is required'),
      textColorCode: yup
        .string()
        .trim()
        .required('Text color code is required'),
      tagIdentifierId: yup.mixed().nullable()
    })
    .required();

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(packageTagSchema),
    defaultValues: {
      isActive: true,
      isNextTripTag: false,
      isApplicableForHajjUmrah: false,
      textColorCode: '#FFFFFF'
    }
  });

  const activeStatus = watch('isActive');
  const nextTripStatus = watch('isNextTripTag');
  const hajjUmrahStatus = watch('isApplicableForHajjUmrah');

  const onSubmit = (data) => {
    if (packageTagId) {
      packageTagUpdateMutate({
        id: packageTagId,
        ...data
      });
    } else {
      packageTagCreateMutate(data);
    }
  };

  // package tag update handler
  const packageTagUpdateHandler = (data) => {
    setShowTagList(false);
    clearErrors();
    setPackageTagId(data?.id);
    setSinglePackageTag(data);
    setFormValues(data);
  };

  const setFormValues = (data) => {
    setValue('tagName', data?.tagName);
    setValue('tagDescription', data?.tagDescription);
    setValue('tagIdentifierId', data?.tagIdentifierId);
    setValue('colorCode', data?.colorCode);
    setValue('textColorCode', data?.textColorCode);
    setValue('isNextTripTag', data?.isNextTripTag);
    setValue('isApplicableForHajjUmrah', data?.isApplicableForHajjUmrah);
    setValue('isActive', data?.isActive);
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  useLayoutEffect(() => {
    if (state) {
      console.log('🚀 state:', state);
      packageTagUpdateHandler(state);
    }
  }, [state]);

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu={
          showTagList
            ? `Package Tag List`
            : `Package Tag List / Package Tag Setup`
        }
        motherMenu="Policy"
        pageContent={
          showTagList
            ? `Package Tag List`
            : `Package Tag List / Package Tag Setup`
        }
      />
      {/* <div className="d-flex justify-content-end mb-2">
        <button
          type="button"
          style={
            showTagList
              ? {
                  backgroundColor: '#362465',
                  marginRight: '5px',
                  color: '#ffffff'
                }
              : {
                  backgroundColor: '#EAE0FF',
                  marginRight: '5px',
                  color: '#362465',
                  borderWidth: '2px',
                  borderColor: '#362465'
                }
          }
          className="btn mb-3"
          onClick={() => {
            setShowTagList(!showTagList);
            setPackageTagId('');
            reset();
            refetch();
            setPage(1);
            setSize(10);
          }}>
          {showTagList ? 'Create' : 'Back to List View'}
        </button>
      </div> */}

      <div className="d-flex justify-content-end mt-2 mb-3">
        <button
          type="button"
          style={{
            backgroundColor: '#362465',
            color: '#ffffff',
            marginRight: '5px'
          }}
          className="btn mb-3"
          onClick={() => {
            navigate('/package-tag/list');
            refetch();
          }}>
          {'Back To List '}
        </button>
      </div>

      <div className="row">
        {/* {showTagList ? (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h1 className="fw-bold fs-24" style={{color: '#362465'}}>Package Tag List</h1>
              </div>

              <div className="card-body">
                <PackageTagTables
                  allPackageTag={allPackageTag}
                  allPackageTagLoading={allPackageTagLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  packageTagUpdateHandler={packageTagUpdateHandler}
                  refetch={refetch}
                  reset={reset}
                  packageTagId={packageTagId}
                />
              </div>
            </div>
          </div>
        ) : ( */}
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h1 className="fw-bold fs-24" style={{ color: '#362465' }}>
                Package Tag Setup
              </h1>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  action="#"
                  method="post"
                  onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-12">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-tagName">
                          Tag Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-tagName"
                            placeholder="Enter Tag Name"
                            {...register('tagName')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.tagName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-tagDescription">
                          Description
                        </label>
                        <div className="col-lg-6">
                          <textarea
                            className="form-txtarea form-control"
                            id="val-tagDescription"
                            rows="4"
                            placeholder="Message"
                            {...register('tagDescription')}></textarea>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.tagDescription?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="tagIdentifierId">
                          Tag Identifier
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            defaultValue=""
                            {...register('tagIdentifierId')}>
                            <option value="">--Select--</option>
                            {tagIdentifierList?.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.tagIdentifierId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-xl-12">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-colorCode">
                          Color Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-1">
                          <input
                            type="color"
                            className="form-control"
                            id="val-colorCode"
                            {...register('colorCode')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.colorCode?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-textColorCode">
                          Text Color Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-1">
                          <input
                            type="color"
                            className="form-control"
                            id="val-textColorCode"
                            {...register('textColorCode')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.textColorCode?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-isNextTripTag">
                          Next trip tag
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="val-isNextTripTag"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              {...register('isNextTripTag')}
                            />
                            <label
                              htmlFor="val-isNextTripTag"
                              className="form-check-label">
                              {nextTripStatus === true ? `Yes` : `No`}
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isNextTripTag?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-hajjUmrah">
                          Is Hajj/Umrah
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="val-hajjUmrah"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              {...register('isApplicableForHajjUmrah')}
                            />
                            <label
                              htmlFor="val-hajjUmrah"
                              className="form-check-label">
                              {hajjUmrahStatus === true ? `Yes` : `No`}
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isApplicableForHajjUmrah?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-isActive">
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="val-isActive"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              {...register('isActive')}
                            />
                            <label
                              htmlFor="val-isActive"
                              className="form-check-label">
                              {activeStatus === true ? `Active` : `Inactive`}
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isActive?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="form-group mb-3 row gap-4 mt-2">
                      <div className="col-lg-8 ms-auto d-flex gap-2">
                        {!packageTagId ? (
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={packageTagCreateLoading}>
                            {packageTagCreateLoading ? `Saving...` : 'Save Tag'}
                          </button>
                        ) : (
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={packageTagUpdateLoading}>
                            {packageTagUpdateLoading ? 'Updating...' : 'Update'}
                          </button>
                        )}
                        {packageTagId && (
                          <button
                            type="button"
                            onClick={() => {
                              setFormValues(singlePackageTag);
                              clearErrors();
                            }}
                            className="btn btn-info">
                            Reset
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            packageTagId ? setShowTagList(true) : reset();
                          }}
                          className="btn btn-danger">
                          {packageTagId ? 'Cancel' : 'Reset'}
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        {/* )} */}
      </div>
    </Fragment>
  );
};
