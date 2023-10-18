import React, { useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import tourBackEnd from '../../tour-api/tourAxiosInstance';
import mutationToaster from '../../../utils/mutationToaster';
import TourImageDropzone from '../dynamic-image-table/TourImageDropzone';
import useUrlPagination from '../../../hooks/useUrlPagination';
import PackageCategoryTable from './PackageCategoryTable';
import { useTourPost, useTourPut, useTourQuery } from '../../tour-api/tourQueryClient';

export const PackageCategorySetup = () => {
  const inputFormRef = useRef(null);
  const [packageCategoryId, setPackageCategoryId] = useState('');
  const [bannerSingleData, setBannerSingleData] = useState({});
  const [showCategoryList, setShowCategoryList] = useState(true);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } = useUrlPagination();

  //getting all package categories
  const {
    data: allPackageCategory = {},
    isLoading: packageCategoryLoading,
    refetch,
  } = useTourQuery(
    ['package_category_list', searchParam, page, size],
    `/packageCategories/getAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    {
      onSuccess: (data) => {
        rollbackPageByRecords(data?.totalElements);
      },
    },
  );

  //POST Add Package Category
  const { mutate: addPackageCategoryMutate, isLoading: addPackageCategoryLoading } = useTourPost(`/packageCategories`, {
    onSuccess: () => {
      reset();
      refetch();
      setShowCategoryList(true);
    },
  });

  //update  Package Category
  const { isLoading: packageCategoryUpdateLoading, mutate: packageCategoryUpdateMutate } = useTourPut(
    '/packageCategories',
    {
      onSuccess: () => {
        setPackageCategoryId('');
        setShowCategoryList(true);
        reset();
        refetch();
      },
    },
  );

  //package category create schema
  const PackageCategorySchema = yup
    .object({
      categoryName: yup.string().required('Category Name is required'),
      image: yup
        .mixed()
        .test('fileDimension', 'Image should be width 100px and height 100px', (value) =>
          packageCategoryImageDimensionChecker(100, 100, value),
        )
        .required('Image is required'),
    })
    .required();

  const packageCategoryUpdateSchema = yup
      .object()
      .shape({
        categoryName: yup
            .string()
            .required('Category Name is required'),
        image: yup.lazy((value) => {
          if (typeof value === "object") {
            return yup
                .mixed()
                .test("fileSize", "Maximum file size 3MB", (value) => {
                  return value?.size <= 3000000;
                })
                .test(
                    "fileDimension",
                    "Image should be width 100px and height 100px",
                    async (value) => await packageCategoryImageDimensionChecker(100, 100, value),
                )
                .required("Image is required");
          } else {
            return yup.string().notRequired();
          }
        }),
      })
      .required();

  const packageCategoryImageDimensionChecker = async(w = 0, h = 0, image = '') => {
    if (image) {
      let img = new Image();
      img.src = URL.createObjectURL(image);
      await img.decode();
      return img.width <= w && img.height <= h;
    }
  };

  // hook form
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    setFocus,
    control,
    reset,
    formState: { errors },
  } = useForm({
    mode: 'all',
    resolver: yupResolver(packageCategoryId ? packageCategoryUpdateSchema: PackageCategorySchema),
    defaultValues: {
      image: undefined,
    },
  });

  const handleFormSubmit = async (data) => {
    const formData = new FormData();
    formData.append('categoryName', data.categoryName);
    formData.append('description', data?.description);
    formData.append('isActive', data.isActive);
    formData.append('isApplicableForHajjUmrah', data.isApplicableForHajjUmrah);

    if (data?.image instanceof File) {
      formData.append('file', data?.image);
    } else {
      try {
        const response = await fetch(data?.image);
        const blob = await response.blob();
        const urlObj = new URL(data?.image);
        const fileName = urlObj.pathname.split('/').pop();
        const existingFile = new File([blob], fileName, {
          type: 'image/webp',
        });
        formData.append('file', existingFile);
        setValue('file', existingFile);
      } catch (error) {
        console.error('Error fetching the image:', error);
      }
    }

    if (!packageCategoryId) {
      // package category add mutation
      addPackageCategoryMutate(formData);
    } else {
      formData.append('id', packageCategoryId);
      // package category update mutation
      packageCategoryUpdateMutate(formData);
    }
  };

  const setFormValues = (data) => {
    setValue('categoryName', data?.categoryName);
    setValue('description', data?.description);
    setValue('isApplicableForHajjUmrah', data?.isApplicableForHajjUmrah);
    setValue('isActive', data?.isActive);
    setValue('image', data?.iconPath);

    setFocus('categoryName');
  };

  const packageCategoryUpdateHandler = (data) => {
    setShowCategoryList(false);
    clearErrors();
    setPackageCategoryId(data?.id);
    setBannerSingleData(data);
    setFormValues(data);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop,
    });
  };

  return (
    <div>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu={showCategoryList ? `Package Category List` : `Create Package Category`}
        motherMenu="Configuration"
        pageContent={showCategoryList ? `Package Category List` : `Create Package Category`}
      />
      <div className="d-flex justify-content-end">
        <button
          type="button"
          style={{ backgroundColor: '#362465', color: '#ffffff', marginRight: '5px' }}
          className="btn mb-4"
          onClick={() => {
            setShowCategoryList(!showCategoryList);
            setPackageCategoryId('');
            reset();
          }}
        >
          {showCategoryList ? 'Add Package Category' : 'Show List'}
        </button>
      </div>
      <div className="row">
        {showCategoryList ? (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">Package Category List</h4>
              </div>
              <div className="card-body">
                <PackageCategoryTable
                  allPackageCategory={allPackageCategory}
                  allPackageCategoryLoading={packageCategoryLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  packageCategoryUpdateHandler={packageCategoryUpdateHandler}
                  refetch={refetch}
                  reset={reset}
                  packageCategoryId={packageCategoryId}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">{packageCategoryId ? 'Update' : 'Create'} Package Category</h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
                    <div className="row">
                      <div className="col-xl-6">
                        {/* Banner name  */}
                        <div className="form-group mb-3 row">
                          <label className="col-lg-4 col-form-label" htmlFor="val-category-name">
                            Category Name
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <div className="col-lg-6">
                            <input
                              type="text"
                              className="form-control"
                              id="val-category-name"
                              name="val-category-name"
                              placeholder="Type Category name"
                              {...register('categoryName')}
                            />
                            {errors && <p className="text-danger m-0">{errors.categoryName?.message}</p>}
                          </div>
                        </div>

                        <div className="form-group mb-3 row">
                          <label className="col-lg-4 col-form-label" htmlFor="val-category-description">
                            Category Description
                          </label>
                          <div className="col-lg-6">
                            <textarea
                              className="form-txtarea form-control"
                              id="val-category-description"
                              rows="4"
                              placeholder="Message"
                              {...register('description')}
                            ></textarea>
                            {errors && <p className="text-danger m-0">{errors.description?.message}</p>}
                          </div>
                        </div>

                        <div className="form-group mb-3 row align-items-center">
                          <label className="col-lg-4 col-form-label" htmlFor="val-isHajjUmrah">
                            Is Hajj/Umrah
                          </label>
                          <div className="col-lg-6">
                            <div className="form-check form-switch">
                              <input
                                id="val-isHajjUmrah"
                                role="switch"
                                className="form-check-input"
                                type="checkbox"
                                {...register('isApplicableForHajjUmrah')}
                              />
                              <label htmlFor="isHajjUmrah" className="form-check-label">
                                Yes
                              </label>
                            </div>
                            {errors && <p className="text-danger m-0">{errors.isApplicableForHajjUmrah?.message}</p>}
                          </div>
                        </div>

                        <div className="form-group mb-3 row align-items-center">
                          <label className="col-lg-4 col-form-label" htmlFor="val-isActive">
                            Status
                          </label>
                          <div className="col-lg-6">
                            <div className="form-check form-switch">
                              <input
                                id="isActive"
                                role="switch"
                                className="form-check-input"
                                type="checkbox"
                                defaultChecked={true}
                                {...register('isActive')}
                              />
                              <label htmlFor="isActive" className="form-check-label">
                                Active
                              </label>
                            </div>
                            {errors && <p className="text-danger m-0">{errors.isActive?.message}</p>}
                          </div>
                        </div>

                        <div className="form-group mb-3 row gap-2">
                          <div className="col-lg-8 ms-auto d-flex gap-1">
                            {!packageCategoryId ? (
                              <button type="submit" className="btn btn-primary" disabled={addPackageCategoryLoading}>
                                {addPackageCategoryLoading ? `Saving...` : 'Save'}
                              </button>
                            ) : (
                              <button type="submit" className="btn btn-primary" disabled={packageCategoryUpdateLoading}>
                                {packageCategoryUpdateLoading ? 'Updating...' : 'Update'}
                              </button>
                            )}
                            {packageCategoryId && (
                              <button
                                type="button"
                                onClick={() => {
                                  setFormValues({});
                                }}
                                className="btn btn-info"
                              >
                                Reset
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                reset();
                                setPackageCategoryId('');
                              }}
                              className="btn btn-danger"
                            >
                              {packageCategoryId ? 'Cancel' : 'Reset'}
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="col-xl-6">
                        {/* image */}
                        <div className="form-group mb-3 row">
                          <label className="col-lg-4 col-form-label">
                            Category Icon
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-8">
                            <TourImageDropzone
                              control={control}
                              lenghtInfo={`(Width: 100px X Height: 100px)`}
                              aspectRatioInfo={'100/100'}
                              // widthInfo={"350px"}
                              registerName={'image'}
                              registerpath={(v) => setValue(`image.path`, v?.path)}
                              acceptType={{
                                'image/svg': ['.svg'],
                              }}
                            />
                            <p className="text-primary font-weight-bolder">Use Only SVG Image</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
