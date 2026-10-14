// --- third-party packages ---
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Badge, Button } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import {
  MdFileDownload,
  MdFileUpload,
  MdPrint,
  MdRestartAlt,
  MdSave,
  MdUndo
} from 'react-icons/md';

// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { resolveCurrencyCode } from '@accounting/utils/branchCurrency';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { convertAmountToWords } from '@accounting/utils/numberToWordsBD';
import { checkForConfirmation } from '@accounting/utils/other-text';
import { printNode } from '@accounting/utils/printNode';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import ChequeDesigner from './ChequeDesigner';
import ChequePrintSheet, { buildChequePageStyle } from './ChequePrintSheet';
import ChequePropertiesPanel from './ChequePropertiesPanel';
import {
  buildChequeFormDefaults,
  chequeFormSchema,
  PAYEE_MAX_LENGTH,
  sanitizeChequeAmountInput
} from './chequeForm';
import {
  buildChequePlaceholders,
  buildChequeTexts,
  DEFAULT_CHEQUE_TEMPLATE,
  normalizeTemplate,
  updateTemplateElement,
  updateTemplateSettings
} from './chequeTemplate';
import {
  exportChequeTemplate,
  loadChequeTemplate,
  readImportedChequeTemplate,
  saveChequeTemplate
} from './chequeTemplateStore';
import styles from './chequePrinting.module.css';

const { MOTHER_MENU, CHEQUE_PRINTING } = BREADCRUMB_TEXT.chequeManagement;

/**
 * Cheque Printing - fill in the cheque, then print the text straight onto a
 * pre-printed leaf.
 *
 * Two independent halves:
 *  - the cheque DETAILS (an RHF form; never stored), and
 *  - the LAYOUT (where each value lands on the leaf, in mm). Editable live in
 *    the designer, printed as-is even when unsaved, and kept in this browser
 *    until it moves to the DB - see chequeTemplateStore.js.
 */
