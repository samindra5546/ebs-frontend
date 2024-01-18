import React, { Fragment, useRef, useState } from 'react';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { useForm } from 'react-hook-form';
// import { yupResolver } from '@hookform/resolvers/yup';
import { useLocation, useNavigate } from 'react-router-dom';
import { useGetQuery } from '../../../shared/api/Mutations';
import {
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import FormLabel from '../../../shared/components/FormLabel';
import CustomCheck from '../../../shared/hook-form-components/CustomCheck';
import { TagImageDropzone } from './TagImageDropzone';

const TagSetup = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [packageTagId, setPackageTagId] = useState('');
  const [imagePath, setImagePath] = useState('');
  const [showTagList, setShowTagList] = useState(true);
  const [singlePackageTag, setSinglePackageTag] = useState({});
  const inputFormRef = useRef(null);

  //get all tag identifier
  const { data: tagIdentifierList } = useGetQuery(
    ['tag_identifier'],
    `/tagIdentifiers`
  );

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    reset,
    control,
    getValues,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all'
    // resolver: yupResolver(packageTagSchema),
    // defaultValues: {
    //   isActive: true,
    //   isApplicableForHajjUmrah: false,
    //   colorCode: '#000000',
    //   textColorCode: '#dddddd'
    // }
  });

  const onSubmit = async (data) => {
    const { image, ...rest } = data;
    const formData = new FormData();
    formData.append('request', JSON.stringify(rest));
    setImagePath(data?.image);

    if (data?.image instanceof File) {
      formData.append('file', data?.image);
    } else {
      try {
        const response = await fetch(data?.image + '?' + new Date().getTime());
        const blob = await response.blob();
        const urlObj = new URL(data?.image);
        const fileName = urlObj.pathname.split('/').pop();
        const existingFile = new File([blob], fileName, {
          type: 'image/webp'
        });
        formData.append('file', existingFile);
        setValue('image', data?.image);
      } catch (error) {
        console.error('Error fetching the image:', error);
      }
    }
    console.log({ data });
    //  if (packageTagId) {
    //    packageTagUpdateMutate({
    //      id: packageTagId,
    //      ...data
    //    });
    //  } else {
    //    packageTagCreateMutate(data);
    //  }
  };

  const setFormValues = (data) => {
    setValue('tagName', data?.tagName);
    setValue('description', data?.tagDescription);
    setValue('tagIdentifierId', data?.tagIdentifierId);
    setValue('colorCode', data?.colorCode);
    setValue('textColorCode', data?.textColorCode);
    setValue('isActive', data?.isActive);
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  // const activeStatus = watch('isActive');

  console.log({ tagIdentifierList });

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

      <div className="d-flex justify-content-between align-items-center p-1">
        <h2>Package Tag Setup</h2>

        <CreateOrBackToList path={'/package-tag-list'} type="list" />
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
                        name={'tagName'}
                        label="Tag Name"
                        control={control}
                        placeholder={'Enter Tag Name'}
                      />
                    </div>
                    <div className="col-xl-8 form-group mb-3">
                      <CustomInput
                        // isRequired
                        name={'description'}
                        label="Description"
                        control={control}
                        placeholder={'Message'}
                      />
                    </div>
                    <div className="col-xl-8 form-group mb-3">
                      <CustomSelect
                        isRequired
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
                        {!packageTagId ? (
                          <button
                            type="submit"
                            className="btn btn-primary"
                            // disabled={packageTagCreateLoading}
                          >
                            Save
                            {/* {packageTagCreateLoading ? `Saving...` : 'Save Tag'} */}
                          </button>
                        ) : (
                          <button
                            type="submit"
                            className="btn btn-primary"
                            // disabled={packageTagUpdateLoading}
                          >
                            Update
                            {/* {packageTagUpdateLoading ? 'Updating...' : 'Update'} */}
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
                            packageTagId
                              ? navigate('/package-tag-list')
                              : reset();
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
      </div>
    </Fragment>
  );
};

export default TagSetup;
