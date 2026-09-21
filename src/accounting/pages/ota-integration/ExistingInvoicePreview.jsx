// --- third-party packages ---
import { useMemo } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';

// --- @accounting module ---
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import InvoiceCommonDetails from '@accounting/components/invoice/InvoiceCommonDetails';
import transactionPDFMaker from '@accounting/components/pdf/transactionPDFMaker';
import {
  accountNameNumberMapOnView,
  formatNameWithCode
} from '@accounting/utils/constants';

// --- local ---
import {
  buildPreviewInvoiceProps,
  buildPreviewVoucherInfo
} from './voucherMapPreview';

/**
 * "Existing Invoice Preview" - the read-only voucher both ACC Integration map
 * screens show for the currently selected Voucher Type.
 *
 * Shared by VoucherTypeParticularMapCreate (particular -> GL) and
 * VoucherWiseGLmap (voucher type -> GL): same accordion, same dashed frame,
 * same Print/PDF pair, same InvoiceCommonDetails. Rows arrive already mapped -
 * see `transactionDataTransform` in voucherMapPreview.js.
 *
 * Accordion state is OWNED BY THE CALLER (`activeKey` / `onSelect`), because
 * both pages close this panel when the Voucher Type is cleared, alongside their
 * own other accordions.
 */
const ExistingInvoicePreview = ({
  details = [],
  narration,
  activeKey,
  onSelect,
  isLoading = false,
  title = 'Existing Invoice Preview',
  /**
   * Adds a GL Text column after Account Name, on screen AND in the PDF.
   *
   * Per-consumer rather than always-on: VoucherTypeParticularMapCreate wants
   * it (glText is a column of the map it edits), VoucherWiseGLmap does not -
   * there glText already has its own column in the New Map table right above,
   * so repeating it in the read-only preview is noise.
   *
   * Default off, matching the two components underneath
   * (InvoiceCommonDetails and transactionPDFMaker both default it false).
   */
  showGlText = false
}) => {
  const invoiceProps = useMemo(() => buildPreviewInvoiceProps(), []);
  const voucherInfo = useMemo(() => buildPreviewVoucherInfo(), []);

  const genParticularValue = narration || invoiceProps.genParticularValue;

  const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
    ...invoiceProps,
    voucherInfo,
    // The same flag the on-screen table gets below - both are opt-in and
    // default off, so they must be passed together or the Print/PDF output
    // silently stops matching the preview it sits above.
    showGlText,
    voucherDetails:
      details?.map((item) => {
        const indicatorFields = accountNameNumberMapOnView?.get(
          item?.postingKeyType
        );

        return {
          ...item,
          accName: item?.chartofAccountName,
          accNo: item?.chartOfAccountNo,
          indicator: formatNameWithCode(
            item?.[indicatorFields?.accName],
            item?.[indicatorFields?.accNo]
          )
        };
      }) || [],
    genParticular: genParticularValue,
    postingBy: invoiceProps.postingUser,
    voucherCategory: invoiceProps.voucherCategoryName
  });

  return (
    <div className="row p-2">
      <Accordion activeKey={activeKey} onSelect={onSelect}>
        <AccordionItem eventKey="0">
          <AccordionHeader>
            <span className="fs-5 fw-bold">{title}</span>
          </AccordionHeader>
          <AccordionBody>
            <div
              className="p-3"
              style={{
                border: '1px dashed var(--primary)',
                borderRadius: '0.65rem',
                backgroundColor: 'rgba(190, 183, 176, 0.05)'
              }}>
              <div className="d-flex justify-content-end my-3 mx-4 gap-2">
                <CommonTooltip text={'Print'}>
                  <button
                    type="button"
                    onClick={() => printPDFprint(docDef)}
                    className={`btn btn-success shadow sharp me-1`}
                    disabled={isLoading}>
                    <BsPrinter className="fs-3" />
                  </button>
                </CommonTooltip>

                <CommonTooltip text={'PDF'}>
                  <button
                    type="button"
                    onClick={() => printPDF(docDef, 'Preview Invoice')}
                    className={`btn btn-success shadow sharp me-1`}
                    disabled={isLoading}>
                    <BsFiletypePdf className="fs-3" />
                  </button>
                </CommonTooltip>
              </div>

              <InvoiceCommonDetails
                {...invoiceProps}
                voucherInfo={voucherInfo}
                genParticularValue={genParticularValue}
                cModuleWiseTransactionDetails={details}
                showGlText={showGlText}
              />
            </div>
          </AccordionBody>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

export default ExistingInvoicePreview;
