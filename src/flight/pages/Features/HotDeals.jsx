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
import HotDealsTable from '../../components/Features/HotDeals/HotDealsTable';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import { imageDimensionChecker } from '../../helpers/utilities';
import { handleOnErrorValidationMessage } from '../../helpers/validationMessageHandler';
import useFlightCreate from '../../hooks/useFlightCreate';
import useFlightUpdate from '../../hooks/useFlightUpdate';

const HotDeals = () => {
  const [hotDealsId, setHotDealsId] = useState(null);
  const inputFormRef = useRef(null);
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const { ImageConfiguration = {} } = useConfigurationContext();

  const HotDealImageWidth = ImageConfiguration?.HotDealImageWidth;
  const HotDealImageWidthHeight = ImageConfiguration?.HotDealImageWidthHeight;

  const {
    isLoading: allHotDealsLoading,
    refetch,
    data: allHotDeals
  } = useQuery(
    [
      `/api/HotDeal/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting platform types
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

  //hot deals create schema
  let platformTypesData = platformTypes?.map((item = {}) => `${item?.id}`);
  let serviceCodesData = serviceCodes?.map((item = {}) => `${item?.id}`);
  const hotdeals_create_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Hot Deals name is required')
        .max(200, 'Hot Deals name should be less than 200 characters'),
      description: yup.string().trim().required('Description is required'),
      platformType: yup
        .mixed()
        .oneOf(platformTypesData ?? [], 'Choose a platform type')
        .required(),
      serviceCode: yup
        .mixed()
        .oneOf(serviceCodesData ?? [], 'Choose a service code')
        .required(),
      webUrl: yup
        .string()
        .required('Blog Resource Path is required')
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

  const hotdeals_update_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Hot Deals name is required')
        .max(200, 'Hot Deals name should be less than 200 characters'),
      description: yup.string().trim().required('Description is required'),
      platformType: yup
        .mixed()
        .oneOf(platformTypesData ?? [], 'Choose a platform type')
        .required(),
      serviceCode: yup
        .mixed()
        .oneOf(serviceCodesData ?? [], 'Choose a service code')
        .required(),
      webUrl: yup
        .string()
        .matches(
          /((https?):\/\/)?(www.)?[a-z0-9]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+=[a-zA-Z0-9-%]+&?)?$/,
          'Enter correct Blog resource Path!'
        )
        .max(2000, 'Blog resource Path should be less than 2000 characters')
        .required('Blog resource Path required'),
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
  const { refetch: hotDealsSingleRefetch } = useQuery(
    [`/api/HotDeal/Get/${hotDealsId}`],

    {
      enabled: !!hotDealsId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        hotDealsUpdateHandler(data);
      },
      onError: () => {
        handleOnErrorValidationMessage;
      }
    }
  );

  // hot deals create mutation
  const { mutate: hotDealsAddMutate, isLoading: hotDealsLoading } =
    useFlightCreate({
      endpoint: '/api/HotDeal/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  // hot deals update mutation
  const { mutate: hotDealsUpdateMutate, isLoading: hotDealsUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/HotDeal/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
        setHotDealsId('');
      }
    });

  // hot deals submit form
  const { handleSubmit, setValue, setFocus, reset, clearErrors, control } =
    useForm({
      mode: 'all',
      resolver: yupResolver(
        hotDealsId ? hotdeals_update_schema : hotdeals_create_schema
      )
    });

  const onSubmit = (data) => {
    if (typeof data.image === 'object') {
      setValue('image', data.image);
    } else {
      setValue('image', null);
    }

    if (hotDealsId) {
      setValue('id', hotDealsId);
      hotDealsUpdateMutate(data);
    } else {
      hotDealsAddMutate(data);
    }
  };
  // hot deals update handler
  const hotDealsUpdateHandler = (data) => {
    setHotDealsId(data?.id);
    clearErrors();
    setValue('name', data.name);
    setValue('description', data.description);
    setValue('webUrl', data.webUrl);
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
      name: 'webUrl',
      label: 'Blog Resource Path',
      required: true
    },
    {
      name: 'image',
      label: 'Image',
      required: true,
      controller: ImageDropzone,
      inputProps: {
        lengthInfo: `(Recommended size: Width: ${HotDealImageWidth}px X Height: ${HotDealImageWidthHeight}px)`,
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
        activeMenu="Hot Deals"
        motherMenu="Features"
        pageContent="Hot Deals"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {hotDealsId ? 'Update' : 'Create'} Hot Deals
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
                      setHotDealsId('');
                    }}
                    onUpdateReset={() => hotDealsSingleRefetch()}
                    isUpdating={hotDealsId}
                    isLoading={hotDealsLoading || hotDealsUpdateLoading}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Hot Details List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <HotDealsTable
                data={allHotDeals?.data}
                dataLoading={allHotDealsLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
                setId={setHotDealsId}
                id={hotDealsId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default HotDeals;
