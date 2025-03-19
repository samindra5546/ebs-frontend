import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import people from '../../../../../src/images/contacts/5.jpg';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import FormInputLabel from '../../../../common/components/FormComponents/FormInputLabel';
import TextAreaInputController from '../../../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { CrmComponentCode } from '../../../../constants/PermissionComponentCode';
import TablePagination from '../../../../flight/components/Common/TableComponents/TablePagination';
import CustomLoading from '../../../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { notifyError } from '../../../../flight/components/SharedLayouts/Toaster';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import useCrmCreate from '../../../hooks/useCrmCreate';

const CRMSupportResponse = () => {
  const { id } = useParams();
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const schema = yup
    .object()
    .shape({
      content: yup
        .string()
        .trim()
        .max(5000, 'Max character limit is 5000')
        .required('Support Response is required'),
      attachmentFile: yup.lazy((value) => {
        if (value && typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              if (!value || value.length === 0) return true;
              return value[0]?.size <= 2097152;
            })
            .test(
              'fileFormat',
              'Only Image and PDF format is accepted',
              (value) => {
                if (!value || value.length === 0) return true;
                return [
                  'application/pdf',
                  'image/jpeg',
                  'image/png',
                  'image/jpg',
                  'image/svg',
                  'image/webp'
                ].includes(value[0]?.type);
              }
            );
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  const {
    control,
    reset,
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  const {
    isLoading,
    data: { data: supportResponseData = {} } = {},
    refetch
  } = useQuery(
    [
      `/api/SupportResponse/GetAll?SupportId=${id}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      enabled: Boolean(id),
      onSuccess: ({ data }) => {
        rollbackPageByRecords(data);
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const { mutate: addMutate, isLoading: isLoadingCreate } = useCrmCreate({
    endpoint: '/api/SupportResponse/Add',
    isMultiPart: true,
    onSuccess: () => {
      reset();
      refetch();
    }
  });

  const onSubmit = (data) => {
    const payload = {
      supportId: id,
      attachmentFile: data?.attachmentFile[0],
      content: data?.content
    };
    addMutate(payload);
  };

  const renderResponseData = () => {
    if (isLoading) return <CustomLoading />;
    if (
      supportResponseData?.data?.length <= 0 ||
      !supportResponseData?.data?.length
    )
      return (
        <div className="alert alert-warning text-center py-4" role="alert">
          No Data Found!
        </div>
      );

    return supportResponseData?.data?.map((data, i) => (
      <div key={i + 1}>
        <div
          className={`d-flex gap-4 my-3 p-2 rounded bg-light ${
            data?.isAdminUser ? 'justify-content-start' : 'justify-content-end'
          } align-items-start`}>
          {data?.isAdminUser ? (
            <>
              <div className="d-flex align-items-center" style={{ width: 50 }}>
                <img
                  src={people}
                  alt=""
                  width={50}
                  className="rounded-circle"
                />
              </div>
              <div className="flex-grow-1">
                <p className="text-justify fs-5">{data?.content}</p>
                <p>
                  {data?.userName && data?.userName + ' | '}
                  {prettyDateTime(data?.sentAt, true)}
                </p>
              </div>
              <div style={{ width: 50 }}></div>
            </>
          ) : (
            <>
              <div style={{ width: 50 }}></div>
              <div className="flex-grow-1">
                <p className="text-justify fs-5 text-end">{data?.content}</p>
                <p className="text-end">
                  {data?.userName && data?.userName + ' | '}
                  {prettyDateTime(data?.sentAt, true)}
                </p>
              </div>
              <div className="d-flex align-items-center" style={{ width: 50 }}>
                <img
                  src={people}
                  alt=""
                  width={50}
                  className="rounded-circle"
                />
              </div>
            </>
          )}
        </div>
      </div>
    ));
  };

  return (
    <div>
      <PageTitle
        activeMenu="Support Response"
        motherMenu="All Support"
        isBack
      />

      <PermissionWrapper componentCode={CrmComponentCode.AddSupportResponse}>
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Support Response</h4>
          </div>
          <div className="card-body">
            <form
              className="row col-xl-8  form-group"
              onSubmit={handleSubmit(onSubmit)}>
              <div className="form-group mb-3 row">
                <div className="col-lg-4">
                  <FormInputLabel
                    required
                    inputName="content"
                    label="Support Response"
                  />
                </div>
                <div className="col-lg-6">
                  <TextAreaInputController
                    placeholder={'Enter Your Support Response'}
                    control={control}
                    rowNumber={3}
                    name="content"
                  />
                </div>
              </div>
              <div className="form-group mb-3 row">
                <div className="col-lg-4">
                  <FormInputLabel
                    inputName="attachmentFile"
                    label="Support Document"
                  />
                </div>
                <div className="col-lg-6">
                  <input
                    className="form-control"
                    {...register('attachmentFile')}
                    name="attachmentFile"
                    type="file"
                  />
                  {errors?.attachmentFile?.message && (
                    <p className="text-danger">
                      {errors?.attachmentFile?.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="row">
                <div className="col-lg-4"></div>
                <div className={'col-lg-2 px-0 ms-3'}>
                  <button
                    type="submit"
                    className="btn btn-primary w-100"
                    disabled={isLoadingCreate}>
                    Send
                  </button>
                </div>
                <div className={'col-lg-2 px-1 ms-1'}>
                  <button
                    type="reset"
                    className="btn btn-danger w-100"
                    onClick={() => reset()}>
                    Reset
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </PermissionWrapper>

      <PermissionWrapper componentCode={CrmComponentCode.ViewSupportResponse}>
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Support Response View</h4>
          </div>
          <div className="card-body">
            {renderResponseData()}

            {!!supportResponseData?.data?.length && (
              <TablePagination
                totalPages={supportResponseData?.totalPages}
                totalRecords={supportResponseData?.totalRecords}
              />
            )}
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default CRMSupportResponse;
