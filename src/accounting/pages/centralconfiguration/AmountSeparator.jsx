// --- third-party packages ---
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdModeEditOutline } from 'react-icons/md';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import Loading from '@accounting/components/common/Loading';
import useGET from '@accounting/hooks/use-get.hook';
import usePatch from '@accounting/hooks/use-patch.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { setAmountSeparator } from '@/utilities/localStorage';

const { CONFIG_TITLE_TXT, AMOUNT_SEPARATOR_TXT } = BREADCRUMB_TEXT.config;

const EXAMPLE_AMOUNTS = [100000, 1000000, 1234567.89];
const SAMPLE_AMOUNT = EXAMPLE_AMOUNTS[EXAMPLE_AMOUNTS.length - 1];

const formatExample = (amount, localeCode) => {
  try {
    return new Intl.NumberFormat(localeCode, {
      style: 'decimal',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  } catch {
    return String(amount);
  }
};

const SeparatorExample = ({ localeCode, name }) => {
  if (!localeCode) {
    return (
      <div className="text-muted">
        Select a separator to preview how amounts will look.
      </div>
    );
  }

  return (
    <div>
      <div className="fw-bold mb-2">{name || localeCode} — example</div>
      <ul className="list-unstyled mb-0">
        {EXAMPLE_AMOUNTS.map((amount) => (
          <li key={amount} className="font-monospace">
            {formatExample(amount, localeCode)}
          </li>
        ))}
      </ul>
    </div>
  );
};

export const AmountSeparator = () => {
  const { hasViewPermission } = useAccessPermission();

  const { data: dropdownRes, isLoading: dropdownLoading } = useGET(
    API.GetAmountSeparatorDropdown,
    {},
    hasViewPermission
  );

  const {
    data: currentRes,
    isLoading: currentLoading,
    refetch
  } = useGET(API.GetAmountSeparator, {}, hasViewPermission);

  const separatorOptions = useMemo(
    () =>
      (dropdownRes?.data ?? []).map((option) => ({
        ...option,
        displayLabel: `${option?.name ?? option?.code} · ${formatExample(SAMPLE_AMOUNT, option?.code)}`
      })),
    [dropdownRes]
  );
  const currentSeparator = currentRes?.data ?? null;

  const [viewMode, setViewMode] = useState(true);

  const { control, watch, reset, handleSubmit } = useForm({
    defaultValues: { code: '' }
  });

  const selectedCode = watch('code');

  const selectedOption = useMemo(
    () => separatorOptions.find((option) => option?.code === selectedCode),
    [separatorOptions, selectedCode]
  );

  useEffect(() => {
    reset({ code: currentSeparator?.code ?? '' });
  }, [currentSeparator?.code, reset]);

  const onSuccess = (message) => {
    notifySuccess(message);
    if (selectedOption) setAmountSeparator(selectedOption);
    setViewMode(true);
    refetch();
  };

  const { mutate: updateSeparator, isLoading: updating } = usePatch(
    API.PatchAmountSeparator,
    onSuccess
  );

  const onSubmit = ({ code }) => {
    const option = separatorOptions.find((item) => item?.code === code);
    if (!option) return;

    updateSeparator({ code: option.code, name: option.name ?? '' });
  };

  const handleEditClick = async () => {
    const confirmed = await checkForConfirmation({
      msg: 'Do you want to update the amount separator?',
      confirmButtonText: 'Yes'
    });
    if (confirmed) setViewMode(false);
  };

  const handleCancel = () => {
    reset({ code: currentSeparator?.code ?? '' });
    setViewMode(true);
  };

  const isLoading = dropdownLoading || currentLoading;

  const renderCardBody = () => {
    if (!hasViewPermission) {
      return (
        <div className="card-body">
          <UnauthorizedError />
        </div>
      );
    }

    if (isLoading) {
      return (
        <div className="card-body">
          <Loading />
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="card-body">
          <div className="row align-items-start">
            <div className="col-12 col-md-6 col-lg-4">
              <CommonInputFields
                label={AMOUNT_SEPARATOR_TXT}
                type={'searchableDropdown'}
                name={'code'}
                control={control}
                options={separatorOptions}
                labelKey={'displayLabel'}
                valueKey={'code'}
                optionMaxWidth={'100%'}
                placeholder={'Select amount separator'}
                readOnly={viewMode}
                required
                floatingLabel
                noBottomMargin
              />
            </div>

            <div className="col-12 col-md-6 col-lg-4 mt-3 mt-md-0">
              <SeparatorExample
                localeCode={selectedCode}
                name={selectedOption?.name}
              />
            </div>
          </div>
        </div>

        {!viewMode && (
          <div className="card-footer border-top d-flex justify-content-end gap-2">
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleCancel}
              disabled={updating}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="success"
              size="sm"
              disabled={updating || !selectedCode}>
              {updating ? 'Updating...' : 'Update'}
            </Button>
          </div>
        )}
      </form>
    );
  };

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={AMOUNT_SEPARATOR_TXT}
        motherMenu={CONFIG_TITLE_TXT}
      />

      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header border-bottom d-flex justify-content-between align-items-center">
              <h4 className="card-title mb-0">{AMOUNT_SEPARATOR_TXT}</h4>

              {hasViewPermission && viewMode && (
                <Button
                  variant="success"
                  size="sm"
                  className="d-inline-flex align-items-center gap-1"
                  onClick={handleEditClick}>
                  <MdModeEditOutline size={18} /> Edit
                </Button>
              )}
            </div>

            {renderCardBody()}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default AmountSeparator;
