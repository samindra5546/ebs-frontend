// --- third-party packages ---
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BsEye } from 'react-icons/bs';
import {
  MdDelete
  //  MdLocalPostOffice
} from 'react-icons/md';
import { useNavigate, useLocation } from 'react-router-dom';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import { formatDateWithMonth } from '@accounting/utilities/acc_dateFormatter';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import { FORM_TEXTS } from '@accounting/utils/formText';
import amountFormatter, {
  checkForConfirmation
} from '@accounting/utils/other-text';
// import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { useUserContext } from '@/context/UserProvider';
import { getLastWeekDate } from '@/utilities/dateFormatter';
import '@accounting/components/GLmodule/Helpers365/__common_styles_365.css';

const Voucher365List = () => {
  const initialValue = {
    fromDate: getLastWeekDate(),
    toDate: formatDate(new Date()),
    batchCode: '',
    createdUserId: '',
    batchReference: ''
  };

  const filterObject = (obj = {}) => {
    if (isEmptyObject(obj)) return {};

    const objectWithNonEmptyProp = Object.fromEntries(
      Object.entries(obj).filter(([, value]) => Boolean(value))
    );
    return objectWithNonEmptyProp;
  };

  const { userData, isActionValidForUser } = useUserContext();
  const { state } = useLocation();
  const navigate = useNavigate();

  // Filters sent from another module's page (e.g. a revenue log's batch code),
  // plus the way back to it. Empty / not deep when opened any other way.
  const {
    myFilters: incomingFilters,
    isDeepNavigation,
    goBack
  } = useReportNavigation('batchVoucherListFilter');
  // Only offer a way back the user is allowed to open.
  const canGoBack =
    isDeepNavigation && isActionValidForUser(state?.goBackRoute?.at(-1));
  // Handed on to the pages opened from here, which send it back when they
  // return to this list, so the back arrow above survives that round trip.
  const carryNavigation = state?.allFilters
    ? {
        allFilters: state.allFilters,
        stepCounter: state.stepCounter,
        goBackRoute: state.goBackRoute
      }
    : null;

  const { SUBMIT, CLEAR } = FORM_TEXTS;
  const [searchLayout, setSearchLayout] = useState(false);

  const navigationData = state?.searchParams ?? incomingFilters;
  const cleanedNavigationData = filterObject(navigationData);
  const [param, setParam] = useState(
    !isEmptyObject(cleanedNavigationData)
      ? cleanedNavigationData
      : filterObject(initialValue)
  );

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

  const uuidToNumber = (uuid) => {
    let hash = 0;
    for (let i = 0; i < uuid?.length; i++) {
      const char = uuid?.codePointAt(i);
      hash = (hash << 5) - hash + char;
      hash = Math.trunc(hash);
    }
    return Math.abs(hash);
  };

  const {
    data: dataFromAPI,
    isLoading,
    refetch
  } = useGET(
    API.GetBatchList,
    { ...param, pageNumber: page, pageSize: size },
    !!Object.keys(param)?.length > 0
  );
  const batchList = dataFromAPI?.data;
  const batchListMappedData =
    dataFromAPI?.data?.data?.length > 0
      ? dataFromAPI?.data?.data?.map((item) => ({
          ...item,
          rowIdentifier: uuidToNumber(item?.batchCode)
        }))
      : [];

  const handleCheckboxChange = useCallback(
    (e) => {
      const isChecked = e.target.checked;
      setIsAllChecked(isChecked);

      if (isChecked) {
        setPostData(
          batchList?.data
            ?.filter(
              (batch) =>
                Number(batch?.postedCount) < Number(batch?.totalTransaction)
            )
            ?.map((item) => ({
              batchCode: item?.batchCode?.trim()
            }))
        );
      } else {
        setPostData([]);
      }
    },
    [batchList]
  );

  const { hasViewPermission } = useAccessPermission();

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
      placeholder: 'Enter Code'
    },
    {
      type: 'searchableDropdown',
      name: 'createdUserId',
      label: 'User',
      options: usersData?.length > 0 ? usersData : []
      // placeholder: 'Enter Voucher No.'
    },
    // {
    //   type: 'searchableMultiselectDropdown',
    //   name: 'voucherCategoryIds',
    //   label: 'Voucher Type',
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

  const handleReset = () => {
    reset(initialValue);
    isUserAllowedToDelete();
    setParam(initialValue);
  };

  useEffect(() => {
    !isEmptyObject(navigationData) && reset(navigationData);
    // Object?.entries(navigationData)?.forEach(([key, value]) => {
    //   setValue(key, value);
    // });
  }, [navigationData]);

  const { mutate: handleBulkDelete } = usePost(
    API.DeleteSingleOrMultipleBatches,
    (msg) => {
      notifySuccess(msg);
      // setPostData([]);
      uncheckCheckbox();
      refetch();
    },
    errorMessageHandler
  );

  const handleBulkDeleteBatches = async () => {
    if (!postData?.length) {
      notifyError('At least one transaction must be selected!');
      return;
    }

    const formData = batchList?.data
      ?.filter((item) =>
        postData?.some((post) => post?.batchCode === item?.batchCode)
      )
      ?.map((item) => item?.batchCode);

    const confirmation = await checkForConfirmation({
      msg: 'You want to permanently delete these batches? This action cannot be undone',
      isWarning: true
    });

    if (confirmation) handleBulkDelete(formData);
  };

  const handleDelete = (item) => {
    let id = item?.batchCode;
    if (id) {
      deleteConfirmation({
        text: 'You want to permanently delete this batch? This action cannot be undone'
      }).then((result) => {
        if (result.isConfirmed) {
          handleBulkDelete([id]);
        }
      });
    }
  };

  function isUserAllowedToDelete() {
    const searchParams = new URLSearchParams(param);
    const userId = searchParams.get('createdUserId');
    return userData?.id === userId;
  }

  // const { mutate: postMultipleBatches, isLoading: invoicePostLoading } =
  //   usePost(
  //     API.PostSingleOrMultipleBatch,
  //     (msg) => {
  //       notifySuccess(msg);
  //       // setPostData([]);
  //       uncheckCheckbox();
  //       refetch();
  //     },
  //     errorMessageHandler
  //   );

  // const handleBulkPosting = async () => {
  //   if (!postData?.length) {
  //     notifyError('At least one transaction must be selected!');
  //     return;
  //   }

  //   const formData = batchList?.data
  //     ?.filter((item) =>
  //       postData?.some((post) => post?.batchCode === item?.batchCode)
  //     )
  //     ?.map((item) => item?.batchCode);

  //   const confirmation = await checkForConfirmation({
  //     msg: 'Do you really want to post the selected batches?',
  //     isWarning: true
  //   });

  //   if (confirmation) postMultipleBatches(formData);
  // };

  // useLoadingToast(invoicePostLoading, 'Posting in progress...');

  const handleView = (item) => {
    if (!item?.batchCode) return;

    navigate(`${item?.batchCode}`, {
      state: {
        ...carryNavigation,
        searchParams: param,
        batchDetails: {
          ...item,
          batchAmount: amountFormatter(item?.batchAmount)
        },
        batchFilters: {
          batchCode: item?.batchCode
        }
      }
    });
  };

  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: (item) => handleView(item),
      bgColor: 'btn-success',
      tooltip: 'View',
      isShow: () => true
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: (item) => handleDelete(item),
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      isShow: ({ original: item = {} }) =>
        parseInt(item?.postedCount) <= 0 && userData?.id === item?.createdUserId,
      // DataTable hides it without Delete permission; isShow then limits it
      // to the creator's batches with nothing posted.
      componentCode: AccountingComponentCode.Delete
    }
  ];

  const handleSelection = (data) => {
    setValue('createdUserId', data?.id || null);
  };

  const handleVoucherListPageNavigation = useCallback(
    (item, isPosted) => {
      if (!item?.batchCode) return;
      navigate(`/voucher-list`, {
        state: {
          ...carryNavigation,
          searchParams: param,
          batchFilters: {
            isPosted,
            batchCode: item?.batchCode,
            createdUserId: item?.createdUserId
          }
        }
      });
    },
    [navigate, param]
  );

  const HoverButton = useCallback(
    ({ value, row, isPosted }) => {
      return parseInt(value) > 0 ? (
        <button
          className="border-0 bg-transparent p-0"
          style={{
            textDecoration: 'underline',
            cursor: 'pointer',
            color: '#0056b3'
          }}
          onClick={() => handleVoucherListPageNavigation(row, isPosted)}>
          {value}
        </button>
      ) : (
        <span>{value}</span>
      );
    },
    [handleVoucherListPageNavigation]
  );

  const columns = useMemo(
    () => [
      {
        header: 'SL',
        accessorKey: 'sl',
        size: 50,
        cell: ({ row }) => row.index + 1 + size * (page - 1),
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      { header: 'Batch Number', accessorKey: 'batchCode', size: 200 },
      // { header: 'Additional Notes', accessorKey: 'additionalNotes' },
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
        },
        size: 80
      },
      {
        header: 'Unposted',
        accessorKey: 'unPostedCount',
        enableGlobalFilter: false,
        enableColumnFilter: false,
        meta: {
          align: 'center'
        },
        size: 100,
        cell: ({ row, getValue }) => {
          return (
            <HoverButton
              value={getValue()}
              row={row?.original}
              isPosted={false}
            />
          );
        }
      },
      {
        header: 'Posted',
        accessorKey: 'postedCount',
        enableGlobalFilter: false,
        enableColumnFilter: false,
        meta: {
          align: 'center'
        },
        size: 80,
        cell: ({ row, getValue }) => {
          return (
            <HoverButton
              value={getValue()}
              row={row?.original}
              isPosted={true}
            />
          );
        }
      },
      {
        header: () => (
          <label className="d-flex align-items-center justify-content-center gap-2">
            <input
              type="checkbox"
              className="form-check-input"
              checked={isAllChecked}
              onChange={handleCheckboxChange}
            />
            All
          </label>
        ),
        accessorKey: 'id', //batchCode
        cell: ({ row }) => {
          return (
            <Form.Check
              checked={postData.some(
                (post) => post?.batchCode === row?.original?.batchCode?.trim()
              )}
              onChange={(e) => {
                if (e.target.checked) {
                  if (
                    !postData?.some(
                      (post) => post?.batchCode === row?.original?.batchCode
                    )
                  ) {
                    setPostData((postData) => [
                      ...postData,
                      { batchCode: row?.original?.batchCode?.trim() }
                    ]);
                  }
                } else {
                  setPostData((postData) => {
                    const newPostData = [...postData];
                    return newPostData?.filter(
                      (post) =>
                        post?.batchCode !== row?.original?.batchCode?.trim()
                    );
                  });
                }
              }}
              disabled={
                Number(row?.original?.postedCount) >=
                Number(row?.original?.totalTransaction)
              }
            />
          );
        },
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false,
        size: 80,
        meta: {
          align: 'center',
          hideInToggler: true
        }
      }
    ],
    [page, size, isAllChecked, handleCheckboxChange, postData, HoverButton]
  );

  return (
    <>
      <AccPageTitle
        activeMenu={'Batch Voucher List'}
        motherMenu={'Voucher'}
        {...(canGoBack ? { isBackCallback: goBack } : {})}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Voucher List'}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              disabledFilter={!hasViewPermission}
              disabledAdd={true}
            />

            {/* ----------- filter form --------------*/}
            {searchLayout && hasViewPermission && (
              <form
                className="form-valid p-3"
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
                          isClearable: true,
                          onChangeHandler: handleSelection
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
                      type="button"
                      className="btn btn-danger px-3"
                      onClick={handleReset}>
                      {CLEAR}
                    </button>

                    <button type="submit" className="btn btn-success px-3">
                      {SUBMIT}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* ------------ data table UI ---------------- */}

            <div className="p-3">
              {hasViewPermission ? (
                <div>
                  {/* ---- bulk operation buttons ---- */}
                  <div
                    className="d-flex justify-content-end mb-2"
                    style={{
                      // border: '1px solid red',
                      gap: '5rem',
                      paddingRight: '0.25rem'
                    }}>
                    <Button
                      disabled={!isUserAllowedToDelete()}
                      size="lg"
                      variant="danger"
                      className="d-flex align-items-center justify-content-center gap-1"
                      onClick={handleBulkDeleteBatches}>
                      <strong>Delete</strong>
                      <MdDelete color="white" />
                      <strong style={{ fontSize: '0.825rem' }}>
                        {postData?.length > 0 ? `[${postData?.length}]` : ''}
                      </strong>
                    </Button>
                    {/* ------ Without approval no bulk posting ------------ */}
                    {/* <Button
                      disabled={invoicePostLoading}
                      size="lg"
                      variant="primary"
                      className={
                        'd-flex align-items-center justify-content-center gap-1'
                      }
                      onClick={handleBulkPosting}>
                      <strong>Post</strong>
                      <MdLocalPostOffice color="white" />
                      <strong style={{ fontSize: '0.825rem' }}>
                        {postData?.length > 0 ? `[${postData?.length}]` : ''}
                      </strong>
                    </Button> */}
                  </div>

                  {/* ---- table ---- */}
                  <DataTable
                    columns={columns}
                    data={batchListMappedData ?? []}
                    page={page}
                    size={size}
                    setPage={setPage}
                    setSize={setSize}
                    isLoading={isLoading}
                    totalPages={batchList?.totalPages}
                    totalRecords={batchList?.totalRecords}
                    actionIcons={actionIcons}
                    isHeaderSticky={true}
                    footerRows={[
                      {
                        batchCode: 'Grand Total: ',
                        batchAmount: amountFormatter(
                          batchList?.data?.reduce(
                            (sum, item) =>
                              (sum = sum + parseFloat(item?.batchAmount)),
                            0
                          )
                        )
                      }
                    ]}
                    highlightKey="rowIdentifier"
                    highlightValue={uuidToNumber(
                      state?.batchFilters?.batchCode
                    )}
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
