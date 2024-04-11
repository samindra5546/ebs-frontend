import React from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { useFieldArray, useForm, Controller } from 'react-hook-form';
import { Table, Button } from 'react-bootstrap';
import Select from 'react-select';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useNavigate } from 'react-router-dom';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';

import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';

const VoucherTypeParticularMapCreate = () => {
  const navigate = useNavigate();

  const { VOUCHER_TYPE_PARTICULAR, INTEGRATION_TITLE_TXT } =
    BREADCRUMB_TEXT.otaIntegration;

  const voucherTypeParticularItemSchema = yup.object().shape({
    voucherParticularId: yup
      .string()
      .trim()
      .required('Select a voucher particular'),
    transactionType: yup.string().trim().required('Select a transaction type')
  });

  const voucherTypeParticularSchema = yup
    .object({
      operationId: yup.string().trim().required('Select an operation'),
      voucherTypeId: yup.string().trim().required('Select a voucher type'),
      voucherParticularListDtos: yup
        .array()
        .of(voucherTypeParticularItemSchema)
        .required()
    })
    .required();

  // form hook
  const {
    control,
    handleSubmit,
    // setValue,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(voucherTypeParticularSchema),
    defaultValues: {
      voucherTypeId: '',
      operationId: '',
      voucherParticularListDtos: [
        {
          voucherParticularId: '',
          transactionType: ''
        }
      ]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'voucherParticularListDtos'
  });

  // Get operation dropdown list
  const { data: operationDropdownList } = useGET(API.DROPDOWN_OPERATION);
  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  // Get voucher type dropdown list
  const { data: voucherTypeDropdownList } = useGET(
    `${API.DROPDOWN_VOUCHER_TYPE}/?operationId=${watch('operationId') ?? ''}`
  );
  const VoucherTypeOptions =
    voucherTypeDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  // Get voucher particular dropdown list
  const { data: voucherParticularDropdownList } = useGET(
    API.DROPDOWN_VOUCHER_PARTICULAR
  );
  const ParticularTypeOptions =
    voucherParticularDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  const TransactionTypeOption = [
    {
      name: 'Adjustment',
      id: 0
    },
    {
      name: 'Debit',
      id: 1
    },
    {
      name: 'Credit',
      id: 2
    }
  ];

  const fnClear = () => {
    reset();
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    fnClear();
    navigate(-1);
  };

  const onSubmit = (data) => {
    // console.log(data);
    mutate(data);
  };

  //Create Bank Branch
  const addEndPint = API.ADD_VOUCHER_TYPE_PARTICULAR;
  const { mutate, isLoading } = usePost(addEndPint, onSuccess);

  return (
    <>
      <PageTitle
        motherMenu={`${INTEGRATION_TITLE_TXT}`}
        activeMenu={VOUCHER_TYPE_PARTICULAR}
        isBack
        subMenus={['Create']}
      />

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)}>
            <>
              <div className="row p-2">
                <div className="col-6">
                  <div className="form-group row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-operationId">
                      Select Operation
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-12">
                      <Controller
                        control={control}
                        name="operationId"
                        defaultValue={null}
                        render={({ field: { onChange, value, ref } }) => {
                          const selectedOpn = OperationOptions?.find(
                            (e) => value === e?.id
                          );

                          return (
                            <Select
                              inputRef={ref}
                              inputId="val-operationId"
                              options={OperationOptions}
                              getOptionLabel={(option) => option?.name}
                              getOptionValue={(option) => option?.id}
                              onChange={(e) => onChange(e.id)}
                              value={selectedOpn ?? null}
                              classNamePrefix="select"
                              placeholder="Select one"
                              style={{
                                lineHeight: '35px',
                                color: '#7e7e7e',
                                paddingLeft: ' 15px'
                              }}
                            />
                          );
                        }}
                      />
                      {errors && (
                        <p className="text-danger m-0">
                          {errors?.operationId?.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="col-6">
                  <div className="form-group row">
                    <label
                      className="col-lg-12 col-form-label"
                      htmlFor="val-voucherTypeId">
                      Select Voucher Type
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-12">
                      <Controller
                        control={control}
                        name="voucherTypeId"
                        defaultValue={null}
                        render={({ field: { onChange, value, ref } }) => {
                          const selectedOpn = VoucherTypeOptions?.find(
                            (e) => value === e?.id
                          );

                          return (
                            <Select
                              inputRef={ref}
                              inputId="val-voucherTypeId"
                              options={VoucherTypeOptions}
                              getOptionLabel={(option) => option?.name}
                              getOptionValue={(option) => option?.id}
                              onChange={(e) => onChange(e.id)}
                              value={selectedOpn ?? null}
                              classNamePrefix="select"
                              placeholder="Select one"
                              style={{
                                lineHeight: '35px',
                                color: '#7e7e7e',
                                paddingLeft: ' 15px'
                              }}
                            />
                          );
                        }}
                      />
                      {errors && (
                        <p className="text-danger m-0">
                          {errors?.voucherTypeId?.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="row ps-4 mt-3">
                <Table
                  responsive
                  className="primary-table-bordered table-bordered row">
                  <thead className="thead-primary">
                    <tr className="row bg-primary">
                      <th className="col-md-1">SL</th>
                      <th className="col-md-5">Particular </th>
                      <th className="col-md-5">Transaction Type</th>
                      <th className="col-md-1"></th>
                    </tr>
                  </thead>
                </Table>

                <div className="row">
                  {fields.map((item, index) => {
                    return (
                      <div key={item.id} className="row mt-2">
                        {/* ----------------- SL ----------------- */}
                        <div className="col-md-1">
                          <div className="form-group row">
                            <div
                              className="col-lg-12"
                              style={{ fontSize: '1rem' }}>
                              {index + 1}
                            </div>
                          </div>
                        </div>

                        {/* ----------------- Particular ----------------- */}
                        <div className="col-md-5">
                          <div className="form-group row">
                            {/* <label
                        className="col-lg-12 col-form-label"
                        htmlFor="val-voucherParticularId">
                        Select Particular
                        <span className="text-danger">&nbsp;*</span>
                      </label> */}
                            <div className="col-lg-12">
                              <Controller
                                control={control}
                                name={`voucherParticularListDtos[${index}].voucherParticularId`}
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedOpn =
                                    ParticularTypeOptions?.find(
                                      (e) => value === e?.id
                                    );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      inputId={`val-voucherParticularId-${index}`}
                                      options={ParticularTypeOptions}
                                      getOptionLabel={(option) => option?.name}
                                      getOptionValue={(option) => option?.id}
                                      onChange={(e) => onChange(e.id)}
                                      value={selectedOpn ?? null}
                                      classNamePrefix="select"
                                      placeholder="Select one"
                                      style={{
                                        lineHeight: '35px',
                                        color: '#7e7e7e',
                                        paddingLeft: ' 15px'
                                      }}
                                    />
                                  );
                                }}
                              />
                              {errors &&
                                errors.voucherParticularListDtos &&
                                errors.voucherParticularListDtos[index] && (
                                  <p className="text-danger m-0">
                                    {
                                      errors?.voucherParticularListDtos[index]
                                        ?.voucherParticularId?.message
                                    }
                                  </p>
                                )}
                            </div>
                          </div>
                        </div>

                        {/* ----------------- Transaction Type ----------------- */}
                        <div className="col-md-5">
                          <div className="form-group row">
                            {/* <label
                        className="col-lg-12 col-form-label"
                        htmlFor="val-transactionType">
                        Transaction Type
                        <span className="text-danger">&nbsp;*</span>
                      </label> */}
                            <div className="col-lg-12">
                              <Controller
                                control={control}
                                name={`voucherParticularListDtos[${index}].transactionType`}
                                defaultValue={null}
                                render={({
                                  field: { onChange, value, ref }
                                }) => {
                                  const selectedOpn =
                                    TransactionTypeOption?.find(
                                      (e) => value === e?.id
                                    );

                                  return (
                                    <Select
                                      inputRef={ref}
                                      inputId={`val-transactionType-${index}`}
                                      options={TransactionTypeOption}
                                      getOptionLabel={(option) => option?.name}
                                      getOptionValue={(option) => option?.id}
                                      onChange={(e) => onChange(e.id)}
                                      value={selectedOpn ?? null}
                                      classNamePrefix="select"
                                      placeholder="Select one"
                                      style={{
                                        lineHeight: '35px',
                                        color: '#7e7e7e',
                                        paddingLeft: ' 15px'
                                      }}
                                    />
                                  );
                                }}
                              />
                              {errors &&
                                errors.voucherParticularListDtos &&
                                errors.voucherParticularListDtos[index] && (
                                  <p className="text-danger m-0">
                                    {
                                      errors?.voucherParticularListDtos[index]
                                        ?.transactionType?.message
                                    }
                                  </p>
                                )}
                            </div>
                          </div>
                        </div>

                        <div className="col-md-1">
                          <div
                          // className={`${styles.removeBtnPositionStyle} position-absolute`}
                          >
                            <Button
                              onClick={() => remove(index)}
                              style={{
                                justifyContent: 'center',
                                alignItems: 'center',
                                display: 'flex'
                              }}
                              variant="none"
                              disabled={fields.length < 2}>
                              <MdRemoveCircle
                                style={{
                                  fontSize: '30px',
                                  color: fields.length < 2 ? 'gray' : 'red'
                                }}
                              />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="row mt-2 ">
                  {/* <div > */}
                  <div
                    // className={`${styles.createBtnPositionStyle} position-absolute`}

                    className="d-flex justify-content-end">
                    <Button
                      type="button"
                      style={{
                        justifyContent: 'center',
                        alignItems: 'center',
                        display: 'flex',
                        border: '1px solid green'
                      }}
                      variant="none"
                      onClick={() => {
                        append({
                          voucherParticularId: '',
                          transactionType: ''
                        });
                      }}>
                      <MdAddCircle
                        style={{
                          width: '30px',
                          height: '30px',
                          color: 'green'
                        }}
                      />
                    </Button>
                  </div>
                  {/* </div> */}
                </div>
              </div>

              <div className="row">
                <div className="d-flex justify-content-center gap-3 mt-4">
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={fnClear}
                    disabled={isLoading}>
                    Reset
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isLoading}>
                    Save
                  </button>
                </div>
              </div>
            </>
          </form>
        </div>
      </div>
    </>
  );
};

export default VoucherTypeParticularMapCreate;

{
  /* <div className="row">
              <Table
                responsive
                className="primary-table-bordered table-bordered row">
                <thead className="thead-primary">
                  <tr className="row bg-primary">
                    <th className="" style={{ maxWidth: '3rem' }}>
                      SL
                    </th>
                    <th>Particular </th>
                    <th>Transaction Type</th>
                  </tr>
                </thead>
              </Table>
            </div> */
}

