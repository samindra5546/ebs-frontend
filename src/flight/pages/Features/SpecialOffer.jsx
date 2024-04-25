import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import SelectInputController from '../../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import ImageDropzone from '../../components/Common/ImageDropzone';
import TableSearchBar from '../../components/Common/TableComponents/TableSearchBar';
import SpecialOffersTable from '../../components/Features/SpecialOffers/SpecialOffersTable';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import { imageDimensionChecker } from '../../helpers/utilities';
import { handleOnErrorValidationMessage } from '../../helpers/validationMessageHandler';
import useFlightCreate from '../../hooks/useFlightCreate';
import useFlightUpdate from '../../hooks/useFlightUpdate';

const SpecialOffers = () => {
  const [specialOffersId, setSpecialOffersId] = useState('');
  const inputFormRef = useRef(null);
  const { ImageConfiguration = {} } = useConfigurationContext();

  const SpecialOfferImageWidth = ImageConfiguration?.SpecialOfferImageWidth;
  const SpecialOfferImageHeight = ImageConfiguration?.SpecialOfferImageHeight;

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const {
    isLoading: allSpecialOffersLoading,
    refetch,
    data: allSpecialOffers
  } = useQuery(
    [
      `/api/SpecialOffer/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting plaform types
  const { data: { data: platformTypes = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForPlatformTypes`],

    {
      cacheTime: 0,
      onError: () => {
        handleOnErrorValidationMessage;
      }
    }
  );

  //getting b2c service code
  const { data: { data: serviceCodes = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForB2CServiceCode`],
    {
      cacheTime: 0,
      onError: () => {
        handleOnErrorValidationMessage;
      }
    }
  );

  //Special Offers create schema
  let platformTypesData = platformTypes?.map((item = {}) => `${item?.id}`);
  let serviceCodesData = serviceCodes?.map((item = {}) => `${item?.id}`);
  const specialoffers_create_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Special Offers name is required')
        .max(200, 'Special Offers name should be less than 200 characters'),
      description: yup
        .string()
        .trim()
        .max(5000, 'Max character limit is 5000')
        .required('Description is required'),
      platformType: yup
        .mixed()
        .oneOf(platformTypesData ?? [], 'Choose a platform type')
        .required(),
      serviceCode: yup
        .mixed()
        .oneOf(serviceCodesData ?? [], 'Choose a service code')
        .required(),
      resourcePath: yup
        .string()
        .required('Blog resource Path required')
        .max(2000, 'Blog Resource Path should be less than 2000 characters'),
      image: yup
        .mixed()
        .test('fileSize', 'Maximum file size 2MB', (value) => {
          return value?.size <= 2 * 1024 * 1024;
        })
        .test(
          'fileDimension',
          `Maximum size: Width: ${1024}px and Height: ${1024}px`,
          async (value) => {
            if (typeof value !== 'string') {
              return await imageDimensionChecker(value, 1024, 1024);
            }
            return true;
          }
        )
        .required('Image is required')
    })
    .required();
  const specialoffers_update_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Special Offers name is required')
        .max(200, 'Special Offers name should be less than 200 characters'),
      description: yup
        .string()
        .trim()
        .max(5000, 'Max character limit is 5000')
        .required('Description is required'),
      platformType: yup
        .mixed()
        .oneOf(platformTypesData ?? [], 'Choose a platform type')
        .required(),
      serviceCode: yup
        .mixed()
        .oneOf(serviceCodesData ?? [], 'Choose a service code')
        .required(),
      resourcePath: yup
        .string()
        .required('Blog resource Path required')
        .max(2000, 'Blog Resource Path should be less than 2000 characters'),
      image: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .test(
              'fileDimension',
              `Maximum size: Width: ${1024}px and Height: ${1024}px`,
              async (value) => {
                if (typeof value !== 'string') {
                  return await imageDimensionChecker(value, 1024, 1024);
                }
                return true;
              }
            )
            .required('Image is required');
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  //getting Single Data
  const { refetch: specialOffersSingleRefetch } = useQuery(
    [`/api/SpecialOffer/Get/${specialOffersId}`],

    {
      enabled: !!specialOffersId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        specialOffersUpdateHandler(data);
      },
      onError: () => {
        handleOnErrorValidationMessage;
      }
    }
  );

  // special offers create mutation
  const { mutate: specialOffersAddMutate, isLoading: specialOffersLoading } =
    useFlightCreate({
      endpoint: '/api/SpecialOffer/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  // special offers update mutation
  const {
    mutate: specialOffersUpdateMutate,
    isLoading: specialOffersUpdateLoading
  } = useFlightUpdate({
    endpoint: '/api/SpecialOffer/Update',
    isMultiPart: true,
    onSuccess: () => {
      refetch();
      reset();
      setSpecialOffersId('');
    }
  });

  // special offers submit form
  const { handleSubmit, setValue, setFocus, reset, clearErrors, control } =
    useForm({
      mode: 'all',
      resolver: yupResolver(
        specialOffersId
          ? specialoffers_update_schema
          : specialoffers_create_schema
      )
    });

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    formData.append('resourcePath', data.resourcePath);
    formData.append('platformType', `${data.platformType}`);
    formData.append('serviceCode', `${data.serviceCode}`);
    formData.append('isTrending', data.isTrending);
    formData.append('isActive', data.isActive);

    if (typeof data.image === 'object') {
      formData.append('image', data.image);
    } else {
      formData.append('image', null);
    }

    if (specialOffersId) {
      formData.append('id', specialOffersId);
      specialOffersUpdateMutate(formData);
    } else {
      specialOffersAddMutate(formData);
    }
  };
  // special offers update handler
  const specialOffersUpdateHandler = (data) => {
    setSpecialOffersId(data?.id);
    clearErrors();
    setValue('name', data.name);
    setValue('description', data.description);
    setValue('resourcePath', data.resourcePath);
    setValue('image', data.imageUrl);
    setValue('platformType', `${data.platformType}`);
    setValue('serviceCode', `${data.serviceCode}`);
    setValue('isTrending', data.isTrending);
    setValue('isActive', data.isActive);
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
      name: 'isTrending',
      label: 'Is Trending',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes'
      }
    },
    {
      name: 'platformType',
      label: 'Platform Type',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: platformTypes
      }
    },

    {
      name: 'isActive',
      label: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active'
      }
    },
    {
      name: 'serviceCode',
      label: 'Service',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: serviceCodes
      }
    },
    {
      name: 'resourcePath',
      label: 'Blog Resource Path',
      type: 'url',
      required: true
    },
    {
      name: 'image',
      label: 'Image',
      required: true,
      controller: ImageDropzone,
      inputProps: {
        lengthInfo: `(Recommended size: Width: ${SpecialOfferImageWidth}px X Height: ${SpecialOfferImageHeight}px)`,
        aspectRatioInfo: 6 / 2,
        registerName: 'image'
      }
    },
    {
      name: 'description',
      label: 'Description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Special Offers"
        motherMenu="Features"
        pageContent="Special Offers"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {specialOffersId ? 'Update' : 'Create'} Special Offers
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />

                  <SimpleFormActions
                    onFormReset={() => {
                      reset();
                      setSpecialOffersId('');
                    }}
                    onUpdateReset={() => specialOffersSingleRefetch()}
                    isUpdating={specialOffersId}
                    isLoading={
                      specialOffersLoading || specialOffersUpdateLoading
                    }
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Special Offers List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <SpecialOffersTable
                data={allSpecialOffers?.data}
                dataLoading={allSpecialOffersLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
                id={specialOffersId}
                setId={setSpecialOffersId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SpecialOffers;
