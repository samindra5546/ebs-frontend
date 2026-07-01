import { yupResolver } from '@hookform/resolvers/yup';
import { useContext, useEffect, useMemo } from 'react';
import { Button, Tab, Tabs } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

import { ThemeContext } from '../../../../context/ThemeContext';
import {
  notifySuccess,
  notifyWarning
} from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import { getAttachmentUrl } from '../../../utils/attachmentUrl';
import { CRUD_ACTION_TYPE } from '../../../utils/crudActionTypes';
import { FORM_TEXTS } from '../../../utils/formText';
import AccImageUploader from '../../common/AccImageUploader';
import CommonInputFields, {
  CustomCheckbox,
  Label
} from '../../common/CommonInputFields';
import companyValidationSchema from '../validation/company-validation-schema';
import ReportingCurrencyRepeater from './ReportingCurrencyRepeater';

const HALF_COL = 'col-12 col-lg-6';
const FIELD_COL = 'col-12 col-sm-6';

const CURRENCY_LOCKED_PREFIX = 'base currency';

const SectionTitle = ({ children }) => (
  <h6
    className="text-primary fw-semibold text-uppercase pb-2 mb-3 border-bottom"
    style={{
      fontSize: '0.82rem',
      letterSpacing: '0.03em',
      borderLeft: '4px solid var(--primary)',
      paddingLeft: '0.6rem'
    }}>
    {children}
  </h6>
);

const TEXT_FIELD_MAP = {
  Name: 'name',
  Code: 'code',
  Address: 'address',
  District: 'district',
  Division: 'division',
  Country: 'country',
  TaxId: 'taxId',
  VatRegistrationNo: 'vatRegistrationNo',
  Phone: 'phone',
  Mobile: 'mobile',
  Email: 'email',
  Website: 'website'
};

const DEFAULT_VALUES = {
  name: '',
  code: '',
  logo: null,
  favicon: null,
  address: '',
  district: '',
  division: '',
  country: '',
  taxId: '',
  vatRegistrationNo: '',
  phone: '',
  mobile: '',
  email: '',
  website: '',
  isMultiCurrency: false,
  isMultiBranch: false,
  baseCurrencyCode: '',
  reportingCurrencies: []
};

