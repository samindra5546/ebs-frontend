// --- third-party packages ---
import pdfMake from 'pdfmake/build/pdfmake.js';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';

// --- @requisition module ---
import getDefinition, {
  convertToString
} from '@requisition/helpers/pdfDocumentDefinition';

// --- other modules ---
import { getActiveBranch } from '@/utilities/localStorage';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import Loading from '@accounting/components/common/Loading';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';

// --- local ---
import RequisitionReadOnly from './RequisitionReadOnly';

// pdfMake font table, wired up at module load
pdfMake.vfs = vfs_fonts;

pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

function RequisitionView({
  title,
  requisitionId,
  requisition: requisitionData,
  isLoading: isDataLoading,
  requisitionTypes,
  priorities,
  approvers,
  notifyTo,
  // Set when shown in RequisitionViewModal: puts a close X in the card header.
  onClose
}) {
  /**
   * Currency follows the ACTIVE BRANCH, not a hardcoded BDT / id 1 - same
   * resolution as the PDF (pdfDocumentDefinition's resolveCurrencyCode).
   *
   * `getActiveBranch()` rather than `useBranchContext()`: BranchProvider wraps
   * only the header/sidebar in NavigationPanels, not the routed page tree.
   */
  const currencyCode =
    requisitionData?.totalAmountCurrency ||
    getActiveBranch()?.currencyCode ||
    '';

  // What the PDF reads: the saved requisition, people as "name <email>" text.
  const _requisitionData = {
    ...requisitionData,
    id: requisitionId,
    notifyTo: convertToString(notifyTo),
    approvedBy: convertToString(approvers),
    requisitionDetails: requisitionData?.requisitionDetails
  };

  const fileName = `Requisition Details_${_requisitionData.requisitionCode ?? ''}`;

  const printPDF = () => {
    pdfMake
      .createPdf(
        getDefinition(_requisitionData),
        undefined,
        undefined,
        vfs_fonts
      )
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const printPDFprint = () => {
    pdfMake
      .createPdf(
        getDefinition(_requisitionData),
        undefined,
        undefined,
        vfs_fonts
      )
      .print();
  };

  return (
    <>
      <CommonCardHeader
        title={title}
        disabledAdd={true}
        disabledFilter={true}
        showCardBadge={Boolean(requisitionId)}
        badgeContent={requisitionData?.statusName ?? 'N/A'}
        addbtn={Boolean(onClose)}
        handleClose={onClose}
      />

      <div className="card-body">
        {isDataLoading ? (
          <Loading />
        ) : (
          <>
            <div className="d-flex justify-content-end p-3 gap-2">
              <CommonTooltip text={'Print'}>
                <button
                  type="button"
                  aria-label="Print"
                  onClick={printPDFprint}
                  className={`btn btn-success shadow sharp me-1`}>
                  <BsPrinter className="fs-3" />
                </button>
              </CommonTooltip>
              <CommonTooltip text={'PDF'}>
                <button
                  type="button"
                  aria-label="PDF"
                  onClick={printPDF}
                  className={`btn btn-success shadow sharp me-1`}>
                  <BsFiletypePdf className="fs-3" />
                </button>
              </CommonTooltip>
            </div>

            <RequisitionReadOnly
              requisitionData={requisitionData}
              requisitionTypes={requisitionTypes}
              priorities={priorities}
              approvers={approvers}
              notifyTo={notifyTo}
              currencyCode={currencyCode}
            />
          </>
        )}
      </div>
    </>
  );
}

export default RequisitionView;
