import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import flightAPI from '../../flight/helpers/flightAPI';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const SlugSetup = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [slugSetupId, setSlugSetupId] = useState(null);

  //getting slugs data
  const {
    refetch,
    isLoading: slugsDataLoading,
    data: { data: slugsData = {} } = {}
  } = useQuery(
    [
      `/api/Slugs/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  // airport dropdown
  const { data: { data: { data: airportList = [] } = {} } = {} } = useQuery(
    ['flight-airport-dropdown'],
    () => flightAPI.get('/api/CommonDropdown/DropdownForAirports'),
  );

  //getting single slugs data
  const { refetch: singleRefetch } = useQuery(
    [`/api/Slugs/Get/${slugSetupId}`],
    {
      enabled: !!slugSetupId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setSlugSetupId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // Add Mutation
  const { mutate: addSlugsMutation, isLoading: addSlugsLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Slugs/Add',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const { mutate: updateSlugsMutation, isLoading: updateSlugsLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/Slugs/Update',
      onSuccess: () => {
        setSlugSetupId(null);
        refetch();
        reset();
      }
    });

  // service Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/Slugs/Delete',
      onSuccess: () => {
        Swal.fire('Deleted!', 'Entry has been deleted.', 'success');
        setSlugSetupId('');
        refetch();
        reset();
      }
    });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setSlugSetupId(id);
          deleteMutate(id);
        }
      });
    }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'departureAirport'
    },
    {
      field: 'arrivalAirport'
    },
    {
      field: 'slugName'
    },
    {
      field: 'isActive',
      renderCell: ({ value }) => (
        <ActiveStatusTableCell
          activeText="Yes"
          inactiveText="No"
          showIcon={false}
          isActive={value}
        />
      )
    },
    {
      field: 'actions',
      headerClasses: 'w-10 text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setSlugSetupId(row?.id)}
              disabled={slugSetupId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && slugSetupId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  deleteHandler(row?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            )}
          </PermissionWrapper>
        </div>
      )
    }
  ];

  // Slugs validation schema
  const slugSetupSchema = yup
    .object()
    .shape({
      departureAirportId: yup
        .number()
        .typeError('Departure Airport is required')
        .transform((value) => (isNaN(value) ? undefined : value))
        .required('Departure Airport Is Required'),
      arrivalAirportId: yup
        .number()
        .typeError('Arrival Airport is required')
        .transform((value) => (isNaN(value) ? undefined : value))
        .required('Arrival Airport Is Required')
        .test(
          'not-same-airport',
          'Arrival Airport must be different from Departure Airport',
          function (value, context) {
            return value !== context?.parent?.departureAirportId;
          }
        ),
      slugName: yup
        .string()
        .required('Slug is required')
        .matches(
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
          'Slug must be lowercase, alphanumeric, and hyphen-separated'
        )
        .min(3, 'Slug must be at least 3 characters')
        .max(50, 'Slug must be at most 50 characters'),
      isActive: yup.boolean().required('Status is required')
    })
    .required();

  // Module submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(slugSetupSchema),
    defaultValues: {
      departureAirportId: null,
      arrivalAirportId: null,
      slugName: '',
      isActive: true
    }
  });

  const formSubmitHandler = (data) => {
    if (!slugSetupId) {
      addSlugsMutation({ ...data });
    } else {
      updateSlugsMutation({
        id: slugSetupId,
        ...data
      });
    }
  };

  const setFormValues = (data) => {
    reset();
    setValue('departureAirportId', data?.departureAirportId);
    setValue('arrivalAirportId', data?.arrivalAirportId);
    setValue('slugName', data?.slugName);
    setValue('isActive', data?.isActive);

    setFocus('departureAirportId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 200
    });
  };

  const inputFields = [
    {
      name: 'departureAirportId',
      label: 'Departure Airport',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airportList
      }
    },
    {
      name: 'arrivalAirportId',
      label: 'Arrival Airport',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airportList,
      }
    },
    {
      name: 'slugName',
      required: true
    },
    {
      name: 'isActive',
      label: 'Status',
      switchLabel: 'Is Active',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle activeMenu="Slugs" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={slugSetupId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {slugSetupId ? 'Update' : 'Create'} Slugs
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  {/* input form section */}
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(formSubmitHandler)}>
                    <SimpleFormBuilder
                      formInputs={inputFields}
                      control={control}
                    />

                    <SimpleFormActions
                      saveText={'Save'}
                      isLoading={addSlugsLoading || updateSlugsLoading}
                      onFormReset={() => {
                        reset();
                        setSlugSetupId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!slugSetupId}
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
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Slugs List</h4>
                <TableSearchBar placeholderText="Enter Slug" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={columns}
                  data={slugsData?.data}
                  tableLoading={slugsDataLoading}
                />

                <TablePagination
                  totalPages={slugsData?.totalPages}
                  totalRecords={slugsData?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default SlugSetup;
