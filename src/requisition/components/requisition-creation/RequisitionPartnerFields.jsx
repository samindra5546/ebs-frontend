// --- third-party packages ---
import { memo, useMemo } from 'react';
import { useFormState, useWatch } from 'react-hook-form';

// --- @requisition module ---
import {
  isAdvanceRequisitionType,
  mapPartnerOption,
  hasPartnerDropdown,
  PARTNER_DROPDOWN
} from '@requisition/utils/requisitionPartner';

// --- other modules ---
import { API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useGET from '@accounting/hooks/use-get.hook';

/**
 * Partner Type + Partner, shown only while the selected requisition type is an
 * "Advance" one.
 *
 * Own component with its own `useWatch`/`useFormState`, for the same reason as
 * RequisitionFormField: the parent holds no form subscription, so anything that
 * needs a live value reads it itself instead of re-rendering the whole form.
 *
 * Both dropdowns come from the ACCOUNTING service (`@accounting/hooks/use-get`),
 * not the requisition one - GetDropdownForReconGLFor and the supplier /
 * customer / bank / employee / feeder lists all live there.
 *
 * Hidden values are not cleared here - RequisitionCreateOrUpdate only puts
 * `partnerType` / `partnerId` in the payload while the type is Advance, so a
 * stale value can never be sent. (Clearing from an effect would also wipe the
 * values hydrated in edit mode before the type list has loaded.)
 */
const RequisitionPartnerFields = memo(function RequisitionPartnerFields({
  control,
  setValue,
  requisitionTypes
}) {
  const requisitionType = useWatch({ control, name: 'requisitionType' });
  const partnerType = useWatch({ control, name: 'partnerType' });
  const { errors } = useFormState({
    control,
    name: ['partnerType', 'partnerId']
  });

  const isAdvance = isAdvanceRequisitionType(requisitionTypes, requisitionType);

  const { data: partnerTypeRes } = useGET(
    API.RECON_GL_FOR_DD,
    null,
    isAdvance
  );
  const partnerTypeOptions = useMemo(
    () =>
      (partnerTypeRes?.data ?? []).filter((option) =>
        hasPartnerDropdown(option?.id)
      ),
    [partnerTypeRes]
  );

  const partnerSource = PARTNER_DROPDOWN[parseInt(partnerType)];
  const { data: partnerRes } = useGET(
    partnerSource?.endpoint,
    partnerSource?.params,
    isAdvance && Boolean(partnerSource)
  );
  const partnerOptions = useMemo(
    () => (partnerRes?.data ?? []).map(mapPartnerOption),
    [partnerRes]
  );

  if (!isAdvance) return null;

  return (
    <>
      <div className="col-xs-12 col-lg-6">
        <CommonInputFields
          control={control}
          errors={errors}
          type="searchableDropdown"
          name="partnerType"
          label="Partner Type"
          placeholder="Select Partner Type"
          options={partnerTypeOptions}
          labelKey="name"
          valueKey="id"
          required
          isClearable
          // User picks only: the partners listed belong to the OLD type, so the
          // chosen one is no longer valid.
          onChangeHandler={() => setValue('partnerId', '')}
        />
      </div>

      <div className="col-xs-12 col-lg-6">
        <CommonInputFields
          control={control}
          errors={errors}
          type="searchableDropdown"
          name="partnerId"
          label="Partner"
          placeholder="Select Partner"
          options={partnerOptions}
          labelKey="name"
          valueKey="id"
          required
          isClearable
          disabled={!partnerSource}
        />
      </div>
    </>
  );
});

export default RequisitionPartnerFields;
