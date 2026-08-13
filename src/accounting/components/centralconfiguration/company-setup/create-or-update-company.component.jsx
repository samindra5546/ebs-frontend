import { yupResolver } from '@hookform/resolvers/yup';
import { useContext, useEffect, useMemo } from 'react';
import { Button, Tab, Tabs } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

import SectionTitle from '@/common/components/SectionTitle';
import { ThemeContext } from '@/context/ThemeContext';
import { API } from '@accounting/api/endpoints';
import AccImageUploader from '@accounting/components/common/AccImageUploader';
import CommonInputFields, {
  CustomCheckbox,
  Label
} from '@accounting/components/common/CommonInputFields';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import { ACCOUNTING_BASE_URL } from '@/constants/ServerEndpoints';
import { getFileUrl } from '@/utilities/fileUrlUtils';
import { CRUD_ACTION_TYPE } from '@accounting/utils/crudActionTypes';
import { notifySuccess, notifyWarning } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';
import companyValidationSchema from '../validation/company-validation-schema';
import {
  ADDRESS_TEXT_FIELDS,
  CONTACT_FIELDS,
  CURRENCY_LOCKED_PREFIX,
  DEFAULT_VALUES,
  FIELD_COL,
  HALF_COL,
  IDENTITY_FIELDS,
  IMAGE_UPLOAD_FIELDS,
  SWITCH_COL,
  TEXT_FIELD_MAP
} from './company-setup.constants';
import ReportingCurrencyRepeater from './ReportingCurrencyRepeater';

