import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { useConfigurationContext } from '../../../context/ConfigurationProvider';
import flightAPI from '../../../helpers/flightAPI';
import mutationToaster from '../../../helpers/mutationToaster';
import ImageDropzone from '../../Common/ImageDropzone';
import CustomLoader from '../../SharedLayouts/CustomLoader';
import PageTitle from '../../SharedLayouts/PageTitle';
import BannersTable from './BannersTable';
import SwitchInputController from '../../../../common/components/FormComponents/SwitchInputController';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';

const Banner = () => {
  const { page, size, setPage, setSize } = useUrlPagination();
  const inputFormRef = useRef(null);
  const [bannerId, setBannerId] = useState('');
  const [bannerSingleData, setBannerSingleData] = useState({});
  const { ImageConfiguration = {} } = useConfigurationContext();

  const BannerImageUrlWidth = ImageConfiguration?.BannerImageUrlWidth;
  const BannerImageUrlHeight = ImageConfiguration?.BannerImageUrlHeight;

  //getting all Banners
  const {
    data: bannerData = {},
    isLoading: bannerDataLoading,
    refetch
  } = useQuery(['/api/Banner/GetAll']);

  //get by id
  const { refetch: singleRefetch } = useQuery([`/api/Banner/Get/${bannerId}`], {
    enabled: !!bannerId,
    onSuccess: ({ data }) => setFormValues(data)
  });

  //POST Add Banner
  const { isLoading: addBannerLoading, mutate: addBannerMutate } =
    useFlightCreate({
      endpoint: '/api/Banner/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });
  //PUT Mutation
  const { isLoading: bannerUpdateLoading, mutate: bannerUpdateMutate } =
    useFlightUpdate({
      endpoint: '/api/Banner/Update',
      isMultiPart: true,
      onSuccess: () => {
        setBannerId('');
        refetch();
        reset();
      }
    });

  //validation schema
  const bannerSchema = yup
    .object({
      name: yup
        .string()
        .matches(
          /^[a-zA-Z\s]+$/,
          'Banner name must contain only letters and spaces'
        )
        .required('This field is required'),
      action: yup
        .string()
        .url('This is must be a valid url')
        .required('This field is required'),
      image: yup
        .mixed()
        .test('fileSize', 'Maximum file size 3MB', (value) => {
          return value?.size <= 3000000;
        })
        .required('Image is required')
    })
    .required();

  //banner update schema
  const bannerUpdateSchema = yup
    .object({
      name: yup.string().trim().required('This field is required'),
      action: yup
        .string()
        .url('This is must be a valid url')
        .required('This field is required'),
      image: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 3MB', (value) => {
              return value?.size <= 3000000;
            })
            .required('Image is required');
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  // hook form
  const { handleSubmit, setValue, setFocus, control, reset } = useForm({
    mode: 'all',
    resolver: yupResolver(bannerId ? bannerUpdateSchema : bannerSchema),
    defaultValues: {
      image: undefined
    }
  });

  const handleFormSubmit = (data) => {
    setValue('name', data.name);
    setValue('action', data.action);
    setValue('isActive', data.isActive);

    if (typeof data.image === 'object') {
      setValue('image', data.image);
    } else {
      setValue('image', null);
    }

    if (!bannerId) {
      // top banner add mutation
      addBannerMutate(data);
    } else {
      // top banner update mutation
      bannerUpdateMutate(data);
    }
  };

  const setFormValues = (data) => {
    reset();
    setValue('id', data.id);
    setValue('name', data?.name);
    setValue('action', data?.action);
    setValue('isActive', data?.isActive);
    setValue('image', data?.imageUrl);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const formInputs = [
    {
      name: 'name',
      label: 'Name',
      required: true
    },
    {
      name: 'action',
      label: 'Action URL',
      type: 'url',
      required: true,
      inputProps: {
        placeholder: 'Enter action url'
      }
    },
    {
      name: 'image',
      label: 'Banner Image',
      required: true,
      controller: ImageDropzone,
      inputProps: {
        lengthInfo: `(Recommended size: Width: ${BannerImageUrlWidth}px X Height: ${BannerImageUrlHeight}px)`,
        aspectRatioInfo: 6 / 2,
        registerName: 'image'
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active'
      }
    }
  ];

  return (
    <div>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Banner"
        motherMenu="Promotion"
        pageContent="Banner"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {bannerId ? 'Update' : 'Create'} Banner
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(handleFormSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />
                  <SimpleFormActions
                    onFormReset={() => {
                      reset();
                      setBannerId('');
                    }}
                    onUpdateReset={() => singleRefetch()}
                    isUpdating={bannerId}
                    isLoading={addBannerLoading || bannerUpdateLoading}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Banner List</h4>
            </div>
            <div className="card-body">
              <BannersTable
                data={bannerData}
                dataLoading={bannerDataLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
                setId={setBannerId}
                id={bannerId}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Banner;