export const CreateOrUpdateCompany = ({
  edititem,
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
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: DEFAULT_VALUES
  });

  const selectedBaseCode = watch('baseCurrencyCode');
  const reportingCurrencyOptions = useMemo(
    () =>
      currencyOptions.map((o) => ({
        ...o,
        disabled: !!selectedBaseCode && o.code === selectedBaseCode
      })),
    [currencyOptions, selectedBaseCode]
  );

  useEffect(() => {
    if (isEdit && edititem?.id) {
      reset({
        name: edititem?.name || '',
        code: edititem?.code || '',
        logo: getAttachmentUrl(edititem?.logoUrl) || null,
        favicon: getAttachmentUrl(edititem?.faviconUrl) || null,
        address: edititem?.address || '',
        district: edititem?.district || '',
        division: edititem?.division || '',
        country: edititem?.country || '',
        taxId: edititem?.taxId || '',
        vatRegistrationNo: edititem?.vatRegistrationNo || '',
        phone: edititem?.phone || '',
        mobile: edititem?.mobile || '',
        email: edititem?.email || '',
        website: edititem?.website || '',
        isMultiCurrency: edititem?.isMultiCurrency ?? false,
        isMultiBranch: edititem?.isMultiBranch ?? false,
        baseCurrencyCode: edititem?.baseCurrencyCode || '',
        reportingCurrencies: (
          edititem?.reportingCurrencies ||
          edititem?.reportingCurrencyIds ||
          []
        ).map((r) => ({
          code: r?.code ?? r?.Code ?? '',
          initialRate: r?.initialRate ?? r?.InitialRate ?? ''
        }))
      });
    }
  }, [isEdit, edititem, reset]);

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

    if (data.baseCurrencyCode) {
      formData.append('BaseCurrencyCode', data.baseCurrencyCode);
    }

    if (data.logo instanceof File) formData.append('LogoUrl', data.logo);
    if (data.favicon instanceof File)
      formData.append('FaviconUrl', data.favicon);

    const reporting = (data.reportingCurrencies || [])
      .filter((r) => r?.code)
      .map((r) => ({ code: r.code, initialRate: Number(r.initialRate) }));
    formData.append('ReportingCurrencyCodes', JSON.stringify(reporting));

    return formData;
  };

  const onSubmit = (data) => {
    const formData = buildFormData(data);

    if (isEdit) {
      formData.append('Id', edititem?.id);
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
                  <div className={FIELD_COL}>
                    <CommonInputFields
                      label="Company Name"
                      name="name"
                      type="text"
                      placeholder="Enter company name"
                      required
                      control={control}
                      errors={errors}
                      floatingLabel
                    />
                  </div>
                  <div className={FIELD_COL}>
                    <CommonInputFields
                      label="Company Short Code"
                      name="code"
                      type="text"
                      placeholder="Enter short code"
                      required
                      control={control}
                      errors={errors}
                      floatingLabel
                    />
                  </div>
                </div>

                <div className="row g-3 mt-1 flex-grow-1">
                  <div className="col-12 col-sm-6 d-flex flex-column">
                    <AccImageUploader
                      control={control}
                      name="logo"
                      label="Logo"
                      required
                      formats={['png', 'svg']}
                      maxSizeInMb={5}
                      recommendedSize="240 × 80 px"
                      disabled={viewMode}
                    />
                  </div>
                  <div className="col-12 col-sm-6 d-flex flex-column">
                    <AccImageUploader
                      control={control}
                      name="favicon"
                      label="Favicon"
                      required
                      formats={['png', 'svg', 'ico']}
                      maxSizeInMb={1}
                      recommendedSize="32 × 32 px"
                      disabled={viewMode}
                    />
                  </div>
                </div>
              </section>

              <section className={HALF_COL}>
                <SectionTitle>Currency &amp; Branch Settings</SectionTitle>
                <div className="row g-3">
                  <div className={FIELD_COL}>
                    <div
                      className="border rounded d-flex align-items-center px-3"
                      style={{ minHeight: '2.7rem' }}>
                      <CustomCheckbox
                        name="isMultiCurrency"
                        control={control}
                        text="Multi Currency"
                        type="switch"
                      />
                    </div>
                  </div>
                  <div className={FIELD_COL}>
                    <div
                      className="border rounded d-flex align-items-center px-3"
                      style={{ minHeight: '2.7rem' }}>
                      <CustomCheckbox
                        name="isMultiBranch"
                        control={control}
                        text="Multi Branch"
                        type="switch"
                      />
                    </div>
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
                      name="reportingCurrencies"
                      currencyOptions={reportingCurrencyOptions}
                      errors={errors}
                      disabled={viewMode || currencyLocked}
                    />
                    {!viewMode && currencyLocked && (
                      <p
                        className="text-muted m-0 mt-1"
                        style={{ fontSize: '0.72rem' }}>
                        Base and reporting currencies are locked because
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
                      <div className={FIELD_COL}>
                        <CommonInputFields
                          label="District"
                          name="district"
                          type="text"
                          placeholder="District"
                          required
                          control={control}
                          errors={errors}
                          floatingLabel
                          noBottomMargin
                        />
                      </div>
                      <div className={FIELD_COL}>
                        <CommonInputFields
                          label="Division"
                          name="division"
                          type="text"
                          placeholder="Division"
                          control={control}
                          errors={errors}
                          floatingLabel
                          noBottomMargin
                        />
                      </div>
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
                      <div className={FIELD_COL}>
                        <CommonInputFields
                          label="Phone"
                          name="phone"
                          type="text"
                          placeholder="Enter phone"
                          control={control}
                          errors={errors}
                          floatingLabel
                          noBottomMargin
                        />
                      </div>
                      <div className={FIELD_COL}>
                        <CommonInputFields
                          label="Mobile"
                          name="mobile"
                          type="text"
                          placeholder="Enter mobile"
                          control={control}
                          errors={errors}
                          floatingLabel
                          noBottomMargin
                        />
                      </div>
                      <div className={FIELD_COL}>
                        <CommonInputFields
                          label="Email"
                          name="email"
                          type="text"
                          placeholder="Enter email"
                          control={control}
                          errors={errors}
                          floatingLabel
                          noBottomMargin
                        />
                      </div>
                      <div className={FIELD_COL}>
                        <CommonInputFields
                          label="Website"
                          name="website"
                          type="text"
                          placeholder="https://www.example.com"
                          control={control}
                          errors={errors}
                          floatingLabel
                          noBottomMargin
                        />
                      </div>
                      <div className={FIELD_COL}>
                        <CommonInputFields
                          label="TAX ID"
                          name="taxId"
                          type="text"
                          placeholder="Enter TAX ID"
                          control={control}
                          errors={errors}
                          floatingLabel
                          noBottomMargin
                        />
                      </div>
                      <div className={FIELD_COL}>
                        <CommonInputFields
                          label="VAT Registration No"
                          name="vatRegistrationNo"
                          type="text"
                          placeholder="Enter VAT registration no"
                          control={control}
                          errors={errors}
                          floatingLabel
                          noBottomMargin
                        />
                      </div>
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

