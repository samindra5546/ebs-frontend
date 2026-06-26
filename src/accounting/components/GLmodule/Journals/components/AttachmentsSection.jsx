import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Col,
  Row
} from 'react-bootstrap';
import CustomAttachment from '@/requisition/components/custom/CustomAttachment';
import CommonInputFields, { Label } from '@/accounting/components/common/CommonInputFields';
import PreviewInvoiceAttachments from '@/accounting/components/invoice/PreviewInvoiceAttachments';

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
  reqAttachments,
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

              {/* previews_files */}
              <PreviewInvoiceAttachments
                deletedIds={deletedIds}
                setDeletedIds={storeDeletedIds}
                files={invoiceEditData?.voucherAttachments?.filter(
                  (item) => !!item?.transactionNo
                )}
              />

              {reqAttachments?.length > 0 && (
                <PreviewInvoiceAttachments
                  deletedIds={deletedIds}
                  setDeletedIds={storeDeletedIds}
                  files={reqAttachments}
                  hideDeleteBtn
                />
              )}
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
