// --- third-party packages ---
import React, { useCallback, useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { BsEye } from 'react-icons/bs';
import { FaPlay } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePost from '@assetManagement/hooks/use-post.hook';
import useIsSearching from '@assetManagement/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import LoadingButton from '@accounting/components/common/LoadingButton';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import { exportToExcel } from '@accounting/utils/exportToExcel';
// import formatDate from '@accounting/utils/formatDate';

// --- local ---
import {
  buildAssetGroupOptions,
  buildSchedulerPayload,
  getRunHistoryColumns,
  getRunHistorySearchFields,
  getRunSchedulerFields,
  RUN_HISTORY_HIDDEN_COLUMNS,
  runHistoryExportColumns
} from './DepreciationScheduler.config';
import depreciationSchedulerRunSchema from './depreciationSchedulerRunSchema';
import DepreciationVoucherPreviewModal from './DepreciationVoucherPreviewModal';
// import SchedulerSummaryTiles from './SchedulerSummaryTiles';

const DepreciationSchedulerInfo = () => {
  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.depreciationAmortization;

  const { hasViewPermission, hasAddPermission, hasDownloadPermission } =
    useAccessPermission();
  const navigate = useNavigate();
  const { userData } = useUserContext();
  const activeBranch = getActiveBranch();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [excelLoading, setExcelLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewVouchers, setPreviewVouchers] = useState([]);
  const [runPayload, setRunPayload] = useState(null);
  const [filteredHistory, setFilteredHistory] = useState(null);

  const isSearching = useIsSearching(searchValues);

  const { data: assetGroupRes } = useGET(
    API.ASSET_REGISTRATION_ASSET_GROUP_DROPDOWN,
    null,
    hasViewPermission
  );

  const assetGroupOptions = useMemo(
    () => buildAssetGroupOptions(assetGroupRes?.data ?? []),
    [assetGroupRes?.data]
  );

  // Only `nextScheduledLabel` is needed here (for the Run Scheduler card's
  // helper text) — the stat tiles themselves are fetched independently by
  // SchedulerSummaryTiles. Same endpoint/params, so React Query dedupes this
  // against that component's call instead of firing a second network request.
  // const { data: summaryRes } = useGET(
  //   API.DEPRECIATION_SCHEDULER_SUMMARY,
  //   null,
  //   hasViewPermission
  // );
  // const summary = summaryRes?.data ?? {};

  const {
    data: historyRes,
    isLoading: historyLoading,
    refetch: refetchHistory
  } = useGET(
    API.DEPRECIATION_SCHEDULER_RUN_HISTORY_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(depreciationSchedulerRunSchema),
    defaultValues: {
      // runType: 1,
      // periodStart: '',
      // periodEnd: '',
      assetGroupIds: []
    }
  });

  const onRunSuccess = (message, data) => {
    notifySuccess(message || 'Depreciation calculated.');
    setPreviewVouchers(Array.isArray(data) ? data : []);
    setShowPreview(true);
  };

  const { mutate: runScheduler, isLoading: runInProgress } = usePost(
    API.DEPRECIATION_SCHEDULER_RUN,
    onRunSuccess
  );

  const onSubmitSuccess = (message) => {
    notifySuccess(message || 'Depreciation voucher submitted successfully');
    setShowPreview(false);
    setRunPayload(null);
    refetchHistory();
  };

  const { mutate: submitVoucher, isLoading: submitInProgress } = usePost(
    API.DEPRECIATION_SCHEDULER_SUBMIT,
    onSubmitSuccess
  );

  const onRunNow = (data) => {
    const payload = buildSchedulerPayload(data);
    setRunPayload(payload);
    runScheduler(payload);
  };

  const handleClosePreview = () => {
    setShowPreview(false);
    setRunPayload(null);
  };

  const handleConfirmSubmit = () => {
    if (runPayload?.assetGroupIds?.length > 0) submitVoucher(runPayload);
  };

  const historyRows = historyRes?.data?.data ?? [];

  const runHistoryColumns = useMemo(
    () => getRunHistoryColumns({ page, size }),
    [page, size]
  );

  const handleFilteredHistoryChange = useCallback((rows) => {
    setFilteredHistory(rows);
  }, []);

  const handleView = (row) => {
    navigate('details', { state: { data: row, mode: 'view' } });
  };

  // DataTable already hides this without View permission (componentCode,
  // since 2026-11-17); the isShow check is a harmless second one.
  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-success',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => hasViewPermission
    }
  ];

  const runSchedulerFields = getRunSchedulerFields(assetGroupOptions);
  const searchFields = getRunHistorySearchFields();

  const handleExportExcel = () => {
    exportToExcel(
      historyRows.length ? (filteredHistory ?? historyRows) : [],
      LIST,
      setExcelLoading,
      runHistoryExportColumns,
      true
    );
  };

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      {hasAddPermission && (
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Run Scheduler</h4>
          </div>
          <div className="card-body">
            <div className="row">
              {runSchedulerFields.map((field) => (
                <div className="col-lg-3 col-md-6" key={field.name}>
                  <CommonInputFields
                    control={control}
                    errors={errors}
                    floatingLabel
                    {...field}
                  />
                </div>
              ))}
            </div>

            <div className="d-flex align-items-center gap-3 flex-wrap">
              <LoadingButton
                text="Run Now"
                onClick={handleSubmit(onRunNow)}
                isLoading={runInProgress}
                showChildrenWhileLoading>
                {!runInProgress && (
                  <FaPlay className="p-0 font-bold" size={14} />
                )}
                <span className={runInProgress ? '' : 'ms-2'}>Run Now</span>
              </LoadingButton>

              {/* {summary?.nextScheduledLabel && (
                <span className="text-muted small">
                  Next auto-run: {summary.nextScheduledLabel}
                </span>
              )} */}
            </div>
          </div>
        </div>
      )}

      {/* <SchedulerSummaryTiles hasViewPermission={hasViewPermission} /> */}

      <div className="card">
        <CommonCardHeader
          title="Run History"
          searchlayout={searchLayout}
          setSearchLayout={setSearchLayout}
          refetch={refetchHistory}
          disabledAdd
          disabledFilter={!hasViewPermission}
          enableExport={hasDownloadPermission}
          handleExport={handleExportExcel}
          excelIsLoading={excelLoading}
        />

        {searchLayout && hasViewPermission && (
          <CommonFilterFields
            fields={searchFields}
            getSearchFieldsValue={setSearchValues}
            searchValues={searchValues}
            refetch={refetchHistory}
          />
        )}

        <div className="card-body">
          {hasViewPermission ? (
            <DataTable
              isLoading={historyLoading}
              columns={runHistoryColumns}
              actionIcons={actionIcons}
              data={historyRows}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              totalPages={historyRes?.data?.totalPages}
              totalRecords={historyRes?.data?.totalRecords}
              defaultHiddenColumns={RUN_HISTORY_HIDDEN_COLUMNS}
              onFilteredDataChange={handleFilteredHistoryChange}
              showColFilter={false}
              isHeaderSticky
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>

      <DepreciationVoucherPreviewModal
        show={showPreview}
        onClose={handleClosePreview}
        vouchers={previewVouchers}
        currencyCode={activeBranch?.currencyCode ?? ''}
        userName={userData?.userName ?? ''}
        onConfirm={handleConfirmSubmit}
        inProgress={submitInProgress}
        canSubmit={hasAddPermission}
      />
    </>
  );
};

export default DepreciationSchedulerInfo;