const ChequePrinting = () => {
  const { hasViewPermission } = useAccessPermission();

  // ---------------------------------------------------------------- details
  const defaultValues = useMemo(buildChequeFormDefaults, []);
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({ resolver: yupResolver(chequeFormSchema), defaultValues });

  const values = useWatch({ control });

  // Same converter and currency rule as the voucher's amount in words.
  const amountInWords = useMemo(() => {
    const amount = Number(values?.amount);
    return Number.isFinite(amount) && amount > 0
      ? convertAmountToWords(amount, resolveCurrencyCode())
      : '';
  }, [values?.amount]);

  useEffect(() => {
    setValue('amountInWords', amountInWords);
  }, [amountInWords, setValue]);

  // ----------------------------------------------------------------- layout
  const initialTemplate = useMemo(loadChequeTemplate, []);
  const [savedTemplate, setSavedTemplate] = useState(initialTemplate);
  const [template, setTemplate] = useState(initialTemplate);
  const [selectedId, setSelectedId] = useState(null);
  const importInputRef = useRef(null);

  // normalizeTemplate builds every template with the same key order, so the
  // serialised forms are directly comparable.
  const isLayoutDirty = useMemo(
    () => JSON.stringify(template) !== JSON.stringify(savedTemplate),
    [template, savedTemplate]
  );

  useEffect(() => {
    if (!isLayoutDirty) return undefined;
    const warnBeforeLeaving = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
  }, [isLayoutDirty]);

  const texts = useMemo(
    () => buildChequeTexts({ ...values, amountInWords }, template),
    [values, amountInWords, template]
  );
  const placeholders = useMemo(
    () => buildChequePlaceholders(template),
    [template]
  );
  // The alignment test shows every field, filled or not.
  const testTexts = useMemo(
    () =>
      Object.fromEntries(
        Object.keys(placeholders).map((id) => [
          id,
          texts[id] || placeholders[id]
        ])
      ),
    [texts, placeholders]
  );

  const handleElementChange = (id, patch) =>
    setTemplate((current) => updateTemplateElement(current, id, patch));

  const handleSettingsChange = (patch) =>
    setTemplate((current) => updateTemplateSettings(current, patch));

  const handleSaveLayout = () => {
    if (saveChequeTemplate(template)) {
      setSavedTemplate(template);
      notifySuccess('Cheque layout saved in this browser');
    } else {
      notifyError(
        'This browser would not store the layout. Export it instead.'
      );
    }
  };

  const handleDiscardLayout = () => setTemplate(savedTemplate);

  const handleResetLayout = async () => {
    const confirmed = await checkForConfirmation({
      title: 'Reset layout?',
      msg: 'Every field goes back to its default position. Nothing is stored until you click Save layout.',
      confirmButtonText: 'Reset'
    });
    if (confirmed) setTemplate(normalizeTemplate(DEFAULT_CHEQUE_TEMPLATE));
  };

  const handleImportLayout = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      setTemplate(await readImportedChequeTemplate(file));
      notifySuccess('Layout imported - check it, then Save layout to keep it');
    } catch {
      notifyError('That file is not a cheque layout.');
    }
  };

  // ------------------------------------------------------------------ print
  const printSheetRef = useRef(null);
  const testSheetRef = useRef(null);
  const pageStyle = useMemo(() => buildChequePageStyle(template), [template]);

  const handlePrintCheque = handleSubmit(() =>
    printNode(printSheetRef.current, { pageStyle, title: 'Cheque' })
  );

  const handlePrintAlignmentTest = () =>
    printNode(testSheetRef.current, {
      pageStyle,
      title: 'Cheque alignment test'
    });

  if (!hasViewPermission) {
    return (
      <Fragment>
        <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={CHEQUE_PRINTING} />
        <UnauthorizedError />
      </Fragment>
    );
  }

  return (
    <Fragment>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={CHEQUE_PRINTING}
        actions={[
          {
            key: 'export-layout',
            label: 'Export layout',
            icon: <MdFileDownload />,
            onClick: () => exportChequeTemplate(template)
          },
          {
            key: 'import-layout',
            label: 'Import layout',
            icon: <MdFileUpload />,
            onClick: () => importInputRef.current?.click()
          },
          {
            key: 'reset-layout',
            label: 'Reset layout to default',
            icon: <MdRestartAlt />,
            variant: 'danger',
            onClick: handleResetLayout
          }
        ]}
      />
      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={handleImportLayout}
      />

      <div className="card">
        <div className="card-header border-bottom">
          <h4 className="card-title mb-0">Cheque details</h4>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-12 col-md-4 col-xl-3">
              <CommonInputFields
                label="Cheque Date"
                type="datePicker"
                name="chequeDate"
                control={control}
                errors={errors}
                canEdit
                required
                noBottomMargin
              />
            </div>
            <div className="col-12 col-md-8 col-xl-5">
              <CommonInputFields
                label="Pay To"
                type="text"
                name="payeeName"
                placeholder="Payee name"
                control={control}
                errors={errors}
                maxLength={PAYEE_MAX_LENGTH}
                required
                noBottomMargin
              />
            </div>
            <div className="col-12 col-md-4 col-xl-4">
              <CommonInputFields
                label="Amount"
                type="text"
                name="amount"
                placeholder="0.00"
                control={control}
                errors={errors}
                inputMode="decimal"
                style={{ minHeight: '2.7rem', textAlign: 'right' }}
                groupSeparatedAmount
                onChangeCustom={sanitizeChequeAmountInput}
                required
                noBottomMargin
              />
            </div>
            <div className="col-12 col-md-8 col-xl-9">
              <CommonInputFields
                label="Amount in Words"
                type="textarea"
                name="amountInWords"
                control={control}
                errors={errors}
                rows={2}
                disabled
                noBottomMargin
              />
            </div>
            <div className="col-12 col-xl-3 d-flex align-items-end">
              <CommonInputFields
                type="checkbox"
                name="isAccountPayee"
                text="Print “A/c Payee”"
                control={control}
                errors={errors}
                noBottomMargin
              />
            </div>
          </div>
        </div>
        <div className="card-footer border-top d-flex justify-content-end">
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="d-inline-flex align-items-center gap-1"
            onClick={handlePrintCheque}
            data-testid="cheque-print">
            <MdPrint size="1.15em" /> Print cheque
          </Button>
        </div>
      </div>

      <div className="card">
        <div className="card-header border-bottom d-flex flex-wrap align-items-center gap-2">
          <h4 className="card-title mb-0 me-auto">
            Cheque layout
            <span className={styles.templateName}>{template.name}</span>
            {isLayoutDirty && (
              <Badge bg="warning" text="dark" className="ms-2 align-middle">
                Unsaved changes
              </Badge>
            )}
          </h4>
          <Button
            type="button"
            variant="outline-secondary"
            size="sm"
            className="d-inline-flex align-items-center gap-1"
            onClick={handlePrintAlignmentTest}
            data-testid="cheque-print-test">
            <MdPrint size="1.15em" /> Print alignment test
          </Button>
          <Button
            type="button"
            variant="outline-secondary"
            size="sm"
            className="d-inline-flex align-items-center gap-1"
            onClick={handleDiscardLayout}
            disabled={!isLayoutDirty}>
            <MdUndo size="1.15em" /> Discard changes
          </Button>
          <Button
            type="button"
            variant="success"
            size="sm"
            className="d-inline-flex align-items-center gap-1"
            onClick={handleSaveLayout}
            disabled={!isLayoutDirty}
            data-testid="cheque-layout-save">
            <MdSave size="1.15em" /> Save layout
          </Button>
        </div>
        <div className="card-body">
          <div className={styles.workbench}>
            <ChequeDesigner
              template={template}
              texts={texts}
              placeholders={placeholders}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onMoveElement={handleElementChange}
            />
            <ChequePropertiesPanel
              template={template}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onElementChange={handleElementChange}
              onSettingsChange={handleSettingsChange}
            />
          </div>
          <p className={`${styles.hint} mb-0 mt-3`}>
            In the print dialog choose Scale 100% (not “Fit to page”), Margins
            Default or None, turn Headers and footers off, and feed the leaf
            through the printer&apos;s manual tray. Calibrate first with an
            alignment test on plain paper held against a real leaf.
          </p>
        </div>
      </div>

      {/* Print sources. Never shown; printNode copies their markup into its
          own frame when a print starts. */}
      <div className={styles.printSource} aria-hidden="true">
        <ChequePrintSheet
          ref={printSheetRef}
          template={template}
          texts={texts}
        />
        <ChequePrintSheet
          ref={testSheetRef}
          template={template}
          texts={testTexts}
          showGuides
        />
      </div>
    </Fragment>
  );
};

export default ChequePrinting;
