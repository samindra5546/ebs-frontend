// --- third-party packages ---
import * as yup from 'yup';

// --- @requisition module ---
import {
  getPartnerLabel,
  isAdvanceRequisitionType,
  isPartnerRequisitionType,
  isStockRequisitionType
} from '@requisition/utils/requisitionPartner';

// Used only by the commented-out approvedBy / notifyTo rules below.
// const notifySchema = yup.object().shape({
//   value: yup.string().required('Notify email is required')
// });
//
// const approvedBySchema = yup.object().shape({
//   value: yup.string().required('Approved email is required')
// });

// The starred columns of the Requisition Details table (Unit Price loses its
// star on a Stock requisition, see `isStockRequisitionRow`). `amount` is
// derived (quantity x unit price) and has no rule of its own: a valid row can
// legitimately total less than 1 (e.g. 1 x 0.50), and an error on that disabled
// cell would be unfixable by the user. `specification` is UI-only and unchecked.
//
// Deliberately `yup.mixed()` + `.test()`, NOT `yup.string()/number()` with
// `.trim()`/transforms: the resolver hands `handleSubmit` yup's CAST values, so
// a casting schema would turn the unit price string ("1234.5") into a number
// and trim descriptions in the request body. These tests only read the value,
// so the payload stays byte-identical.
const isBlank = (value) =>
  value === undefined || value === null || String(value).trim() === '';

const requiredText = (label) =>
  yup.mixed().test('required', `${label} is required`, (v) => !isBlank(v));

// `optionalWhen(testContext)` lifts only `required`: a value that IS entered
// must still be a positive number. `function`, not an arrow - `this` is yup's
// test context. `.nullable()` so null counts as blank (a saved Stock row's
// price comes back null): yup 1.x would otherwise fail it with its own
// "cannot be null", before `required` / `optionalWhen` are even asked.
const requiredPositive = (label, minimum, optionalWhen = () => false) =>
  yup
    .mixed()
    .nullable()
    .test('required', `${label} is required`, function (v) {
      return !isBlank(v) || optionalWhen(this);
    })
    .test('positive', `${label} must be greater than 0`, (v) => {
      if (isBlank(v)) return true; // already reported by `required`
      const number = Number(String(v).replace(/,/g, ''));
      return Number.isFinite(number) && number >= minimum;
    });

// Is the requisition this detail row belongs to a Stock one? The type is on
// the form root: `this.from` lists a test's object ancestors nearest first, so
// for a field of a detail row the LAST entry is the whole form.
const isStockRequisitionRow = (testContext) =>
  isStockRequisitionType(
    testContext.from?.[testContext.from.length - 1]?.value?.requisitionType
  );

const requisitionDetailsSchema = yup.object().shape({
  // Item Description is the product picker. Text typed there and never picked
  // from the list must not pass: the field would show that text while the
  // previous (or no) product went out. `productSearch` holds that text and is
  // '' once a product is picked. Reported on `productId` because a pick
  // writes that field last, after clearing `productSearch`, so re-validating
  // it clears the message the moment a product is picked. A saved row with no
  // product (older requisitions) passes until its text is changed.
  // `.nullable()` is required - yup 1.x rejects null in a plain mixed() with
  // "cannot be null", which would fail every row without a product.
  productId: yup
    .mixed()
    .nullable()
    .test(
      'picked-from-list',
      'Select a product from the list',
      function (value) {
        return isBlank(this.parent?.productSearch) || !isBlank(value);
      }
    ),
  itemDescription: requiredText('Item Description'),
  quantity: requiredPositive('Quantity', 1),
  unit: requiredText('Unit'),
  // Optional on a Stock requisition (items come out of stock).
  unitPrice: requiredPositive(
    'Unit Price',
    Number.MIN_VALUE,
    isStockRequisitionRow
  )
});

const RequisitionSchema = yup.object({
  // priority: yup.string().required('Priority is required'),
  requisitionType: yup.string().required('Requisition Type is required'),
  departmentId: yup.string().required('Department is required'),
  subject: yup
    .string()
    .required('Subject is required')
    .max(250, 'Maximum 250 Characters allowed'),
  requiredDate: yup.date().required('Required Date is required')
  // Approver / Notify To are commented out together with their dropdowns on
  // the requisition creation form (RequisitionCreation.jsx).
  // approvedBy: yup
  //   .array()
  //   .of(approvedBySchema)
  //   .min(1, 'At least one Approver mail is required')
  //   .required('Approver mail is required'),
  // notifyTo: yup
  //   .array()
  //   .of(notifySchema)
  //   .min(1, 'At least one notify mail is required')
  //   .required('Notify mail is required')
  // requisitionDetails: yup.array().of(requisitionDetailsSchema)
});

// The default export is shared by the Create/Update, Approval and View screens,
// and Approval submits through it too - so it must NOT carry the detail-row
// rules: an approver cannot fix a saved row, and nothing on that screen would
// display the error, so a legacy row with a blank unit would silently block
// Approve/Reject. The row rules apply to data ENTRY only.
export const RequisitionCreateSchema = RequisitionSchema.shape({
  requisitionDetails: yup.array().of(requisitionDetailsSchema)
}).test({
  // Payment For (partnerType) + Partner are required for "Advance" and
  // "Payment" requisitions; Advance Purpose is required for "Advance" only (the
  // only type that shows it).
  // Object-level test (it reads requisitionType AND the partner fields) that
  // raises one error PER field, so each message prints under its own dropdown
  // and clears natively when the field is filled. The type is matched by its
  // fixed id (REQUISITION_TYPE), so it needs no form context.
  name: 'advance-partner-required',
  test: function (values) {
    if (!isPartnerRequisitionType(values?.requisitionType)) {
      return true;
    }

    // Messages follow the on-screen labels (Partner Type reads "Payment For";
    // the Partner field reads "Supplier" for a Vendor). Labels only - the field
    // names and payload keys are unchanged.
    const partnerLabel = getPartnerLabel(
      this.options?.context?.partnerTypes,
      values?.partnerType
    );

    const errors = [];
    if (!values?.partnerType) {
      errors.push(
        this.createError({
          path: 'partnerType',
          message: 'Payment For is required'
        })
      );
    }
    if (!values?.partnerId) {
      errors.push(
        this.createError({
          path: 'partnerId',
          message: `${partnerLabel} is required`
        })
      );
    }

    if (
      isAdvanceRequisitionType(values?.requisitionType) &&
      !values?.advancePurpose
    ) {
      errors.push(
        this.createError({
          path: 'advancePurpose',
          message: 'Advance Purpose is required'
        })
      );
    }

    return errors.length ? new yup.ValidationError(errors) : true;
  }
});

export default RequisitionSchema;

