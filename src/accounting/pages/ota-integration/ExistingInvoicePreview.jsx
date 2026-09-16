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
  title = 'Existing Invoice Preview'
}) => {
  const invoiceProps = useMemo(() => buildPreviewInvoiceProps(), []);
  const voucherInfo = useMemo(() => buildPreviewVoucherInfo(), []);

  const genParticularValue = narration || invoiceProps.genParticularValue;

  const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
    ...invoiceProps,
    voucherInfo,
    // Same flag the on-screen table gets below. Both are opt-in and default
    // off, so they have to be set together or the Print/PDF output silently
    // stops matching the preview it sits above.
    showGlText: true,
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

              {/* GL Text is opt-in on InvoiceCommonDetails (default off, it
                  backs eight other screens). Both consumers of this preview
                  are the ACC Integration map screens, where a row may describe
                  its account by text before a GL is mapped to it - so it is
                  always on here. */}
              <InvoiceCommonDetails
                {...invoiceProps}
                voucherInfo={voucherInfo}
                genParticularValue={genParticularValue}
                cModuleWiseTransactionDetails={details}
                showGlText
              />
            </div>
          </AccordionBody>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

export default ExistingInvoicePreview;
