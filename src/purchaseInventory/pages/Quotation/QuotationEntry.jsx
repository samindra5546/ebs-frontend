// --- third-party packages ---
import { useState } from 'react';
import { Button } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';

// --- other modules ---
import RichTextEditorController from '@/common/components/FormComponents/RichTextEditorController';
import CustomAttachment from '@requisition/components/custom/CustomAttachment';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import { toNumber } from '@purchaseInventory/Utils/documentFormHelpers';
import useGET from '@purchaseInventory/hooks/use-get.hook';

// --- local ---
import QuotationAttachmentList from './QuotationAttachmentList';
import styles from './QuotationEntry.module.css';
import {
  buildQuotationFormValues,
  buildQuotationPayload,
  getQuotationHeaderFields,
  getQuotationItemHeadings,
  getQuotationTermsFields,
  isPercentApplicable
} from './quotationEntry.constants';

// Details editor and Attachment box share one height (as on the RFQ form).
const DETAILS_HEIGHT = 350;

// Both tabs show the same record; the tab only says who is looking at it.
const TABS = [
  {
    key: 'admin',
    title: 'Admin Entry',
    hint: "Procurement enters a vendor's quote"
  },
  {
    key: 'vendor',
    title: 'Vendor Portal',
    hint: 'What the vendor sees after login'
  }
];

