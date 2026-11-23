// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import Swal from 'sweetalert2';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import ResolveFailureAlert from '@reconciliation/components/ResolveFailureAlert';
import useGET from '@reconciliation/hooks/use-get.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import { noteStyle } from '@reconciliation/Utils/cancelBlocked';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import { reconGlTypes } from '@accounting/utils/constants';
import useLoadingSwal from '@accounting/utils/useLoadingSwal';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import useTopUpLookup from '../hooks/use-top-up-lookup.hook';
import { failureDetailsOf } from '../utils/topUpRun';

const CONSOLIDATED_ACCOUNTS_URL = `${API.TOPUP_LOOKUP_CONSOLIDATED_ACCOUNTS}?isActive=true&glCode=1&glCode=2&glCode=3&glCode=4&glCode=5`;

const toAccountOption = (gl) => ({
  ...gl,
  displayLabel: [gl?.accName, gl?.accountNo && `(${gl.accountNo})`]
    .filter(Boolean)
    .join(' ')
});

const settingsSchema = yup.object({
  advanceAccountId: yup
    .string()
    .required('Select the Advance from Customer account'),
  suspenseAccountId: yup.string().required('Select the Suspense account'),
  voucherCategoryId: yup.string().required('Select the voucher category')
});

const BranchAccount = ({ label, code, name }) => (
  <div className="col-12 col-md-6">
    <div className="text-muted fs-12">{label}</div>
    <div className="fw-semibold text-break">
      {code || name
        ? [name, code && `(${code})`].filter(Boolean).join(' ')
        : 'Not set'}
    </div>
  </div>
);

