// --- third-party packages ---
import React, { Fragment, useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdModeEditOutline } from 'react-icons/md';

// --- other modules ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useGET from '@accounting/hooks/use-get.hook';
import usePatch from '@accounting/hooks/use-patch.hook';
import { notifySuccess } from '@accounting/utils/customToast';

// Fallback shown only until the dropdown options (which carry the real,
// per-mode `message`) have loaded at least once.
const FALLBACK_DESCRIPTION =
  'Controls how vouchers move through the posting workflow (e.g. maker-checker-approver vs maker-posting-checker).';

const SETTINGS_ROWS = [{ id: 1, label: 'Voucher Posting Mode' }];

const VoucherPostingMode = () => {
  const {
    data,
    isLoading,
    refetch
  } = useGET(API.GetVoucherPostingMode, null, true);

  const savedMode = data?.data || null;

  // Same dropdown the field itself uses, fetched here too so the
  // description can look up the currently selected/saved mode's own
  // `message` - the field's onChangeHandler only gives us the option at the
  // moment of selection, not on initial load of a saved value.
  const { data: postingModeOptionsData } = useGET(API.VoucherPostingModeDropdown, null, true);
  const postingModeOptions = Array.isArray(postingModeOptionsData?.data)
    ? postingModeOptionsData.data
    : [];

  const [viewMode, setViewMode] = useState(true);
  const effectiveViewMode = savedMode ? viewMode : false;

  // Holds the full { code, name } option selected from the dropdown -
  // the field's own RHF value only ever stores `code` (valueKey), so name
  // has to be tracked separately for the PATCH payload.
  const [selectedOption, setSelectedOption] = useState(null);

  const { control, handleSubmit, reset } = useForm({
    defaultValues: { voucherPostingMode: '' }
  });

  useEffect(() => {
    if (!savedMode) return;
    reset({ voucherPostingMode: savedMode?.code ?? '' });
    setSelectedOption({ code: savedMode?.code, name: savedMode?.name });
  }, [savedMode, reset]);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    setViewMode(true);
  };

  const { mutate: saveVoucherPostingMode, isLoading: isSaving } = usePatch(
    API.PatchVoucherPostingMode,
    onSuccess
  );

  const handleEditClick = () => setViewMode(false);

  const handleCancel = () => {
    reset({ voucherPostingMode: savedMode?.code ?? '' });
    setSelectedOption(
      savedMode ? { code: savedMode?.code, name: savedMode?.name } : null
    );
    setViewMode(true);
  };

  const onSubmit = () => {
    saveVoucherPostingMode({
      code: selectedOption?.code ?? '',
      name: selectedOption?.name ?? ''
    });
  };

  const headings = [
    { label: 'Configuration', key: 'label' },
    {
      label: 'Value',
      key: 'value',
      render: () => (
        <CommonInputFields
          name="voucherPostingMode"
          type="searchableDropdown"
          placeholder="Select voucher posting mode"
          control={control}
          errors={{}}
          asyncOptionsUrl={API.VoucherPostingModeDropdown}
          labelKey="name"
          valueKey="code"
          isClearable
          optionMaxWidth="300px"
          noBottomMargin
          readOnly={effectiveViewMode}
          onChangeHandler={(option) => setSelectedOption(option)}
        />
      )
    },
    {
      label: 'Description',
      key: 'description',
      className: 'text-muted',
      render: () => {
        const currentCode = selectedOption?.code ?? savedMode?.code ?? null;
        const message = postingModeOptions.find((opt) => opt?.code === currentCode)?.message;
        return message ?? FALLBACK_DESCRIPTION;
      }
    }
  ];

  return (
    <Fragment>
      <AccPageTitle
        activeMenu="Voucher Posting Mode"
        motherMenu="System Config"
      />

      <div className="card">
        <div className="card-header border-bottom d-flex justify-content-between align-items-center">
          <h4 className="card-title mb-0">Voucher Posting Mode</h4>

          {savedMode && effectiveViewMode && (
            <Button
              variant="success"
              size="sm"
              className="d-inline-flex align-items-center gap-1"
              onClick={handleEditClick}>
              <MdModeEditOutline size={18} /> Edit
            </Button>
          )}
        </div>

        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* CommonTable always renders a leading SL column with no prop
                to opt out - hidden here via a scoped rule instead. */}
            <style>{`
              .voucher-posting-mode-table th:first-child,
              .voucher-posting-mode-table td:first-child {
                display: none;
              }
            `}</style>
            <div className="voucher-posting-mode-table">
              <CommonTable
                headings={headings}
                data={{ data: SETTINGS_ROWS }}
                isLoading={isLoading}
                page={1}
                size={SETTINGS_ROWS.length}
                disablePagination
              />
            </div>

            {!effectiveViewMode && (
              <div className="d-flex align-items-center justify-content-end gap-3 pt-3 mt-3 border-top">
                {savedMode && (
                  <Button
                    variant="outline-secondary"
                    type="button"
                    onClick={handleCancel}
                    disabled={isSaving}>
                    Cancel
                  </Button>
                )}

                <Button type="submit" variant="success" disabled={isSaving}>
                  {savedMode ? 'Update' : 'Save'}
                </Button>
              </div>
            )}
          </form>
        </div>
      </div>
    </Fragment>
  );
};

export default VoucherPostingMode;
