// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { FaPlay } from 'react-icons/fa';
import { useForm } from 'react-hook-form';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';
import useGET from '@assetManagement/hooks/use-get.hook';
import useIsSearching from '@assetManagement/hooks/useIsSearching';
import usePost from '@assetManagement/hooks/use-post.hook';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import LoadingButton from '@accounting/components/common/LoadingButton';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { exportToExcel } from '@accounting/utils/exportToExcel';
// import formatDate from '@accounting/utils/formatDate';
import { getActiveBranch } from '@/utilities/localStorage';
import { notifySuccess } from '@accounting/utils/customToast';
import { useUserContext } from '@/context/UserProvider';

// --- local ---
import DepreciationVoucherPreviewModal from './DepreciationVoucherPreviewModal';
// import SchedulerSummaryTiles from './SchedulerSummaryTiles';
import depreciationSchedulerRunSchema from './depreciationSchedulerRunSchema';
import {
  buildAssetGroupOptions,
  buildSchedulerPayload,
  getRunHistorySearchFields,
  getRunSchedulerFields,
  runHistoryExportColumns,
  runHistoryHeadings
} from './DepreciationScheduler.config';

const DepreciationSchedulerInfo = () => {
  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.depreciationAmortization;

  const { hasViewPermission, hasAddPermission, hasDownloadPermission } =
    useAccessPermission();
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

  const runSchedulerFields = getRunSchedulerFields(assetGroupOptions);
  const searchFields = getRunHistorySearchFields();

  const handleExportExcel = () => {
    exportToExcel(
      historyRes?.data?.data ?? [],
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
                {!runInProgress && <FaPlay className="p-0 font-bold" size={14} />}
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
            <CommonTable
              headings={runHistoryHeadings}
              data={historyRes?.data}
              isLoading={historyLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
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
