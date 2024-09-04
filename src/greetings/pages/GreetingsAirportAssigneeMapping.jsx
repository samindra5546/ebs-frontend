import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { MeetAndGreetComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import useGreetingsCreate from '../hooks/useGreetingsCreate';
import useGreetingsDelete from '../hooks/useGreetingsDelete';
import useGreetingsUpdate from '../hooks/useGreetingsUpdate';

export default function GreetingsAirportAssigneeMapping() {
  const [mapIDForUpdate, setMapIDForUpdate] = useState();
  const { page, size, searchParam } = useUrlPagination();

  // schema
  const airportAssigneeMapSchema = yup.object().shape({
    airportCode: yup.string().trim().required('Airport is required'),
    assigneeId: yup
      .number()
      .transform((value) => (isNaN(value) ? undefined : value))
      .required('Assignee is required')
  });

  const { control, handleSubmit, reset, setValue, setFocus } = useValidatedForm(
    airportAssigneeMapSchema
  );

  function setFormValues(data) {
    reset({
      airportCode: '',
      assigneeId: ''
    });

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  }

  const {
    data: { data: airportOptions = [] } = {},
    isLoading: airportOptionsLoading
  } = useQuery(['/api/Common/GetDropdownForMappedAirports']);

  const {
    data: { data: assigneeOption = [] } = {},
    isLoading: assigneeOptionLoading
  } = useQuery(['/api/Assignee/DropdownForGreetingAssignees']);

  // get all
  const {
    data: { data: allAirportAssigneeMap = {} } = {},
    isLoading: allAirportAssigneeMapLoading,
    refetch: allAirportAssigneeMapRefetch
  } = useQuery([
    `/api/AirportAssigneeMapping/GetAll?PageNumber=${page}&PageSize=${size}&airportName=${searchParam}`
  ]);

  // create mutation
  const {
    mutate: airportAssigneeMapCreateMutation,
    isLoading: GreetingsAirportAssigneeMappingCreateLoading
  } = useGreetingsCreate({
    endpoint: '/api/AirportAssigneeMapping/Add',
    onSuccess: () => {
      allAirportAssigneeMapRefetch();
      handleFormReset();
    }
  });

  // get map
  const { data: { data: airportAssigneeMapForUpdate = {} } = {} } = useQuery(
    [`/api/AirportAssigneeMapping/Get/${mapIDForUpdate}`],
    {
      enabled: !!mapIDForUpdate,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setMapIDForUpdate('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // update mutation
  const {
    mutate: airportAssigneeMapUpdateMutation,
    isLoading: airportAssigneeMapUpdateLoading
  } = useGreetingsUpdate({
    endpoint: '/api/AirportAssigneeMapping/Update',
    onSuccess: () => {
      handleFormReset();
      setMapIDForUpdate(null);
      allAirportAssigneeMapRefetch();
    }
  });

  // delete mutation
  const { mutate: airportAssigneeMapDeleteMutation } = useGreetingsDelete({
    endpoint: '/api/AirportAssigneeMapping/Delete',
    onSuccess: () => {
      allAirportAssigneeMapRefetch();
    }
  });
  const handleAirportMappingDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    airportAssigneeMapDeleteMutation(id);
  };

  const formInputs = [
    {
      name: 'airportCode',
      label: 'Select Airport',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: airportOptions,
        isLoading: airportOptionsLoading,
        valueKey: 'code'
      }
    },
    {
      name: 'assigneeId',
      label: 'Select Assignee',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: assigneeOption,
        isLoading: assigneeOptionLoading,
        valueKey: 'id'
      }
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'airportName'
    },
    {
      field: 'airportCode'
    },
    {
      field: 'assigneeName'
    },
    {
      field: 'assigneeEmail'
    },
    {
      field: 'assigneeDesignation'
    },
    {
      field: 'cityName'
    },
    {
      field: 'countryName'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ row }) => {
        return row.isActive ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        );
      }
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-10',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={MeetAndGreetComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={mapIDForUpdate === row?.id}
                onClick={() => setMapIDForUpdate(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={MeetAndGreetComponentCode.Delete}>
              <button
                onClick={() => handleAirportMappingDelete(row?.id)}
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

  function handleFormSubmit(data) {
    if (mapIDForUpdate) {
      data['id'] = mapIDForUpdate;
      airportAssigneeMapUpdateMutation(data);
    } else {
      airportAssigneeMapCreateMutation(data);
    }
  }

  function handleFormReset() {
    setMapIDForUpdate(null);
    reset();
  }

  return (
    <div>
      <PageTitle
        activeMenu={'Airport Assignee Mapping'}
        motherMenu="Configuration"
      />
      <FormPermissionWrapper
        addComponentCode={MeetAndGreetComponentCode.Add}
        updateComponentCode={MeetAndGreetComponentCode.Update}
        isUpdating={!!mapIDForUpdate}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {!airportAssigneeMapForUpdate?.id ? 'Create ' : 'Update '}
              Airport Assignee Map
            </h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <SimpleFormBuilder
                isSingleColumn
                control={control}
                formInputs={formInputs}
              />
              <SimpleFormActions
                isSingleColumn
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(airportAssigneeMapForUpdate)}
                isUpdating={!!mapIDForUpdate}
                isLoading={
                  GreetingsAirportAssigneeMappingCreateLoading ||
                  airportAssigneeMapUpdateLoading
                }
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>
      <PermissionWrapper componentCode={MeetAndGreetComponentCode.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Airport Assignee Mapping List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Airport Name" />
              </div>
            </div>
          </div>

          <div className="card-body">
            <CustomTable
              data={allAirportAssigneeMap?.data}
              tableLoading={allAirportAssigneeMapLoading}
              columns={tableColumns}
            />

            <TablePagination
              totalPages={allAirportAssigneeMap?.totalPages}
              totalRecords={allAirportAssigneeMap?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
}
