// --- third-party packages ---
import { useEffect, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { BsFiletypePdf } from 'react-icons/bs';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import RequisitionModeToggle from '@requisition/components/common/RequisitionModeToggle';
import {
  convertToString,
  getMultipleDefinition
} from '@requisition/helpers/pdfDocumentDefinition';
import useGET from '@requisition/hooks/useGet';
import RequisitionFilter, {
  getReportFilterDefaults
} from '@requisition/RequisitionFilter/RequisitionFilter';
import { BREADCRUMB_TEXT } from '@requisition/utils/breadcrumb-text';
import {
  REQUISITION_MODE,
  withModeIdentity,
  withoutUserFilters
} from '@requisition/utils/requisitionMode';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import {
  getFormattedFileName,
  withoutEmptyValues
} from '@accounting/utils/commonFunc';
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import RequisitionReportsTable from './RequisitionReportsTable';

pdfMake.vfs = vfs_fonts;
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

const RequisitionReports = () => {
  const { userData } = useUserContext();
  const { id: userId } = userData ?? {};
  const { REQUISITION_TITLE__TXT, REQUISITION_REPORTS_TXT } = BREADCRUMB_TEXT;

  // Same Maker / Approver rules as the dashboard (utils/requisitionMode.js);
  // only the landing differs (user decision 2026-11-08): Approver mode, every
  // APPROVED requisition created TODAY - the filter form opens on the same
  // values (getReportFilterDefaults).
  const [mode, setMode] = useState(REQUISITION_MODE.APPROVER);
  const [showInSinglePage, setShowInSinglePage] = useState('yes');
  const [searchValues, setSearchValues] = useState(getReportFilterDefaults);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [requisitionsFromAPI, setRequisitionsFromAPI] = useState([]);

  // "Me" comes from the mode: Maker CreatedBy=<me>, Approver ApprovedBy=<me>,
  // IsApprover on every request; the filter adds the other side only when it
  // names someone else. Replaces a `&CreatedBy=` (empty) that was appended to
  // every request, so the reports listed everyone's requisitions.
  const { data: allRequisitionData, isLoading: loadingRequisitionData } =
    useGET({
      apiEndpoint: `${API.GET_ALL_REQUISITION__URL}?PageNumber=${page}&PageSize=${size}`,
      queryParams: withModeIdentity(searchValues, mode, userId),
      // No request before the user is known: "me" would go out as undefined.
      isEnable: !!userId
    });

  //get all approvers
  const { data: approversData, isLoading: approversLoading } = useGET({
    apiEndpoint: API.GET_APPROVER_USERS
  });

  //get all notify to
  const { data: notifyToData, isLoading: notifiersLoading } = useGET({
    apiEndpoint: API.GET_NOTIFY_TO_USERS
  });

  const allApprovers = approversData?.data
    ?.map((user) => ({
      ...user,
      label: `${user?.name} <${user?.email}>`,
      value: user?.id
    }))
    ?.filter((item) => item?.value !== userData?.id);

  const allNotifyTo = notifyToData?.data
    ?.map((user) => ({
      ...user,
      label: `${user?.name} <${user?.email}>`,
      value: user?.id
    }))
    ?.filter((item) => item?.value !== userData?.id);

  useEffect(() => {
    const temp = allRequisitionData?.data?.data ?? [];
    // An empty result must empty the PDF source too: it used to keep the
    // previous search's rows, so "download" after a search that found nothing
    // produced the old list.
    setRequisitionsFromAPI(
      temp.map((requisition) => {
        const _selectedNotifyList = allNotifyTo?.filter((user) =>
          requisition?.requisitionNotifiers?.some(
            (ap) => ap?.notifierId === user?.id
          )
        );

        const selectedApprovedByList = allApprovers?.filter((user) =>
          requisition?.requisitionApproverRemarks?.some(
            (ap) => ap?.approverId === user?.id
          )
        );

        return {
          ...requisition,
          notifyTo: convertToString(_selectedNotifyList),
          approvedBy: convertToString(selectedApprovedByList)
        };
      })
    );
  }, [allRequisitionData]);

  const downloadMultiplePdf = (isSinglePagePerReport) => {
    pdfMake
      .createPdf(
        getMultipleDefinition(requisitionsFromAPI ?? [], isSinglePagePerReport),
        undefined,
        undefined,
        vfs_fonts
      )
      .download(`${getFormattedFileName('Bulk Requisition Report')}.pdf`);
  };

  // A new search is a new list: first page. Blank dates stay out of the query
  // (formatDate turns an empty one into '').
  const getSearchValues = (data) => {
    setSearchValues(
      withoutEmptyValues({
        ...data,
        RequiredDateFrom: formatDate(data?.RequiredDateFrom),
        RequiredDateTo: formatDate(data?.RequiredDateTo),
        CreatedDateTo: formatDate(data?.CreatedDateTo),
        CreatedDateFrom: formatDate(data?.CreatedDateFrom)
      })
    );
    setPage(1);
  };

  // The user filter flips meaning with the mode (Approver <-> Requested By),
  // so it is dropped - RequisitionFilter clears its field too; every other
  // filter carries over and the list re-runs at once.
  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setSearchValues((previous) => withoutUserFilters(previous));
    setPage(1);
  };

  return (
    <>
      <AccPageTitle
        activeMenu={REQUISITION_REPORTS_TXT}
        motherMenu={REQUISITION_TITLE__TXT}
        pageContent={REQUISITION_REPORTS_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Requisition Reports</h4>
            </div>
            <div className="card-body">
              <RequisitionModeToggle
                mode={mode}
                onChange={handleModeChange}
                testIdPrefix="report-mode"
                className="mb-3"
              />
              <RequisitionFilter
                setSearchValues={getSearchValues}
                userApprovers={approversData}
                mode={mode}
                userId={userId}
              />
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <div className="w-100 d-flex justify-content-between gap-3">
                <h4 className="card-title">Requisition List</h4>
                <div className="d-flex justify-content-between gap-2">
                  <select
                    className="form-select"
                    id="is-all-content-in-single-page"
                    name="is-all-content-in-single-page"
                    onChange={(e) => setShowInSinglePage(e?.target?.value)}
                    value={showInSinglePage}
                    // disabled={!data?.data?.length > 0}
                  >
                    <option value={'yes'}>One report per page</option>
                    <option value={'no'}>Multiple report per page</option>
                  </select>

                  <CommonTooltip text={'All'}>
                    <button
                      onClick={() => downloadMultiplePdf(showInSinglePage)}
                      className={`btn btn-success shadow sharp me-1`}
                      // disabled={!data?.data?.length > 0}
                    >
                      <BsFiletypePdf className="fs-3" />
                    </button>
                  </CommonTooltip>
                </div>
              </div>
            </div>
            <div className="card-body">
              {/* {allRequisitionData?.data ? ( */}
              <RequisitionReportsTable
                data={allRequisitionData?.data ?? []}
                dataLoading={loadingRequisitionData}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                allApprovers={allApprovers}
                approversLoading={approversLoading}
                notifiersLoading={notifiersLoading}
                allNotifyTo={allNotifyTo}
                mode={mode}
              />
              {/* // ) : (
              //   <div className="alert alert-info" role="alert">
              //     <p className="m-0 text-success text-center fs-5">
              //       Please filter to view <strong>requisition</strong> data
              //     </p>
              //   </div>
              // )} */}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RequisitionReports;