export const CreateOrUpdateCompany = ({
  editItem,
  title,
  refetch,
  viewMode = false,
  onDone,
  currencyRes,
  currencyLoading = false,
  countryRes,
  countryLoading = false,
  currencyLocked = false
}) => {
  const isEdit = title === CRUD_ACTION_TYPE.UPDATE;

  const { selectedTheme } = useContext(ThemeContext);
  const isDark = selectedTheme === 'dark';

  const schema = useMemo(() => companyValidationSchema(), []);

  const countryOptions = countryRes?.data ?? [];

  const currencyOptions = useMemo(
    () =>
      (currencyRes?.data ?? []).map((c) => {
        const code = c?.code ?? c?.currencyCode ?? c?.isoCode ?? '';
        const cName = c?.currencyName ?? c?.name ?? c?.title ?? '';
        return {
          ...c,
          code,
          displayLabel: cName ? `${cName} (${code})` : code
        };
      }),
    [currencyRes]
  );

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: DEFAULT_VALUES
  });

  const selectedBaseCode = watch('baseCurrencyCode');
  const hasIATARate = watch('hasIATARate');

  useEffect(() => {
    if (isEdit && editItem?.id) {
      reset({
        name: editItem?.name || '',
        code: editItem?.code || '',
        logo: editItem?.logoUrl?.filePath
          ? getFileUrl(ACCOUNTING_BASE_URL, editItem.logoUrl.filePath, true)
          : null,
        favicon: editItem?.faviconUrl?.filePath
          ? getFileUrl(ACCOUNTING_BASE_URL, editItem.faviconUrl.filePath, true)
          : null,
        address: editItem?.address || '',
        district: editItem?.district || '',
        division: editItem?.division || '',
        country: editItem?.country || '',
        taxId: editItem?.taxId || '',
        vatRegistrationNo: editItem?.vatRegistrationNo || '',
        phone: editItem?.phone || '',
        mobile: editItem?.mobile || '',
        email: editItem?.email || '',
        website: editItem?.website || '',
        isMultiCurrency: editItem?.isMultiCurrency ?? false,
        isMultiBranch: editItem?.isMultiBranch ?? false,
        hasIATARate: editItem?.hasIATARate ?? false,
        baseCurrencyCode: editItem?.baseCurrencyCode || '',
        reportingCurrencies: (
          editItem?.reportingCurrencies ||
          editItem?.reportingCurrencyIds ||
          []
        ).map((r) => ({
          code: r?.code ?? r?.Code ?? '',
          // `initialRate` is the pre-split shape: a record saved before the
          // Bank/IATA columns existed carries one figure that was both.
          initialBankRate:
            r?.initialBankRate ??
            r?.InitialBankRate ??
            r?.initialRate ??
            r?.InitialRate ??
            '',
          initialIATARate:
            r?.initialIATARate ??
            r?.InitialIATARate ??
            r?.initialRate ??
            r?.InitialRate ??
            ''
        }))
      });
    }
  }, [isEdit, editItem, reset]);

  const onSuccess = (message) => {
    const isWarning = (message || '')
      .trim()
      .toLowerCase()
      .startsWith(CURRENCY_LOCKED_PREFIX);
    if (isWarning) {
      notifyWarning(message);
    } else {
      notifySuccess(message);
    }
    refetch();
    onDone?.();
  };

  const handleCancel = () => {
    reset();
    onDone?.();
  };

  const { mutate: addCompany, isLoading: addLoading } = usePost(
    API.AddCompany,
    onSuccess,
    undefined,
    true
  );

  const { mutate: updateCompany, isLoading: updateLoading } = usePut(
    API.UpdateCompany,
    onSuccess,
    true
  );

  const buildFormData = (data) => {
    const formData = new FormData();

    Object.entries(TEXT_FIELD_MAP).forEach(([apiKey, formKey]) => {
      formData.append(apiKey, data[formKey] ?? '');
    });

    formData.append('IsMultiCurrency', data.isMultiCurrency ? 'true' : 'false');
    formData.append('IsMultiBranch', data.isMultiBranch ? 'true' : 'false');
    formData.append('HasIATARate', data.hasIATARate ? 'true' : 'false');

    if (data.baseCurrencyCode) {
      formData.append('BaseCurrencyCode', data.baseCurrencyCode);
    }

    if (data.logo instanceof File) formData.append('LogoUrl', data.logo);
    if (data.favicon instanceof File)
      formData.append('FaviconUrl', data.favicon);

    // Shape: [{ Id, Code, InitialBankRate, InitialIATARate }]. `Id` is the
    // CURRENCY id, which the repeater doesn't store - it keeps only the code -
    // so it is resolved back from the currency master list here.
    //
    // With "Has IATA Rate" off the two rates are the same figure; the repeater
    // already mirrors Bank into IATA in form state, and the `?? bankRate`
    // fallback covers a row that somehow never went through that effect.
    const reporting = (data.reportingCurrencies || [])
      .filter((r) => r?.code)
      .map((r) => {
        const bankRate = Number(r.initialBankRate);
        const iataRate = data.hasIATARate
          ? Number(r.initialIATARate)
          : bankRate;

        return {
          Id: currencyOptions.find((c) => c?.code === r.code)?.id ?? null,
          Code: r.code,
          InitialBankRate: bankRate,
          InitialIATARate: Number.isFinite(iataRate) ? iataRate : bankRate
        };
      });
    formData.append('ReportingCurrencyCodes', JSON.stringify(reporting));

    return formData;
  };

  const onSubmit = (data) => {
    const formData = buildFormData(data);

    // console.log('formattedPayload', formData);
    // for (const [key, value] of formData.entries()) {
    //   console.log(key, value);
    // }

    if (isEdit) {
      formData.append('Id', editItem?.id);
      updateCompany(formData);
    } else {
      addCompany(formData);
    }
  };

  const isSaving = addLoading || updateLoading;

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)}>
          <fieldset
            disabled={viewMode}
            className="border-0 p-0 m-0"
            style={{ minInlineSize: 'auto' }}>
            <div className="row g-4">
              <section className={`${HALF_COL} d-flex flex-column`}>
                <SectionTitle>Company Identity</SectionTitle>
                <div className="row g-3">
                  {IDENTITY_FIELDS.map((field) => (
                    <div className={FIELD_COL} key={field.name}>
                      <CommonInputFields
                        label={field.label}
                        name={field.name}
                        type="text"
                        placeholder={field.placeholder}
                        required={field.required}
                        control={control}
                        errors={errors}
                        floatingLabel
                      />
                    </div>
                  ))}
                </div>

                <div className="row g-3 mt-1 flex-grow-1">
                  {IMAGE_UPLOAD_FIELDS.map((field) => (
                    <div
                      className="col-12 col-sm-6 d-flex flex-column"
                      key={field.name}>
                      <AccImageUploader
                        control={control}
                        name={field.name}
                        label={field.label}
                        required
                        formats={field.formats}
                        maxSizeInMb={field.maxSizeInMb}
                        recommendedSize={field.recommendedSize}
                        disabled={viewMode}
                      />
                    </div>
                  ))}
                </div>
              </section>

              <section className={HALF_COL}>
                <SectionTitle>Currency &amp; Branch Settings</SectionTitle>
                <div className="row g-3">
                  <div className={SWITCH_COL}>
                    <CustomCheckbox
                      name="isMultiCurrency"
                      control={control}
                      text="Multi Currency"
                      type="switch"
                      disabled={currencyLocked}
                    />
                  </div>
                  <div className={SWITCH_COL}>
                    <CustomCheckbox
                      name="isMultiBranch"
                      control={control}
                      text="Multi Branch"
                      type="switch"
                      disabled={currencyLocked}
                    />
                  </div>
                  <div className={SWITCH_COL}>
                    <CustomCheckbox
                      name="hasIATARate"
                      control={control}
                      text="Has IATA Rate"
                      type="switch"
                      disabled={currencyLocked}
                    />
                  </div>
                  <div className={FIELD_COL}>
                    <CommonInputFields
                      label="Base Currency"
                      name="baseCurrencyCode"
                      type="searchableDropdown"
                      placeholder="Select base currency"
                      required
                      control={control}
                      errors={errors}
                      floatingLabel
                      options={currencyOptions}
                      labelKey="displayLabel"
                      valueKey="code"
                      isClearable
                      optionMaxWidth="300px"
                      isLoading={currencyLoading}
                      readOnly={viewMode || currencyLocked}
                      noBottomMargin
                    />
                  </div>
                  <div className="col-12">
                    <Label label="Reporting Currency" />
                    <ReportingCurrencyRepeater
                      control={control}
                      setValue={setValue}
                      hasIATARate={hasIATARate}
                      name="reportingCurrencies"
                      currencyOptions={currencyOptions}
                      baseCurrencyCode={selectedBaseCode}
                      errors={errors}
                      disabled={viewMode || currencyLocked}
                    />
                    {!viewMode && currencyLocked && (
                      <p className="text-muted m-0 mt-1">
                        Currency and branch settings are locked because
                        transaction records already exist.
                      </p>
                    )}
                  </div>
                </div>
              </section>
            </div>
          </fieldset>

          <Tabs defaultActiveKey="general" className="mb-2 mt-3">
            <Tab eventKey="general" title="General Information">
              <fieldset
                disabled={viewMode}
                className="border-0 p-0 m-0"
                style={{ minInlineSize: 'auto' }}>
                <div className="row g-4 pt-3">
                  <section className={HALF_COL}>
                    <SectionTitle>Address Information</SectionTitle>
                    <div className="row g-3">
                      <div className="col-12">
                        <CommonInputFields
                          label="Address"
                          name="address"
                          type="textarea"
                          placeholder="Enter address"
                          control={control}
                          errors={errors}
                          floatingLabel
                          rows={2}
                          style={{ minHeight: '2.7rem', height: 'auto' }}
                          noBottomMargin
                        />
                      </div>
                      {ADDRESS_TEXT_FIELDS.map((field) => (
                        <div className={FIELD_COL} key={field.name}>
                          <CommonInputFields
                            label={field.label}
                            name={field.name}
                            type="text"
                            placeholder={field.placeholder}
                            required={field.required}
                            control={control}
                            errors={errors}
                            floatingLabel
                            noBottomMargin
                          />
                        </div>
                      ))}
                      <div className={FIELD_COL}>
                        <CommonInputFields
                          label="Country"
                          name="country"
                          type="searchableDropdown"
                          placeholder="Select country"
                          required
                          control={control}
                          errors={errors}
                          floatingLabel
                          options={countryOptions}
                          labelKey="name"
                          valueKey="id"
                          isClearable
                          optionMaxWidth="300px"
                          isLoading={countryLoading}
                          readOnly={viewMode}
                        />
                      </div>
                    </div>
                  </section>

                  <section className={HALF_COL}>
                    <SectionTitle>Contact Information</SectionTitle>
                    <div className="row g-3">
                      {CONTACT_FIELDS.map((field) => (
                        <div className={FIELD_COL} key={field.name}>
                          <CommonInputFields
                            label={field.label}
                            name={field.name}
                            type="text"
                            placeholder={field.placeholder}
                            control={control}
                            errors={errors}
                            floatingLabel
                            noBottomMargin
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </fieldset>
            </Tab>
          </Tabs>

          {!viewMode && (
            <div className="d-flex align-items-center justify-content-end gap-3 pt-3 border-top">
              <Button
                variant={isDark ? 'outline-danger' : 'outline-secondary'}
                type="button"
                onClick={isEdit ? handleCancel : () => reset()}
                disabled={isSaving || (!isEdit && !isDirty)}>
                {isEdit ? FORM_TEXTS.CANCEL : FORM_TEXTS.CLEAR}
              </Button>

              <Button type="submit" variant="success" disabled={isSaving}>
                {isEdit ? FORM_TEXTS.UPDATE : FORM_TEXTS.SUBMIT}
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default CreateOrUpdateCompany;
