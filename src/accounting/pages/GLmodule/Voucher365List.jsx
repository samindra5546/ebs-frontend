import React, { useState } from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import CommonInputFields from '../../components/common/CommonInputFields';
import { Button, Col, Row } from 'react-bootstrap';
import { FORM_TEXTS } from '../../utils/formText';

import '../../components/GLmodule/Helpers365/__common_styles_365.css';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import useAccessPermission from '../../hooks/useAccessPermission';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import formatDate from '../../utils/formatDate';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import usePost from '../../hooks/use-post.hook';
import {
  notifyError,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import errorMessageHandler from '../../hooks/errorMessageHandler';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import DataTable from '../../components/common/DataTable/DataTable';
import amountFormatter from '../../utils/other-text';
import { formatDateWithMonth } from '../../utilities/acc_dateFormatter';
import { MdDelete, MdLocalPostOffice } from 'react-icons/md';

const Voucher365List = () => {
  const initialValue = {
    fromDate: formatDate(new Date()),
    toDate: formatDate(new Date())
  };

  const { SUBMIT, CLEAR } = FORM_TEXTS;
  const [searchLayout, setSearchLayout] = useState(false);
  const [param, setParam] = useState(initialValue);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const [isAllChecked, setIsAllChecked] = useState(false);
  const [postData, setPostData] = useState([]);

  const uncheckCheckbox = () => {
    setIsAllChecked(false);
    setPostData([]);
  };

  const { data: { data: usersData = [] } = {} } = useGET(
    API.GetDropdownForUsers
  );

  const {
    data: dataFromAPI,
    isLoading,
    refetch
  } = useGET(
    `/api/Transaction/GetAllBatchCode`,
    { ...param, pageNumber: page, pageSize: size },
    !!Object.keys(param)?.length > 0
  );

  const batchList = dataFromAPI?.data;

  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  // const { hasPermission: hasBulkDeletePermission } = useAccessPermission(
  //   AccountingComponentCode.TransactionsBulkDelete
  // );

  // const { hasPermission: hasBulkPostingPermission } = useAccessPermission(
  //   AccountingComponentCode.TransactionsBulkPost
  // );

  // const { hasPermission: hasAllExportPermission } = useAccessPermission(
  //   AccountingComponentCode.ExportAllTransactions
  // );
  // const { hasPermission: hasPostedExportPermission } = useAccessPermission(
  //   AccountingComponentCode.ExportPostedTransactions
  // );

  const {
    handleSubmit,
    setValue,
    getValues,
    reset,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(
      yup
        .object({
          fromDate: yup.string().required('From Date is Required'),
          toDate: yup.string().required('To Date is Required')
        })
        .test(
          'dateValidation',
          '"From Date" is greater than "To Date"',
          (values) => !(new Date(values.fromDate) > new Date(values.toDate))
        )
    ),
    defaultValues: initialValue
  });

  const filterFields = [
    {
      type: 'text',
      name: 'batchCode',
      label: 'Batch Code',
      placeholder: 'Enter Batch Code'
    },
    {
      type: 'searchableDropdown',
      name: 'createdUserId',
      label: 'User',
      options: usersData?.length > 0 ? usersData : []
      // placeholder: 'Enter Document No.'
    },
    // {
    //   type: 'searchableMultiselectDropdown',
    //   name: 'voucherCategoryIds',
    //   label: 'Document Type',
    //   options: voucherTypeDropDown
    // },
    {
      type: 'text',
      name: 'batchReference',
      label: 'Reference',
      placeholder: 'Enter Reference'
    },
    {
      label: 'From Date',
      name: 'fromDate',
      type: 'datePicker',
      required: true
    },
    {
      label: 'To Date',
      name: 'toDate',
      type: 'datePicker',
      required: true
    }
  ];

  const onSubmit = (data) => {
    const formData = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate)
    };

    setParam(formData);
  };

  const handleReset = () => reset();

  const { mutate: handleBulkDelete, isLoading: bulkDeleteLoading } = usePost(
    API.BulkDelete,
    (msg) => {
      notifySuccess(msg);
      // setPostData([]);
      uncheckCheckbox();
      refetch();
    },
    errorMessageHandler
  );

  const handleBulkDeleteTransaction = async () => {
    if (!postData?.length) {
      notifyError('At least one transaction must be selected!');
      return;
    }

    const formData = data.data.data
      .filter((item) =>
        postData.some((post) => post.transNo === item.documentNumber)
      )
      .map((item) => item.id);
    // console.log(formData);

    const confirmation = await checkForConfirmation({
      msg: 'You want to permanently delete these vouchers? This action cannot be undone',
      isWarning: true
    });
    if (confirmation) handleBulkDelete(formData);
  };

  // function isUserAllowedToDelete() {
  //   const params = new URLSearchParams(searchValues);
  //   const userId = params.get('userId');
  //   return userData?.id === Number(userId);
  // }

  // const handleBulkPosting = async () => {
  //   if (!postData?.length) {
  //     notifyError('At least one transaction must be selected!');
  //     return;
  //   }

  //   const confirmation = await checkForConfirmation({
  //     msg: 'Do you really want to post the selected Vouchers?',
  //     isWarning: true
  //   });

  //   if (confirmation) invoicePostMutate(postData);
  // };

  // const handleDelete = (item) => {
  //   let id = item?.id;
  //   if (id) {
  //     deleteConfirmation({
  //       text: 'You want to permanently delete this batch? This action cannot be undone'
  //     }).then((result) => {
  //       if (result.isConfirmed) {
  //         handleBulkDelete([id]);
  //       }
  //     });
  //   }
  // };

  const columns = [
    {
      header: 'SL',
      accessorKey: 'sl',
      size: 50,
      cell: ({ row }) => row.index + 1 + size * (page - 1),
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false
    },
    { header: 'Batch Number', accessorKey: 'batchCode' },
    { header: 'Additional Notes', accessorKey: 'additionalNotes' },
    {
      header: 'Total Amount',
      accessorKey: 'batchAmount',
      cell: ({ getValue }) => amountFormatter(getValue()),
      meta: {
        align: 'right'
      }
    },
    { header: 'Entry By', accessorKey: 'createdUser' },
    {
      header: 'Entry Date',
      accessorKey: 'createdData',
      cell: ({ getValue }) => formatDateWithMonth(getValue()),
      filterFn: 'dateFilter'
    },
    { header: 'Reference', accessorKey: 'batchReference' },
    {
      header: 'No of Txn',
      accessorKey: 'totalTransaction',
      enableGlobalFilter: false,
      enableColumnFilter: false,
      meta: {
        align: 'center'
      }
    },
    {
      header: 'Unposted',
      accessorKey: 'unPostedCount',
      enableGlobalFilter: false,
      enableColumnFilter: false,
      meta: {
        align: 'center'
      }
    },
    {
      header: 'Posted',
      accessorKey: 'postedCount',
      enableGlobalFilter: false,
      enableColumnFilter: false,
      meta: {
        align: 'center'
      }
    }
  ];

  return (
    <>
      <AccPageTitle activeMenu={'Voucher Batch List'} motherMenu={'Voucher'} />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Voucher List'}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              // handleExport={handleExport}
              // enableExport={isDownloadable && !searchLayout}
              // excelIsLoading={excelLoading}
              // handleAdd={handleAddBtn}
              disabledFilter={!hasViewPermission}
              disabledAdd={true}
              // disabledAdd={!hasAddPermission}
            />

            {/* ----------- filter form --------------*/}
            {searchLayout && hasViewPermission && (
              <form
                className="form-valid p-3"
                // style={{ border: '1px solid red' }}
                onSubmit={handleSubmit(onSubmit)}>
                <Row className="g-2">
                  {filterFields?.map((field) => (
                    <Col
                      key={field?.name}
                      xs={12}
                      sm={12}
                      lg={6}
                      xl={4}
                      xxl={4}>
                      <CommonInputFields
                        control={control}
                        type={field?.type}
                        name={field?.name}
                        label={field?.label}
                        placeholder={field?.placeholder}
                        required={field?.required}
                        errors={errors}
                        {...(field?.type === 'searchableDropdown' && {
                          labelKey: field?.dataLabel,
                          valueKey: field?.dataValue,
                          options: field?.options,
                          isClearable: true
                        })}
                        {...(field?.type ===
                          'searchableMultiselectDropdown' && {
                          options: field?.options
                        })}
                        {...(field?.type === 'datePicker' && {
                          canEdit: true
                        })}
                      />
                    </Col>
                  ))}
                </Row>

                {/* --- Error Message --- */}
                {errors?.['']?.message && (
                  <p className="text-danger m-0 pb-2 text-center">
                    {errors?.['']?.message}
                  </p>
                )}

                {/* --- Action Buttons --- */}
                <div className="col-xl-12 form-group">
                  <div className="d-flex align-items-center flex-wrap gap-2 justify-content-center">
                    <button
                      type="reset"
                      className="btn btn-danger px-3"
                      onClick={handleReset}>
                      {CLEAR}
                    </button>

                    <button type="submit" className="btn btn-primary px-3">
                      {SUBMIT}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* ------------ data table ---------------- */}

            <div className="p-3">
              {hasViewPermission ? (
                <div>
                  <div
                    className="d-flex justify-content-end mb-2"
                    style={{
                      // border: '1px solid red',
                      gap: '5rem',
                      paddingRight: '0.25rem'
                    }}>
                    {/* {key === unPostedTab && hasBulkDeletePermission && ( */}
                    <Button
                      // disabled={!isUserAllowedToDelete()}
                      size="lg"
                      variant="danger"
                      className="d-flex align-items-center justify-content-center gap-1"
                      // onClick={handleBulkDeleteTransaction}
                    >
                      <strong>Delete</strong>
                      <MdDelete color="white" />
                      <strong style={{ fontSize: '0.825rem' }}>
                        100
                        {/* {postData?.length > 0 ? `[${postData?.length}]` : ''} */}
                      </strong>
                    </Button>
                    {/* )} */}

                    {/* {/* {key === unPostedTab && hasBulkPostingPermission && ( */}
                    <Button
                      // disabled={invoicePostLoading}
                      size="lg"
                      variant="primary"
                      className={
                        'd-flex align-items-center justify-content-center gap-1'
                      }
                      // onClick={handleBulkPosting}
                    >
                      <strong>Post</strong>
                      <MdLocalPostOffice color="white" />
                      <strong style={{ fontSize: '0.825rem' }}>
                        20
                        {/* {postData?.length > 0 ? `[${postData?.length}]` : ''} */}
                      </strong>
                    </Button>
                    {/* )} */}
                  </div>

                  <DataTable
                    columns={columns}
                    data={batchList?.data ?? []}
                    page={page}
                    size={size}
                    setPage={setPage}
                    setSize={setSize}
                    isLoading={isLoading}
                    totalPages={batchList?.totalPages}
                    totalRecords={batchList?.totalRecords}
                    // actionIcons={actionIcons}
                    isHeaderSticky={true}
                    footerRows={[
                      {
                        additionalNotes: 'Grand Total: ',
                        batchAmount: amountFormatter(
                          batchList?.data?.reduce(
                            (sum, item) =>
                              (sum = sum + parseFloat(item?.batchAmount)),
                            0
                          )
                        )
                      }
                    ]}
                  />
                </div>
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Voucher365List;

