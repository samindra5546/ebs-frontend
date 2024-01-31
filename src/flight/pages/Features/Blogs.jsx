import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import ImageDropzone from '../../components/Common/ImageDropzone';
import TableSearchBar from '../../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import useFlightCreate from '../../hooks/useFlightCreate';
import useFlightUpdate from '../../hooks/useFlightUpdate';
import BlogsTable from '../../components/Features/Blogs/BlogsTable';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';
import RichTextEditorController from '../../../common/components/FormComponents/RichTextEditorController';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import { useConfigurationContext } from '../../context/ConfigurationProvider';

const Blogs = () => {
  const [blogId, setBlogId] = useState('');
  const inputFormRef = useRef(null);
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const { ImageConfiguration = {} } = useConfigurationContext();

  const mobileBannerImageWidth = ImageConfiguration?.mobileBannerImageWidth;
  const mobileBannerImageHeight = ImageConfiguration?.mobileBannerImageHeight;

  const webBannerImageHeight = ImageConfiguration?.webBannerImageHeight;
  const webBannerImageWidth = ImageConfiguration?.webBannerImageWidth;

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
  const { handleSubmit, setValue, setFocus, reset, clearErrors, control } =
    useForm({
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
    setValue('contentBody', data.contentBody);
    setValue('webBannerImage', data.webBannerPath);
    setValue('mobileBannerImage', data.mobileBannerPath);
    setFocus('headerName');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const formInputs = [
    {
      name: 'webBannerImage',
      label: 'Web Banner Image',
      required: true,
      controller: ImageDropzone,
      inputProps: {
        lengthInfo: `(Recommended size: Width: 650px X Height: 200px)`,
        aspectRatioInfo: 6 / 2,
        registerName: 'webBannerImage'
      }
    },

    {
      name: 'mobileBannerImage',
      label: 'Mobile Banner Image',
      required: true,
      controller: ImageDropzone,
      inputProps: {
        lengthInfo: `(Recommended size: Width: 100px X Height: 30px)`,
        aspectRatioInfo: 6 / 2,
        registerName: 'mobileBannerImage'
      }
    },
    {
      name: 'headerName',
      label: 'Blog Title',
      required: true
    }
  ];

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
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />

                  <div className="row form-group">
                    <div className="col-xl-12">
                      {/* contentBody */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-xl-2 col-form-label"
                          htmlFor="contentBody">
                          Content Body
                        </label>
                        <div className="col-xl-9 ">
                          <RichTextEditorController
                            control={control}
                            name="contentBody"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <SimpleFormActions
                    onFormReset={() => {
                      reset();
                      setBlogId('');
                    }}
                    onUpdateReset={() => singleDataRefetch()}
                    isUpdating={blogId}
                    isLoading={blogAddMutateLoading || blogUpdateLoading}
                  />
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
