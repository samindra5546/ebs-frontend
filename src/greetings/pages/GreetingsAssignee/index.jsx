import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import * as yup from 'yup';
import ActiveStatusTableCell from '../../../common/components/TableComponents/ActiveStatusTableCell';
import PhoneNumberInputController from '../../../flight/components/Common/FormComponents/PhoneNumberInputController';
import SimpleFormActions from '../../../flight/components/Common/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../../flight/components/Common/FormComponents/SwitchInputController';
import TextAreaInputController from '../../../flight/components/Common/FormComponents/TextAreaInputController';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useUrlPagination from '../../../flight/hooks/useUrlPagination';
import useValidatedForm from '../../../flight/hooks/useValidatedForm';
import { scrollToForm } from '../../../utilities/helperUtils';
import useGreetingsCreate from '../../hooks/useGreetingsCreate';
import useGreetingsDelete from '../../hooks/useGreetingsDelete';
import useGreetingsUpdate from '../../hooks/useGreetingsUpdate';
import FilterFormBuilder from '../../../flight/components/Common/FormComponents/FilterFormBuilder';

const GreetingsAssignee = () => {
  const [show, setShow] = useState(false);
  const [queryFilters, setQueryFilters] = useState('');
  const [greetingIdForUpdate, setGreetingsIdForUpdate] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //#region Greetings Forms
  const assigneeSchema = yup
    .object()
    .shape({
      assigneeCode: yup.string().required('Assignee Code is required'),
      assigneeName: yup.string().required('Assignee Name is required'),
      phone: yup.string().required('Phone Number is required'),
      email: yup
        .string()
        .email('Invalid email format')
        .required('Email is required'),
      designation: yup.string().required('Designation is required'),
      organization: yup.string().required('Organization is required'),
      remarks: yup.string().required('Remarks is required')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(assigneeSchema);

  const formInputs = [
    {
      name: 'assigneeCode',
      required: true
    },
    {
      name: 'assigneeName',
      required: true
    },
    {
      name: 'phone',
      label: 'Phone Number',
      required: true,
      controller: PhoneNumberInputController
    },
    {
      name: 'email',
      label: 'Email Address',
      required: true,
      inputProps: {
        type: 'email'
      }
    },
    {
      name: 'designation',
      required: true
    },
    {
      name: 'organization',
      required: true
    },
    {
      name: 'remarks',
      required: true,
      controller: TextAreaInputController
    },
    {
      name: 'isActive',
      required: true,
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active'
      }
    }
  ];

  const setFormValues = (data) => {
    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  };
  //#endregion

  //#region Greetings Queries

  const searchFields = [
    {
      name: 'assigneeName'
    },
    {
      name: 'designation'
    },
    {
      name: 'ContactPerson'
    },
    {
      name: 'organization'
    }
  ];

  const {
    data: { data: allGreetings = {} } = {},
    isLoading: allGreetingsSupplierLoading,
    refetch: allGreetingsRefetch
  } = useQuery(
    [
      `/api/Assignee/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}&${queryFilters}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const toggleFilterMenu = () => {
    setShow((prev) => {
      if (!prev) {
        return true;
      }

      setQueryFilters('');
      return false;
    });
  };

  const { data: { data: greetingForUpdate = {} } = {} } = useQuery(
    [`/api/Assignee/Get/${greetingIdForUpdate}`],
    {
      enabled: !!greetingIdForUpdate,
      onSuccess: ({ data }) => {
        setFormValues(data);
      }
    }
  );

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => index + 1
    },
    {
      field: 'assigneeCode'
    },
    {
      field: 'assigneeName',
      headerName: 'Name'
    },
    {
      field: 'phone',
      headerName: 'Phone Number'
    },
    {
      field: 'email',
      headerName: 'Email Address'
    },
    {
      field: 'designation'
    },
    {
      field: 'organization'
    },
    {
      field: 'remarks'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-10',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-warning shadow btn-xs sharp me-1"
              title="Edit"
              onClick={() => setGreetingsIdForUpdate(row?.id)}>
              <i className="fas fa-edit"></i>
            </button>
            <button
              onClick={() => handleSupplierDelete(row?.id)}
              className="btn btn-danger shadow btn-xs sharp"
              title="Delete">
              <i className="fas fa-trash"></i>
            </button>
          </div>
        );
      }
    }
  ];
  //#endregion

  //#region Greetings Mutations
  const { mutate: greetingsCreateMutation, isLoading: greetingsCreateLoading } =
    useGreetingsCreate({
      endpoint: '/api/Assignee/Add',
      onSuccess: () => {
        allGreetingsRefetch();
        reset();
      }
    });

  const { mutate: greetingsUpdateMutation, isLoading: greetingsUpdateLoading } =
    useGreetingsUpdate({
      endpoint: '/api/Assignee/Update',
      onSuccess: () => {
        reset();
        setGreetingsIdForUpdate(null);
        allGreetingsRefetch();
      }
    });

  const { mutate: greetingDeleteMutation } = useGreetingsDelete({
    endpoint: '/api/Assignee/Delete',
    onSuccess: () => {
      allGreetingsRefetch();
    }
  });

  const handleFormSubmit = (data) => {
    if (greetingIdForUpdate) {
      data['id'] = greetingIdForUpdate;
      greetingsUpdateMutation(data);
    } else {
      greetingsCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setGreetingsIdForUpdate(null);
    reset();
  };

  const handleSupplierDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    greetingDeleteMutation(id);
  };

  //#endregion

  return (
    <div>
      <PageTitle activeMenu="Assignee" motherMenu="Configuration" />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Add Assignee</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <SimpleFormBuilder control={control} formInputs={formInputs} />
            <SimpleFormActions
              onFormReset={handleFormReset}
              onUpdateReset={() => setFormValues(greetingForUpdate)}
              isUpdating={!!greetingForUpdate?.id}
              isLoading={greetingsCreateLoading || greetingsUpdateLoading}
            />
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">Assignee List</h4>
            <div className="d-flex gap-2 align-items-center">
              <TableSearchBar placeholderText="Name" />
              <button
                className={`action-btn-rounded ${
                  show ? 'bg-danger' : 'bg-primary'
                }`}
                onClick={toggleFilterMenu}>
                <i
                  className={`fa ${
                    show ? 'fa-times' : 'fa-filter'
                  } text-white fs-5 d-block`}
                />
              </button>
            </div>
          </div>

          <FilterFormBuilder
            show={show}
            searchFields={searchFields}
            setQueryFilters={setQueryFilters}
          />
        </div>

        <div className="card-body">
          <CustomTable
            columns={tableColumns}
            data={allGreetings?.data}
            tableLoading={allGreetingsSupplierLoading}
          />

          <TablePagination
            totalPages={allGreetings?.totalPages}
            totalRecords={allGreetings?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default GreetingsAssignee;

