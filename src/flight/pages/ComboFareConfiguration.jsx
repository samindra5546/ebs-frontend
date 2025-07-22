import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TimePickerController from '../../common/components/FormComponents/TimePickerController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { convertToTitleCase } from '../../utilities/helperUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

function ComboFareConfiguration() {
  const [comboFareConfigurationId, setComboFareConfigurationId] =
    useState(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const inputFormRef = useRef(null);

  // form default values
  const formDefaultValues = {
    comboCode: '',
    supplierOneCode: '',
    supplierTwoCode: '',
    airlineOneCode: '',
    airlineTwoCode: '',
    isActive: true
  };

  const { handleSubmit, setFocus, control, reset, refetch } = useForm({
    resolver: yupResolver(
      yup.object().shape({
        supplierOneCode: yup
          .string()
          .trim()
          .required('Marketing Airline Is Required'),
        supplierTwoCode: yup
          .string()
          .trim()
          .required('Operating Airline Is Required')
          .test(
            'not-same-airline',
            'Operating Airline must be different from Marketing Airline',
            function (value, context) {
              return value !== context.parent.marketingAirlineId;
            }
          ),
        airlineOneCode: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('Marketing Airline Is Required'),
        airlineTwoCode: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value))
          .required('Operating Airline Is Required')
          .test(
            'not-same-airline',
            'Operating Airline must be different from Marketing Airline',
            function (value, context) {
              return value !== context.parent.marketingAirlineId;
            }
          )
      }),
    ),
    defaultValues: formDefaultValues
  });

  // form submit handler
  const onSubmit = (data) => {
    const payload = { ...data };

    if (!comboFareConfigurationId) {
      comboFareConfigurationCreateMutate(payload);
    } else {
      payload['id'] = comboFareConfigurationId;
      comboFareConfigurationUpdateMutation(payload);
    }
  };

  // Add Mutation
  const {
    mutate: comboFareConfigurationCreateMutate,
    isLoading: comboFareConfigurationCreateIsLoading
  } = useFlightCreate({
    endpoint: '/api/ComboFareConfiguration/Add',
    onSuccess: () => {
      allComboFareConfigurationDataRefetch();
      reset(formDefaultValues);
    }
  });

  // Update Mutation
  const {
    mutate: comboFareConfigurationUpdateMutation,
    isLoading: comboFareConfigurationUpdateIsLoading
  } = useFlightUpdate({
    endpoint: '/api/ComboFareConfiguration/Update',
    onSuccess: () => {
      allComboFareConfigurationDataRefetch();
      reset(formDefaultValues);
      setComboFareConfigurationId(null);
    }
  });

  // delete mutation
  const { mutate: deleteMutation } = useFlightDelete({
    endpoint: '/api/ComboFareConfiguration/Delete',
    onSuccess: () => {
      refetch();
    }
  });

  // airline dropdown
  const { data: { data: airportList = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlines'
  ]);

  // supplier dropdown
  const { data: { data: supplierList = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForSuppliersWithCode'
  ]);

  // getting all combo fare configuration data
  const {
    refetch: allComboFareConfigurationDataRefetch,
    isLoading: isAllComboFareConfigurationDataLoading,
    data: { data: allComboFareConfigurationData = {} } = {}
  } = useQuery(
    [
      `/api/ComboFareConfiguration/GetAll?ComboCode=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //.........getting single  data.........//
  const { data: { data: singleComboFareConfigurationData = {} } = {} } =
    useQuery([`/api/ComboFareConfiguration/Get/${comboFareConfigurationId}`], {
      enabled: !!comboFareConfigurationId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setComboFareConfigurationId(null);
        handleOnErrorValidationMessage(response);
      }
    });

  // form input components
  const formInputs = [
    {
      name: 'comboCode',
      label: 'Combo Fare Code',
      required: true
    },
    {
      name: 'isActive',
      label: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    },
    {
      name: 'supplierOneCode',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        valueKey: 'code',
        options: supplierList,
        isClearable: true
      }
    },
    {
      name: 'supplierTwoCode',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        valueKey: 'code',
        options: supplierList,
        isClearable: true
      }
    },
    {
      name: 'airlineOneCode',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airportList,
        isClearable: true
      }
    },
    {
      name: 'airlineTwoCode',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airportList,
        isClearable: true
      }
    },
    {
      name: 'flightTimeStartOne.ticks',
      controller: TimePickerController,
      inputProps: {
        timeOnly: true,
      }
    },
    {
      name: 'flightTimeEndOne.ticks',
      controller: TimePickerController,
      inputProps: {
        timeOnly: true,
      }
    },
    {
      name: 'flightTimeStartTwo.ticks',
      controller: TimePickerController,
      inputProps: {
        timeOnly: true,
      }
    },
    {
      name: 'flightTimeEndTwo.ticks',
      controller: TimePickerController,
      inputProps: {
        timeOnly: true,
      }
    }
  ];

  // setting value for update
  const setFormValues = (data) => {
    const payload = {
      marketingAirlineId: data?.marketingAirlineId,
      operatingAirlineId: data?.operatingAirlineId,
      isActive: data?.isActive
    };

    reset(payload);

    setFocus('marketingAirlineId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop || 0
    });
  };

  const handleFormReset = () => {
    reset({ ...formDefaultValues });
    setComboFareConfigurationId(null);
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
      field: 'ancillaryServiceTypeName',
      headerName: 'Service Type'
    },
    {
      field: 'ancillaryServiceCoverageTypeName',
      headerName: 'Insurance Type',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'name'
    },
    {
      field: 'code'
    },
    {
      field: 'commonSupplierName',
      headerName: 'Common Supplier',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'flightTypeName',
      headerName: 'Flight Type'
    },
    {
      field: 'productModel',
      renderCell: ({ value }) => (
        <p title={value?.toString() || ''}>
          {`${value?.toString()?.length > 50 ? `${value?.slice(0, 50)}...` : value || ''}`}
        </p>
      )
    },
    {
      field: 'currencyName'
    },
    {
      field: 'pricingTypeName'
    },
    {
      field: 'purchasePriceBDT'
    },
    {
      field: 'sellingPriceBDT'
    },
    {
      field: 'purchasePriceForeign'
    },
    {
      field: 'sellingPriceForeign'
    },
    {
      field: 'bundledPurchasePriceBDT'
    },
    {
      field: 'bundledPurchasePriceForeign'
    },
    {
      field: 'bundledSellingPriceBDT'
    },
    {
      field: 'bundledSellingPriceForeign'
    },
    {
      field: 'shortDescription'
    },
    {
      field: 'fullDescription'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={comboFareConfigurationId === row?.id}
                onClick={() => setComboFareConfigurationId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={FlightComponentCode.Delete}>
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
    <Fragment>
      <PageTitle
        activeMenu="Combo Fare Configuration"
        motherMenu="General Setup"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!comboFareConfigurationId}>
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {comboFareConfigurationId ? 'Update' : 'Create'} Combo Fare
                  Configuration
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valid"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />

                    <SimpleFormActions
                      onFormReset={handleFormReset}
                      onUpdateReset={() =>
                        setFormValues(singleComboFareConfigurationData)
                      }
                      isUpdating={!!comboFareConfigurationId}
                      isLoading={
                        comboFareConfigurationCreateIsLoading ||
                        comboFareConfigurationUpdateIsLoading
                      }
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={FlightComponentCode?.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">Combo Fare Configuration List</h4>
                <TableSearchBar placeholderText="Enter Combo Fare Code" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={allComboFareConfigurationData?.data?.data || []}
                  tableLoading={isAllComboFareConfigurationDataLoading}
                />

                <TablePagination
                  totalPages={allComboFareConfigurationData?.data?.totalPages}
                  totalRecords={
                    allComboFareConfigurationData?.data?.totalRecords
                  }
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
}

export default ComboFareConfiguration;
