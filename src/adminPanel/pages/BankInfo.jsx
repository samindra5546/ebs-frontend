import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import PhoneNumberInputController from '../../common/components/FormComponents/PhoneNumberInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { imageDimensionChecker } from '../../flight/helpers/utilities';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const BankInfo = () => {
  const inputFormRef = useRef(null);
  const [bankInfoId, setBankInfoId] = useState('');
  const { page, size } = useUrlPagination();
  const { ImageConfiguration = {} } = useConfigurationContext();

  const HeroBannerImageUrlWidthForWeb =
    ImageConfiguration?.HeroBannerImageUrlWidthForWeb;
  const HeroBannerImageUrlHeightForWeb =
    ImageConfiguration?.HeroBannerImageUrlHeightForWeb;

  // get all countries
  const { data: { data: allCountries = [] } = {} } = useQuery([
    'api/Country/DropdownForCountries'
  ]);

  //getting all data
  const {
    data: bankInfoData = {},
    isLoading: bankInfoDataLoading,
    refetch
  } = useQuery(['/api/BankInfo/GetAll']);

  //getting single bank info data
  const { refetch: singleRefetch } = useQuery(
    [`/api/BankInfo/Get/${bankInfoId}`],
    {
      enabled: !!bankInfoId,
      onSuccess: ({ data = {} }) => {
        reset();
        setFormValues(data);
      },
      onError: (response) => {
        setBankInfoId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // POST Request
  const { isLoading: addBankInfoLoading, mutate: addBankInfoMutate } =
    useAdminPanelCreate({
      endpoint: '/api/BankInfo/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });
  // PUT Request
  const { isLoading: bankInfoUpdateLoading, mutate: bankInfoUpdateMutate } =
    useAdminPanelUpdate({
      endpoint: '/api/BankInfo/Update',
      isMultiPart: true,
      onSuccess: () => {
        setBankInfoId('');
        refetch();
        reset();
      }
    });

  const { mutate: deleteMutation } = useAdminPanelDelete({
    endpoint: '/api/BankInfo/Delete',
    onSuccess: () => {
      refetch();
      clearErrors();
    }
  });

  //bank info create schema
  const bankInfoAddSchema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Bank Info Name is required')
        .max(200, 'Bank Info Name should less than 200 characters'),
      phone: yup
        .string()
        .trim()
        .required('Phone number is required')
        .max(200, 'Phone number should less than 200 characters'),
      url: yup
        .string()
        .url('This must be a valid url')
        .required('This field is required'),
      countryId: validateNumber().required('Choose a country'),
      EMILogo: yup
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

  //bank info update schema
  const bankInfoUpdateSchema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Bank Info Name is required')
        .max(200, 'Bank Info Name should less than 200 characters'),
      phone: yup
        .string()
        .trim()
        .required('Phone number is required')
        .max(200, 'Phone number should less than 200 characters'),
      url: yup
        .string()
        .url('This must be a valid url')
        .required('This field is required'),
      countryId: validateNumber().required('Choose a country'),
      EMILogo: yup.lazy((value) => {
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

  // hook form
  const { handleSubmit, setValue, clearErrors, setFocus, control, reset } =
    useForm({
      mode: 'onChange',
      resolver: yupResolver(
        bankInfoId ? bankInfoUpdateSchema : bankInfoAddSchema
      )
    });

  const handleFormSubmit = (data) => {
    const payload = {
      ...data,
      EMILogo: typeof data.EMILogo === 'object' ? data.EMILogo : null
    };

    if (!bankInfoId) {
      addBankInfoMutate(payload);
    } else {
      payload['id'] = bankInfoId;
      bankInfoUpdateMutate(payload);
    }
  };

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  };

  const formInputs = [
    {
      name: 'name',
      required: true
    },
    {
      name: 'phone',
      required: true,
      controller: PhoneNumberInputController
    },
    {
      name: 'url',
      required: true
    },
    {
      name: 'countryId',
      label: 'Country',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allCountries
      }
    },
    {
      name: 'EMILogo',
      label: 'EMI Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${HeroBannerImageUrlWidthForWeb}px X Height: ${HeroBannerImageUrlHeightForWeb}px)`,
        aspectRatio: 6 / 2
      }
    },
    {
      name: 'isPaymentGatewayIntegrated',
      label: 'Is Payment Gateway',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    }
  ];

  const handleFormReset = () => {
    setBankInfoId(null);
    reset();
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    handleFormReset();
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      headerName: 'Bank Name'
    },
    {
      field: 'phone',
      headerName: 'Phone Number'
    },
    {
      field: 'url',
      renderCell: ({ value }) =>
        value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to link{' '}
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <>N/A</>
        )
    },
    {
      field: 'country'
    },
    {
      field: 'EMILogo',
      renderCell: ({ value }) =>
        value ? (
          <img
            src={value}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        ) : (
          <>N/A</>
        )
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={AdminComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={bankInfoId === row?.id}
                onClick={() => setBankInfoId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={AdminComponentCode.Delete}>
              <button
                onClick={() => handleDelete(row?.id)}
                className="btn btn-danger shadow btn-xs sharp"
                title="Delete">
                <i className="fas fa-trash"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  return (
    <div>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Bank Info"
        motherMenu="Configuration"
        pageContent="Bank Info"
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={!!bankInfoId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {bankInfoId ? 'Update' : 'Create'} Hero Banner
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
                        setBankInfoId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={bankInfoId}
                      isLoading={addBankInfoLoading || bankInfoUpdateLoading}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper componentCode={AdminComponentCode.View}>
            <div className="card">
              <div className="card-header d-block">
                <div className="d-flex justify-content-between gap-2">
                  <h4 className="card-title">Bank Info List</h4>
                  <div className="d-flex gap-2 align-items-center">
                    <TableSearchBar placeholderText="Name" />
                  </div>
                </div>
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={bankInfoData?.data}
                  tableLoading={bankInfoDataLoading}
                />

                <TablePagination
                  totalPages={bankInfoData?.totalPages}
                  totalRecords={bankInfoData?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </div>
  );
};

export default BankInfo;