const TopUpReconciliationSettings = () => {
  const { hasViewPermission, hasUpdatePermission, hasAddPermission } =
    useAccessPermission();
  const canSave = hasUpdatePermission || hasAddPermission;
  const { TITLE_TEXT, PAGE_TITLE, CARD_TITLE } = BREADCRUMB_TEXT.topUpSettings;

  const { data, isFetching, isError, error, refetch } = useGET(
    API.TOPUP_SETTING_GET,
    null,
    hasViewPermission
  );
  const settings = data?.data ?? null;

  const { options: accounts, loading: accountsLoading } = useTopUpLookup(
    CONSOLIDATED_ACCOUNTS_URL,
    hasViewPermission,
    toAccountOption
  );
  const { options: voucherCategories, loading: categoriesLoading } =
    useTopUpLookup(API.TOPUP_LOOKUP_VOUCHER_CATEGORIES, hasViewPermission);

  const advanceOptions = useMemo(
    () =>
      accounts.filter(
        (gl) => gl.isReconGL && gl.reconGLFor === reconGlTypes.Customer
      ),
    [accounts]
  );
  const suspenseOptions = useMemo(
    () => accounts.filter((gl) => !gl.isReconGL),
    [accounts]
  );

  const formValues = useMemo(
    () => ({
      advanceAccountId: settings?.consolidateAdvanceGlId ?? '',
      suspenseAccountId: settings?.consolidateSuspenseGlId ?? '',
      voucherCategoryId: settings?.voucherCategoryId ?? ''
    }),
    [settings]
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty }
  } = useForm({ resolver: yupResolver(settingsSchema), values: formValues });

  const [failure, setFailure] = useState(null);

  const { mutate: save, isLoading: saving } = usePost(
    API.TOPUP_SETTING_SAVE,
    (message) => {
      notifySuccess(message || 'Top-up reconciliation settings saved');
      refetch();
    },
    (saveError) => setFailure(failureDetailsOf(saveError?.response?.data))
  );

  useLoadingSwal(saving, 'Saving Settings');

  const onSubmit = async (values) => {
    const { isConfirmed } = await Swal.fire({
      title: 'Save the settings?',
      text: "Each branch's own copy of the two accounts will be saved. Vouchers posted on Process use them.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, save',
      cancelButtonText: 'Cancel'
    });
    if (!isConfirmed) return;
    setFailure(null);
    save(values);
  };

  if (!hasViewPermission) {
    return (
      <>
        <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={PAGE_TITLE} />
        <UnauthorizedError />
      </>
    );
  }

  const fieldProps = {
    floatingLabel: true,
    noBottomMargin: true,
    errors,
    control,
    required: true
  };

  const renderBody = () => {
    if (isFetching && !settings) return <Loading />;
    if (isError && !settings)
      return (
        <div className="d-flex flex-column align-items-center gap-2 p-3">
          <p className="text-danger m-0">
            {error?.message || 'Could not load the settings.'}
          </p>
          <Button
            type="button"
            variant="outline-primary"
            size="sm"
            onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      );

    return (
      <form onSubmit={handleSubmit(onSubmit)}>
        {!settings?.isConfigured && (
          <div
            className="rounded py-2 px-3 mb-3 fs-12"
            style={noteStyle('warning')}>
            <div className="fw-bold">Not configured for this branch</div>A
            top-up reconciliation cannot be started until the accounts and the
            voucher category are saved.
          </div>
        )}

        <div className="row g-3">
          <div className="col-12 col-lg-4">
            <CommonInputFields
              name="advanceAccountId"
              label="Advance from Customer Account"
              type="searchableDropdown"
              options={advanceOptions}
              labelKey="displayLabel"
              valueKey="id"
              isLoading={accountsLoading}
              optionMaxWidth="400px"
              readOnly={!canSave || saving}
              {...fieldProps}
            />
            <small className="text-muted d-block mt-1">
              A consolidated customer sub-ledger account.
            </small>
          </div>
          <div className="col-12 col-lg-4">
            <CommonInputFields
              name="suspenseAccountId"
              label="Suspense Account"
              type="searchableDropdown"
              options={suspenseOptions}
              labelKey="displayLabel"
              valueKey="id"
              isLoading={accountsLoading}
              optionMaxWidth="400px"
              readOnly={!canSave || saving}
              {...fieldProps}
            />
            <small className="text-muted d-block mt-1">
              A consolidated plain account.
            </small>
          </div>
          <div className="col-12 col-lg-4">
            <CommonInputFields
              name="voucherCategoryId"
              label="Voucher Category"
              type="searchableDropdown"
              options={voucherCategories}
              labelKey="name"
              valueKey="id"
              isLoading={categoriesLoading}
              readOnly={!canSave || saving}
              {...fieldProps}
            />
          </div>
        </div>

        {settings?.isConfigured && (
          <div
            className="rounded p-3 mt-3"
            style={{ border: '1px solid var(--border-color)' }}>
            <div className="fw-bold mb-2">This branch&apos;s accounts</div>
            <div className="row g-2">
              <BranchAccount
                label="Advance from Customer"
                code={settings?.advanceGlCode}
                name={settings?.advanceGlName}
              />
              <BranchAccount
                label="Suspense"
                code={settings?.suspenseGlCode}
                name={settings?.suspenseGlName}
              />
            </div>
          </div>
        )}

        <ResolveFailureAlert
          failure={failure}
          fallback="The settings could not be saved."
        />

        <div className="d-flex flex-wrap justify-content-end gap-3 mt-3">
          <Button
            type="button"
            variant="danger"
            disabled={!isDirty || saving}
            onClick={() => {
              setFailure(null);
              reset(formValues);
            }}>
            Reset
          </Button>
          <Button
            type="submit"
            variant="success"
            disabled={!isDirty || saving || !canSave}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    );
  };

  return (
    <>
      <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={PAGE_TITLE} />
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
              <h4 className="card-title mb-0">{CARD_TITLE}</h4>
              {settings?.voucherCategoryName && (
                <span className="text-muted fs-12">
                  Voucher category: {settings.voucherCategoryName}
                </span>
              )}
            </div>
            <div className="card-body">{renderBody()}</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TopUpReconciliationSettings;