// The form is mounted once the record is loaded, so it starts from the saved
// values and never has to be re-hydrated.
const QuotationEntryForm = ({ info, onAttachmentsChanged }) => {
  const navigate = useNavigate();
  const initialValues = buildQuotationFormValues(info);

  // Unit price, remarks, attachments and the terms are the only things a user
  // can change - and only while the backend says the quotation is editable.
  const canEdit = Boolean(info?.isEditable);

  // A submitted quotation is final here: no Clear / Save / Submit. Decided by
  // the status NAME, never its number.
  const isSubmitted =
    String(info?.statusName ?? '')
      .trim()
      .toLowerCase() === 'submitted';
  const showActions = canEdit && !isSubmitted;

  const { data: deliveryChargeRes } = useGET(
    API.DROPDOWN_DELIVERY_CHARGE,
    null,
    true
  );
  const { data: vatStatusRes } = useGET(API.DROPDOWN_VAT_STATUS, null, true);
  const { data: aitStatusRes } = useGET(API.DROPDOWN_AIT_STATUS, null, true);
  const { data: paymentModeRes } = useGET(
    API.DROPDOWN_PAYMENT_MODE,
    null,
    true
  );

  const { control, watch, reset, setValue, handleSubmit } = useForm({
    defaultValues: initialValues
  });

  const { fields } = useFieldArray({ control, name: 'items' });
  const watchItems = watch('items');

  const getRowIndex = (row) => fields.findIndex((f) => f.id === row.id);

  const getRowTotal = (index) =>
    toNumber(watchItems?.[index]?.quantity) *
    toNumber(watchItems?.[index]?.unitPrice);

  const totalQty = (watchItems ?? []).reduce(
    (sum, item) => sum + toNumber(item?.quantity),
    0
  );
  const grandTotal = (watchItems ?? []).reduce(
    (sum, _item, index) => sum + getRowTotal(index),
    0
  );

  const itemHeadings = getQuotationItemHeadings({
    control,
    getRowIndex,
    getRowTotal,
    canEdit
  });

  const headerFields = getQuotationHeaderFields({ canEdit });

  const vatPercentEnabled = isPercentApplicable(
    vatStatusRes?.data,
    watch('vatStatus')
  );
  const aitPercentEnabled = isPercentApplicable(
    aitStatusRes?.data,
    watch('aitStatus')
  );

  const termsFields = getQuotationTermsFields({
    canEdit,
    vatPercentEnabled,
    aitPercentEnabled,
    // Picking Included / Not Applicable (or clearing) drops a typed percent.
    onVatStatusChange: (option) => {
      if (!isPercentApplicable(vatStatusRes?.data, option?.id))
        setValue('vatPercent', '');
    },
    onAitStatusChange: (option) => {
      if (!isPercentApplicable(aitStatusRes?.data, option?.id))
        setValue('aitPercent', '');
    },
    deliveryChargeOptions: deliveryChargeRes?.data,
    vatStatusOptions: vatStatusRes?.data,
    aitStatusOptions: aitStatusRes?.data,
    paymentModeOptions: paymentModeRes?.data
  });

  // ---- attachments: upload now, delete / download live in the list ----
  const [uploading, setUploading] = useState(false);
  const pickedFiles = Array.from(watch('files') ?? []);

  // Throws on failure; callers say what that means for them.
  const uploadFiles = async (files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    await accountingAxiosInstance.post(
      `${API.UPLOAD_QUOTATION_ATTACHMENTS}/${info?.id}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
  };

  const handleUpload = async () => {
    setUploading(true);
    try {
      await uploadFiles(pickedFiles);
      notifySuccess('Attachments uploaded successfully');
      setValue('files', null);
      onAttachmentsChanged?.();
    } catch (error) {
      notifyError(
        error?.response?.data?.message || 'Failed to upload attachments'
      );
    } finally {
      setUploading(false);
    }
  };

  // ---- save / submit: one PUT, `submit` tells the two apart ----
  const [saving, setSaving] = useState(false);

  const saveQuotation = async (data, submit) => {
    // A quotation cannot be submitted without a price on every line.
    if (submit && (data?.items ?? []).some((i) => !toNumber(i?.unitPrice))) {
      notifyError('Enter a unit price for every item before submitting');
      return;
    }

    setSaving(true);
    try {
      await accountingAxiosInstance.put(
        API.UPDATE_QUOTATION,
        buildQuotationPayload({
          info,
          data,
          submit,
          vatPercentEnabled,
          aitPercentEnabled
        })
      );
    } catch (error) {
      setSaving(false);
      notifyError(
        error?.response?.data?.message ||
          (submit ? 'Failed to submit quotation' : 'Failed to save quotation')
      );
      return;
    }

    const files = Array.from(data?.files ?? []);
    if (files.length > 0) {
      try {
        await uploadFiles(files);
      } catch (error) {
        // The quotation itself is saved - say so rather than inviting a
        // duplicate save.
        notifyError(
          `Quotation saved, but the attachments were not uploaded. ${
            error?.response?.data?.message ?? error?.message ?? ''
          }`
        );
        setSaving(false);
        navigate(-1);
        return;
      }
    }

    setSaving(false);
    notifySuccess(
      submit
        ? 'Quotation submitted successfully'
        : 'Quotation saved successfully'
    );
    navigate(-1);
  };

  const handleSave = handleSubmit((data) => saveQuotation(data, false));
  const handleSubmitQuotation = handleSubmit((data) =>
    saveQuotation(data, true)
  );

  // Everything that can be typed goes back to what the server holds.
  const handleClear = () => reset(initialValues);

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <div className="row p-0 m-0">
        {headerFields.map((field) => (
          <div className="col-xs-12 col-lg-6" key={field.name}>
            <CommonInputFields control={control} errors={{}} {...field} />
          </div>
        ))}
      </div>

      <div className="row mx-0">
        <div className="d-flex align-items-center gap-2 mt-2">
          <h5 className="mb-0"># Quoted Items</h5>
          <small className="text-muted">
            From{' '}
            {[info?.rfqNo, info?.requisitionNos].filter(Boolean).join(' / ')} ·{' '}
            {fields.length} line(s)
          </small>
        </div>
        <CommonTable
          headings={itemHeadings}
          data={fields}
          isLoading={false}
          page={0}
          size={0}
          disablePagination
          hasScrollAnimation={false}>
          {/* 8 columns: SL, Item Code, Item Description, UOM, Quantity,
            Unit Price, Total Price, Remarks. */}
          <tr className="item-center">
            <td colSpan={4} className="text-end">
              <p className="fs-4 fw-medium p-1">Total Qty:</p>
            </td>
            <td>
              <input
                type="text"
                className="form-control text-end"
                value={amountFormatter(totalQty)}
                disabled
                readOnly
              />
            </td>
            <td className="text-end">
              <p className="fs-4 fw-medium p-1">
                Grand Total ({info?.currencyCode}):
              </p>
            </td>
            <td>
              <input
                type="text"
                className="form-control text-end"
                value={amountFormatter(grandTotal)}
                disabled
                readOnly
              />
            </td>
            <td />
          </tr>
        </CommonTable>
      </div>

      <div className="row p-0 m-0 mt-3">
        <div className={`col-12 ${styles.detailsCol}`}>
          <label
            className="col-form-label fs-5 text-start"
            htmlFor="rfqDetails">
            Details <small className="text-muted">(from RFQ)</small>
          </label>
          <RichTextEditorController
            control={control}
            name="rfqDetails"
            minHeight={DETAILS_HEIGHT}
            isReadOnly
            sanitizeValue
          />
          <QuotationAttachmentList
            attachments={info?.rfqAttachments}
            downloadEndpoint={API.DOWNLOAD_RFQ_ATTACHMENT}
          />
        </div>
        <div className={`col-12 ${styles.attachmentCol}`}>
          <label className="col-form-label fs-5 text-start" htmlFor="files">
            Attachment
          </label>
          <div className={canEdit ? '' : styles.attachmentLocked}>
            <CustomAttachment
              control={control}
              multiple
              registerName="files"
              customStyle={{
                width: '100%',
                height: DETAILS_HEIGHT,
                maxHeight: 'none',
                aspectRatio: 'auto'
              }}
            />
          </div>
          {canEdit && pickedFiles.length > 0 && (
            <Button
              type="button"
              variant="success"
              size="sm"
              className="mt-2"
              onClick={handleUpload}
              disabled={uploading}>
              {uploading ? 'Uploading...' : `Upload (${pickedFiles.length})`}
            </Button>
          )}
          <QuotationAttachmentList
            attachments={info?.attachments}
            canDelete={canEdit}
            onDeleted={onAttachmentsChanged}
          />
        </div>
      </div>

      <div className="d-flex align-items-baseline gap-2 mt-2 mb-2">
        <h5 className="mb-0"># Terms &amp; Additional Information</h5>
        <small className="text-muted">
          All optional - filled by the vendor with the quotation
        </small>
      </div>
      <div className="row p-0 m-0">
        {termsFields.map((field) => (
          <div className="col-xs-12 col-lg-6" key={field.name}>
            <CommonInputFields control={control} errors={{}} {...field} />
          </div>
        ))}
      </div>

      {showActions && (
        <div className="d-flex justify-content-center gap-3">
          <Button
            type="button"
            variant="danger"
            onClick={handleClear}
            disabled={saving}>
            Clear
          </Button>
          <Button
            type="button"
            variant="success"
            onClick={handleSave}
            disabled={saving}>
            Save
          </Button>
          <Button
            type="button"
            variant="success"
            onClick={handleSubmitQuotation}
            disabled={saving}>
            Submit Quotation
          </Button>
        </div>
      )}
    </form>
  );
};

const QuotationEntry = () => {
  const location = useLocation();
  const rowId = location.state?.data?.id;

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.quotation;

  const [activeTab, setActiveTab] = useState(TABS[0].key);

  const {
    data: quotationRes,
    isLoading,
    refetch
  } = useGET(`${API.GET_QUOTATION}/${rowId}`, null, Boolean(rowId));
  const INFO = quotationRes?.data;

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[VIEW]}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                Quotation Entry
                {INFO?.statusName && (
                  <span className={styles.statusPill}>{INFO.statusName}</span>
                )}
              </h4>
            </div>

            <div className={styles.tabs} role="tablist">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  className={`${styles.tab} ${
                    activeTab === tab.key ? styles.tabActive : ''
                  }`}
                  onClick={() => setActiveTab(tab.key)}>
                  <span className={styles.tabTitle}>{tab.title}</span>
                  <span className={styles.tabHint}>{tab.hint}</span>
                </button>
              ))}
            </div>

            <div className="card-body">
              {!rowId && (
                <p className="text-danger mb-0">
                  No quotation was selected. Open one from the Quotation list.
                </p>
              )}
              {rowId && isLoading && <p className="mb-0">Loading...</p>}
              {INFO && (
                <QuotationEntryForm
                  info={INFO}
                  onAttachmentsChanged={refetch}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default QuotationEntry;
