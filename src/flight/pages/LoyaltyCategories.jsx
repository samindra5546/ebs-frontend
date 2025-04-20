import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import * as yup from 'yup';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { scrollToForm } from '../../utilities/helperUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const LoyaltyCategories = () => {
  const [loyaltyCategoryId, setLoyaltyCategoryId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Category name required')
        .max(200, 'Category name should be less than 200 characters')
    })
    .required();
  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(schema);

  const formInputs = [
    {
      name: 'from',
      label: 'Spend Amount From',
      required: true
    },
    {
      name: 'to',
      label: 'Spend Amount To',
      required: true
    },
    {
      name: 'categoryName',
      required: true
    },
    {
      name: 'expiryTime',
      required: true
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

  const {
    data: { data: allLoyaltyCategories = {} } = {},
    isLoading: allLoyaltyCategoriesLoading,
    refetch: allLoyaltyCategoriesRefetch
  } = useQuery(
    [
      `/api/Organization/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { data: { data: loyaltyDataForUpdate = {} } = {} } = useQuery(
    [`/api/Organization/Get/${loyaltyCategoryId}`],
    {
      enabled: !!loyaltyCategoryId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setLoyaltyCategoryId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'from',
      headerName: 'Spend Amount From'
    },
    {
      field: 'to',
      headerName: 'SPend Amount To'
    },
    {
      field: 'loyaltyPoint'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            {/* <PermissionWrapper componentCode={AdminComponentCode.Update}> */}
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Edit"
              disabled={loyaltyCategoryId === row?.id}
              onClick={() => setLoyaltyCategoryId(row)}>
              <i className="fas fa-edit"></i>
            </button>
            {/* </PermissionWrapper> */}
            {/* <PermissionWrapper componentCode={AdminComponentCode.Delete}> */}
            <button
              onClick={() => handleDelete(row?.id)}
              className="btn btn-danger shadow btn-xs sharp"
              title="Delete">
              <i className="fas fa-trash"></i>
            </button>
            {/* </PermissionWrapper> */}
          </div>
        );
      }
    }
  ];
  //#endregion

  //#region Organization Mutations
  const {
    mutate: loyaltyPointCreateMutation,
    isLoading: loyaltyPointCreateLoading
  } = useFlightCreate({
    endpoint: '/api/Organization/Add',
    onSuccess: () => {
      allLoyaltyCategoriesRefetch();
      reset();
    }
  });

  const {
    mutate: loyaltyPointUpdateMutation,
    isLoading: loyaltyPointUpdateLoading
  } = useFlightUpdate({
    endpoint: '/api/Organization/Update',
    onSuccess: () => {
      reset();
      setLoyaltyCategoryId(null);
      allLoyaltyCategoriesRefetch();
    }
  });

  const { mutate: deleteMutation } = useFlightDelete({
    endpoint: '/api/Organization/Delete',
    onSuccess: () => {
      allLoyaltyCategoriesRefetch();
    }
  });

  const handleFormSubmit = (data) => {
    if (loyaltyCategoryId) {
      data['id'] = loyaltyCategoryId;
      loyaltyPointUpdateMutation(data);
    } else {
      loyaltyPointCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setLoyaltyCategoryId(null);
    reset();
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    handleFormReset();
  };

  return (
    <div>
      <PageTitle activeMenu="Loyalty Category" motherMenu="Discount Setup" />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">
            {loyaltyCategoryId ? 'Update' : 'Create'} Loyalty Category
          </h4>
        </div>
        <div className="card-body">
          <form
            onSubmit={handleSubmit(handleFormSubmit)}
            id="loyalty-point-form">
            <SimpleFormBuilder control={control} formInputs={formInputs} />
            <SimpleFormActions
              onFormReset={handleFormReset}
              onUpdateReset={() => setFormValues(loyaltyDataForUpdate)}
              isUpdating={!!loyaltyCategoryId}
              isLoading={loyaltyPointCreateLoading || loyaltyPointUpdateLoading}
            />
          </form>
        </div>
      </div>

      {/* <PermissionWrapper componentCode={AdminComponentCode.View}> */}
      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">Loyalty Categories List</h4>
            <div className="d-flex gap-2 align-items-center">
              <TableSearchBar placeholderText="Name" />
            </div>
          </div>
        </div>

        <div className="card-body">
          <SimpleTableBuilder
            columns={tableColumns}
            data={allLoyaltyCategories?.data}
            tableLoading={allLoyaltyCategoriesLoading}
          />

          <TablePagination
            totalPages={allLoyaltyCategories?.totalPages}
            totalRecords={allLoyaltyCategories?.totalRecords}
          />
        </div>
      </div>
      {/* </PermissionWrapper> */}
    </div>
  );
};

export default LoyaltyCategories;

