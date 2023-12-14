import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import * as yup from 'yup';
import ReactSelectInputController from '../../../flight/components/Common/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../flight/components/Common/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../../flight/components/Common/FormComponents/TextAreaInputController';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useUrlPagination from '../../../flight/hooks/useUrlPagination';
import useValidatedForm from '../../../flight/hooks/useValidatedForm';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { scrollToForm } from '../../../utilities/helperUtils';
import useCodCreate from '../../hooks/useCodCreate';
import useCodDelete from '../../hooks/useCodDelete';
import useCodUpdate from '../../hooks/useCodUpdate';

const CodAssignInquiry = () => {
  const [codAssignIdForUpdate, setCodAssignIdForUpdate] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //#region Assign Inquiry to COD Forms
  const codAssignSchema = yup
    .object({
      remarks: yup.string().notRequired()
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(codAssignSchema);

  const { data: { data: cashOnDeliveryUserOptions = [] } = {} } = useQuery([
    '/api/CashOnDeliveryUser/DropdownForCashOnDeliveryUsers'
  ]);

  const formInputs = [
    {
      name: 'requestId',
      label: 'Inquiry Id',
      required: true
    },
    {
      name: 'cashOnDelivery',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: cashOnDeliveryUserOptions
      }
    },
    {
      name: 'deliveryAddress',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    },
    {
      name: 'remarks',
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    }
  ];

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  };
  //#endregion

  //#region Assign Inquiry to COD Queries
  const {
    data: { data: allCodAssign = {} } = {},
    isLoading: allCodAssignLoading,
    refetch: allCodAssignRefetch
  } = useQuery(
    [
      `/api/CashOnDeliveryInquiry/GetAssignCODList?PageNumber=${page}&PageSize=${size}&RequestCode=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { data: { data: codAssignForUpdate = {} } = {} } = useQuery(
    [`/api/CodAssign/Get/${codAssignIdForUpdate}`],
    {
      enabled: !!codAssignIdForUpdate,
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
      field: 'requestCode',
      headerName: 'Request Code'
    },
    {
      field: 'requestDate',
      headerName: 'Date Of Inquiry',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'customerName'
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
      field: 'deliveryAddress'
    },
    {
      field: 'cod',
      headerName: 'COD'
    },
    {
      field: 'remarks'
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
              onClick={() => setCodAssignIdForUpdate(row?.id)}>
              <i className="fas fa-edit"></i>
            </button>
            <button
              onClick={() => handleCodAssignDelete(row?.id)}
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

  //#region Assign Inquiry to COD Mutations
  const { mutate: codAssignCreateMutation, isLoading: codAssignCreateLoading } =
    useCodCreate({
      endpoint: '/api/CodAssign/Add',
      onSuccess: () => {
        allCodAssignRefetch();
        reset();
      }
    });

  const { mutate: codAssignUpdateMutation, isLoading: codAssignUpdateLoading } =
    useCodUpdate({
      endpoint: '/api/CodAssign/Update',
      onSuccess: () => {
        reset();
        setCodAssignIdForUpdate(null);
        allCodAssignRefetch();
      }
    });

  const { mutate: codAssignDeleteMutation } = useCodDelete({
    endpoint: '/api/CodAssign/Delete',
    onSuccess: () => {
      allCodAssignRefetch();
    }
  });

  const handleFormSubmit = (data) => {
    if (codAssignIdForUpdate) {
      data['id'] = codAssignIdForUpdate;
      codAssignUpdateMutation(data);
    } else {
      codAssignCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setCodAssignIdForUpdate(null);
    reset();
  };

  const handleCodAssignDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    codAssignDeleteMutation(id);
  };

  //#endregion

  return (
    <div>
      <PageTitle
        activeMenu="Assign Inquiry to COD"
        motherMenu="Configuration"
      />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">
            {!codAssignForUpdate?.id ? 'Add' : 'Update'} Assign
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
              onUpdateReset={() => setFormValues(codAssignForUpdate)}
              isUpdating={!!codAssignForUpdate?.id}
              isLoading={codAssignCreateLoading || codAssignUpdateLoading}
            />
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">Assign Inquiry to COD List</h4>
            <div className="d-flex gap-2 align-items-center">
              <TableSearchBar placeholderText="Request ID" />
            </div>
          </div>
        </div>

        <div className="card-body">
          <CustomTable
            columns={tableColumns}
            data={allCodAssign?.data}
            tableLoading={allCodAssignLoading}
          />

          <TablePagination
            totalPages={allCodAssign?.totalPages}
            totalRecords={allCodAssign?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default CodAssignInquiry;
