import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Col,
  Row
} from 'react-bootstrap';
import CustomAttachment from '@/requisition/components/custom/CustomAttachment';
import CommonInputFields, {
  Label
} from '@/accounting/components/common/CommonInputFields';
import PreviewInvoiceAttachments from '@/accounting/components/invoice/PreviewInvoiceAttachments';
import requisitionAPI from '@/requisition/helpers/requisitionAPI';
import { REQUISITION_BASE_URL } from '@/constants/ServerEndpoints';

/**
 * File uploads + requisition link. Previews existing voucher attachments and any
 * requisition attachments; lets the user pick a requisition to attach.
 */
export default function AttachmentsSection({
  control,
  errors,
  hasInvoiceId,
  deletedIds,
  storeDeletedIds,
  invoiceEditData,
  // reqAttachments - commented out alongside its only render block below.
  // Requisition and accounting are separate services now, and this tile was
  // the one place a requisition attachment would have been read back through
  // an accounting-side list. It was already unreachable (setReqAttachments is
  // only ever called with []), so nothing is lost; uncomment both together.
  // reqAttachments,
  requisitionListDD
}) {
  return (
    <Accordion defaultActiveKey={hasInvoiceId && '1'}>
      <AccordionItem
        eventKey="1"
        style={{
          marginBottom: 0,
          paddingBottom: 0
        }}>
        <AccordionHeader style={{ lineHeight: '0.8' }}>
          <span className="fs-5 fw-bold">
            Upload Files or Attach Requisition Details
          </span>
        </AccordionHeader>
        <AccordionBody>
          <Row>
            <Col lg={6} md={12}>
              <Label label={'Attachments'} required={false} />

              <CustomAttachment
                control={control}
                multiple={true}
                lengthInfo={`(Width: 250px X Height: 250px)`}
                aspectRatioInfo={'100/100'}
                registerName={'files'}
              />

              {/* previews_files
                  `voucherAttachments` carries requisition-SOURCED files only,
                  so they read back through the requisition service's own
                  private /api/File/Download - not accounting's, and not the
                  raw bucket URL the API returns alongside them. */}
              <PreviewInvoiceAttachments
                deletedIds={deletedIds}
                setDeletedIds={storeDeletedIds}
                fileBaseUrl={REQUISITION_BASE_URL}
                axiosInstance={requisitionAPI}
                files={invoiceEditData?.voucherAttachments?.filter(
                  (item) => !!item?.transactionNo
                )}
              />

              {/* Commented out deliberately - see the reqAttachments prop
                  above. If this is ever restored it needs the requisition
                  fileBaseUrl/axiosInstance pair, exactly like the block above,
                  because these files are requisition-sourced. */}
              {/* {reqAttachments?.length > 0 && (
                <PreviewInvoiceAttachments
                  deletedIds={deletedIds}
                  setDeletedIds={storeDeletedIds}
                  fileBaseUrl={REQUISITION_BASE_URL}
                  axiosInstance={requisitionAPI}
                  files={reqAttachments}
                  hideDeleteBtn
                />
              )} */}
            </Col>
            <Col lg={6} md={12}>
              <CommonInputFields
                control={control}
                type={'searchableDropdown'}
                name={'requisitionId'}
                label={'Requisition'}
                disabled={false}
                required={false}
                floatingLabel={true}
                noBottomMargin={true}
                errors={errors}
                labelKey={'code'}
                valueKey={'id'}
                options={requisitionListDD}
                optionMaxWidth={'400px'}
              />
            </Col>
          </Row>
        </AccordionBody>
      </AccordionItem>
    </Accordion>
  );
}
