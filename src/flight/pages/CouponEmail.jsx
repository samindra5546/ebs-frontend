import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode as FlightComponentCode } from '../../constants/PermissionComponentCode';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateEmail } from '../../utilities/validationUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import CouponEmailUploadModal from '../components/Flight/Coupon/CouponEmailUploadModal';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

const CouponEmail = () => {
  const { id: couponId } = useParams();
  console.log(couponId);
  const inputFormRef = useRef(null);
  const [numberId, setNumberId] = useState('');
  const [show, setShow] = useState(false);
  const { page, size, searchParam } = useUrlPagination();

  //getting all data
  const {
    data: { data: emails = {} } = {},
    isLoading: emailLoading,
    refetch
  } = useQuery([
    `/api/BankBinInfo/GetAll?bin=${searchParam}&PageNumber=${page}&PageSize=${size}`
  ]);

  //getting single bank info data
  const { refetch: singleRefetch } = useQuery(
    [`/api/BankBinInfo/Get/${numberId}`],
    {
      enabled: !!numberId,
      onSuccess: ({ data = {} }) => {
        reset();
        setFormValues(data);
      },
      onError: (response) => {
        setNumberId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // POST Request
  const { isLoading: addEmailLoading, mutate: addEmailMutate } =
    useFlightCreate({
      endpoint: '/api/BankBinInfo/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    });
  // PUT Request
  const { isLoading: emailUpdateLoading, mutate: emailUpdateMutate } =
    useFlightUpdate({
      endpoint: '/api/BankBinInfo/Update',
      isMultiPart: true,
      onSuccess: () => {
        setNumberId('');
        refetch();
        reset();
      }
    });

  //bank info create schema
  const emailSchema = yup
    .object()
    .shape({
      email: validateEmail().required('Email is required')
    })
    .required();

  // hook form
  const { handleSubmit, setValue, setFocus, control, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(emailSchema)
  });

  const handleFormSubmit = (data) => {
    if (!numberId) {
      addEmailMutate(data);
    } else {
      data['id'] = numberId;
      emailUpdateMutate(data);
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
      name: 'email',
      required: true
    }
  ];

  const deleteHandler = (id) => {
    console.log(id);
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
      field: 'email'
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
                disabled={numberId === row?.id}
                onClick={() => setNumberId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={FlightComponentCode?.Delete}>
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  deleteHandler(row?.id);
                }}>
                <i className="fa fa-trash"></i>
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
      <PageTitle activeMenu="Coupon Email" motherMenu="Coupon" isBack />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={FlightComponentCode.Add}
            updateComponentCode={FlightComponentCode.Update}
            isUpdating={!!numberId}>
            <div className="card">
              <div className="card-header flex justify-between">
                <h4 className="card-title">
                  {numberId ? 'Update' : 'Create'} Email
                </h4>
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={() => setShow(true)}>
                  + Upload
                </button>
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
                        setNumberId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={numberId}
                      isLoading={addEmailLoading || emailUpdateLoading}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper componentCode={FlightComponentCode.View}>
            <div className="card">
              <div className="card-header d-block">
                <div className="d-flex justify-content-between gap-2">
                  <h4 className="card-title">Emails List</h4>
                  <div className="d-flex gap-2 align-items-center">
                    <TableSearchBar placeholderText="Email" />
                  </div>
                </div>
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={emails?.data}
                  tableLoading={emailLoading}
                />

                <TablePagination
                  totalPages={emails?.totalPages}
                  totalRecords={emails?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
      <CouponEmailUploadModal
        show={show}
        handleClose={() => setShow(false)}
        refetch={refetch}
      />
    </div>
  );
};

export default CouponEmail;
