// --- third-party packages ---
import { memo, useMemo } from 'react';
import { useFormState, useWatch } from 'react-hook-form';

// --- @requisition module ---
import { API as REQUISITION_API } from '@requisition/api/endpoints';
import useRequisitionGET from '@requisition/hooks/useGet';
import {
  isAdvanceRequisitionType,
  isPartnerRequisitionType,
  mapPartnerOption,
  getPartnerLabel,
  hasPartnerDropdown,
  PARTNER_DROPDOWN
} from '@requisition/utils/requisitionPartner';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useGET from '@accounting/hooks/use-get.hook';
import { reconGlTypes } from '@accounting/utils/constants';

// Module-level so the query key keeps a stable identity across renders.
const PURCHASE_REFERENCE_PARAMS = { requisitionType: 1 };

/**
 * Partner Type + Partner, shown only while the selected requisition type is an
 * "Advance" one.
 *
 * Own component with its own `useWatch`/`useFormState`, for the same reason as
 * RequisitionFormField: the parent holds no form subscription, so anything that
 * needs a live value reads it itself instead of re-rendering the whole form.
 *
 * Partner Type comes from the requisition service; the Partner list comes from
 * the ACCOUNTING service (`@accounting/hooks/use-get`) - the supplier /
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
    name: ['partnerType', 'partnerId', 'advancePurpose']
  });

  // Payment For + Partner belong to Advance AND Payment requisitions; Advance
  // Purpose is Advance-only.
  const isAdvance = isAdvanceRequisitionType(requisitionTypes, requisitionType);
  const isPartnerType = isPartnerRequisitionType(
    requisitionTypes,
    requisitionType
  );

  // Partner Types come from the REQUISITION service
  // (api/Requisition/DropdownForPartnerTypes); the partner list below still
  // loads from the accounting service.
  const { data: partnerTypeRes } = useRequisitionGET({
    apiEndpoint: REQUISITION_API.GET_PARTNER_TYPE_DROPDOWN__URL,
    isEnable: isPartnerType
  });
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
    isPartnerType && Boolean(partnerSource)
  );
  const partnerOptions = useMemo(
    () => (partnerRes?.data ?? []).map(mapPartnerOption),
    [partnerRes]
  );

  // Advance Purpose comes from the requisition service (Advance only).
  const { data: advancePurposeRes } = useRequisitionGET({
    apiEndpoint: REQUISITION_API.GET_ADVANCE_PURPOSE_DROPDOWN__URL,
    isEnable: isAdvance
  });
  const advancePurposeOptions = useMemo(
    () => advancePurposeRes?.data ?? [],
    [advancePurposeRes]
  );

  // Purchase Reference: approved requisitions of the Purchase type
  // (`requisitionType` = 1 is the backend's id for Purchase).
  const { data: purchaseRefRes } = useRequisitionGET({
    apiEndpoint: REQUISITION_API.GET_APPROVED_REQUISITION_DROPDOWN__URL,
    queryParams: PURCHASE_REFERENCE_PARAMS,
    isEnable: isPartnerType
  });
  // The dropdown shows the requisition CODE as its label; `name` stays as the
  // fallback for a row that carries no code. The stored value is still the id.
  const purchaseRefOptions = useMemo(
    () =>
      (purchaseRefRes?.data ?? []).map((option) => ({
        ...option,
        // This endpoint's rows carry the code as `code` (see
        // useRequisitionLink); `requisitionCode` is tried too in case it moves.
        requisitionCode: option?.code || option?.requisitionCode || option?.name
      })),
    [purchaseRefRes]
  );

  // Label only - `partnerType` / `partnerId` and the payload are untouched. The
  // Partner label is the chosen Partner Type's own name, except Vendor, which
  // reads "Supplier"; nothing chosen yet keeps the generic "Partner".
  const partnerLabel = getPartnerLabel(partnerTypeOptions, partnerType);

  if (!isPartnerType) return null;

  return (
    <>
      <div className="col-xs-12 col-lg-6">
        <CommonInputFields
          control={control}
          errors={errors}
          type="searchableDropdown"
          name="requisitionRefId"
          label="Purchase Reference"
          placeholder="Select Purchase Reference"
          options={purchaseRefOptions}
          labelKey="requisitionCode"
          valueKey="id"
          isClearable
          // Options use the menu's full width (here and below); the
          // controller's 200px default cut names off mid-menu.
          optionMaxWidth="100%"
        />
      </div>
      {isAdvance && (
        <div className="col-xs-12 col-lg-6">
          <CommonInputFields
            control={control}
            errors={errors}
            type="searchableDropdown"
            name="advancePurpose"
            label="Advance Purpose"
            placeholder="Select Advance Purpose"
            options={advancePurposeOptions}
            labelKey="name"
            valueKey="id"
            // Required whenever it is shown (Advance only); the rule itself is
            // the `advancePurpose` check in the schema's
            // advance-partner-required test.
            required
            isClearable
            optionMaxWidth="100%"
          />
        </div>
      )}
      <div className="col-xs-12 col-lg-6">
        <CommonInputFields
          control={control}
          errors={errors}
          type="searchableDropdown"
          name="partnerType"
          label="Payment For"
          placeholder="Select Payment For"
          options={partnerTypeOptions}
          labelKey="name"
          valueKey="id"
          required
          isClearable
          optionMaxWidth="100%"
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
          label={partnerLabel}
          placeholder={`Select ${partnerLabel}`}
          options={partnerOptions}
          labelKey="name"
          valueKey="id"
          required
          isClearable
          optionMaxWidth="100%"
          disabled={!partnerSource}
        />
      </div>
    </>
  );
});

export default RequisitionPartnerFields;
