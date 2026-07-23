import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { FaPlay } from 'react-icons/fa';

import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import CommonInputFields from '../../../accounting/components/common/CommonInputFields';
import CommonCardHeader from '../../../accounting/components/common/CommonCardHeader';
import CommonFilterFields from '../../../accounting/components/common/CommonFilterFields';
import CommonTable from '../../../accounting/components/common/CommonTable';
import LoadingButton from '../../../accounting/components/common/LoadingButton';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import useAccessPermission from '../../../accounting/hooks/useAccessPermission';
import { notifySuccess } from '../../../accounting/utils/customToast';
import { exportToExcel } from '../../../accounting/utils/exportToExcel';
import formatDate from '../../../accounting/utils/formatDate';
import { useUserContext } from '../../../context/UserProvider';
import { getActiveBranch } from '../../../utilities/localStorage';

import { API } from '../../api/endPoint';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import useIsSearching from '../../hooks/useIsSearching';
import DepreciationVoucherPreviewModal from './DepreciationVoucherPreviewModal';
import SchedulerSummaryTiles from './SchedulerSummaryTiles';
import depreciationSchedulerRunSchema from './depreciationSchedulerRunSchema';
import {
  getRunSchedulerFields,
  getRunHistorySearchFields,
  runHistoryHeadings,
  runHistoryExportColumns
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
  const [previewData, setPreviewData] = useState(null);

  const isSearching = useIsSearching(searchValues);

  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    hasViewPermission
  );
  const assetGroupOptions = assetGroupRes?.data ?? [];

  // Only `nextScheduledLabel` is needed here (for the Run Scheduler card's
  // helper text) — the stat tiles themselves are fetched independently by
  // SchedulerSummaryTiles. Same endpoint/params, so React Query dedupes this
  // against that component's call instead of firing a second network request.
  const { data: summaryRes } = useGET(
    API.DEPRECIATION_SCHEDULER_SUMMARY,
    null,
    hasViewPermission
  );
  const summary = summaryRes?.data ?? {};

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
      runType: 1,
      periodStart: '',
      periodEnd: '',
      assetGroupId: null
    }
  });

  // "Run" only calculates a preview voucher (Unposted, not yet saved) — the
  // returned lines/totals are shown in DepreciationVoucherPreviewModal and
  // only persisted once the user hits Submit in that modal.
  const onRunSuccess = (message, data) => {
    notifySuccess(message || 'Depreciation calculated.');
    setPreviewData(data);
    setShowPreview(true);
  };

  const { mutate: runScheduler, isLoading: runInProgress } = usePost(
    API.DEPRECIATION_SCHEDULER_RUN,
    onRunSuccess
  );

  const onSubmitSuccess = (message) => {
    notifySuccess(message || 'Depreciation voucher submitted successfully');
    setShowPreview(false);
    setPreviewData(null);
    refetchHistory();
  };

  // NOTE: submits the full computed preview payload back as-is — runId/
  // runCode are null pre-submit (nothing persisted yet), so there's no
  // lightweight reference to send instead. Confirm this is the shape the
  // backend actually expects.
  const { mutate: submitVoucher, isLoading: submitInProgress } = usePost(
    API.DEPRECIATION_SCHEDULER_SUBMIT,
    onSubmitSuccess
  );

  // periodStart/periodEnd arrive as JS Date objects from the datePicker
  // (AccDatePickerController/rsuite) — format to the plain 'yyyy-MM-dd'
  // string the backend expects (same formatting the old plain 'date' type
  // used to apply internally via CustomDate).
  const buildPayload = (data) => ({
    runType: Number(data.runType),
    periodStart: formatDate(data.periodStart),
    periodEnd: formatDate(data.periodEnd),
    assetGroupId: data.assetGroupId || null
  });

  const onRunNow = (data) => {
    runScheduler(buildPayload(data));
  };

  // Maps a Run response `lines[]` entry (accountNumber/accountName/drAmount/
  // crAmount/remarks, amounts as strings) onto InvoiceCommonDetails' expected
  // row shape (single signed drCrAmount + isDebitAmount for highlighting).
  const getPreviewRows = () =>
    (previewData?.lines ?? []).map((line) => {
      const drAmount = Number(line?.drAmount) || 0;
      const crAmount = Number(line?.crAmount) || 0;
      const isDebitAmount = drAmount > 0;
      return {
        chartOfAccountNo: line?.accountNumber,
        chartofAccountName: line?.accountName,
        drCrAmount: isDebitAmount ? drAmount : -crAmount,
        accountParticular: line?.remarks,
        isDebitAmount
      };
    });

  const getPreviewVoucherInfo = () => ({
    transNo: previewData?.voucherNo ?? '',
    transDate: previewData?.documentDate,
    voucherCategoryName: previewData?.voucherTypeLabel,
    postingStatus: previewData?.postingStatus === 'Posted',
    totalDrCrAmount: Number(previewData?.totalDebit) || 0,
    currencyInformationCode: activeBranch?.currencyCode ?? '',
    currencyInformationSymbol: '',
    entryUser: previewData?.entryUser ?? userData?.userName ?? '',
    entryDate: previewData?.entryDate,
    postingUser: previewData?.postingUser ?? '',
    postingDate: previewData?.postingDate ?? ''
  });

  const handleClosePreview = () => {
    setShowPreview(false);
    setPreviewData(null);
  };

  const handleConfirmSubmit = () => {
    if (previewData) submitVoucher(previewData);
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

      {/* Run Scheduler */}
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
                isLoading={runInProgress}>
                <FaPlay className="p-0 font-bold" size={14} />
                <span className="ms-2">Run Now</span>
              </LoadingButton>

              {summary?.nextScheduledLabel && (
                <span className="text-muted small">
                  Next auto-run: {summary.nextScheduledLabel}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stat tiles */}
      <SchedulerSummaryTiles hasViewPermission={hasViewPermission} />

      {/* Run History (search + table together) */}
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
        rows={getPreviewRows()}
        voucherInfo={getPreviewVoucherInfo()}
        narration={previewData?.narration}
        onConfirm={handleConfirmSubmit}
        inProgress={submitInProgress}
        canSubmit={hasAddPermission}
      />
    </>
  );
};

export default DepreciationSchedulerInfo;

