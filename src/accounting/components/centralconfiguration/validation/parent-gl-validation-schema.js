import * as yup from 'yup';

// Full parent GL code length used when GL Settings has no usable
// `parentLength` - the value that was hardcoded in these rules before they
// became configurable.
export const FALLBACK_PARENT_GL_LENGTH = 5;

const digitsOfExactLength = (length) =>
  yup
    .string()
    .required('GL code is required')
    .matches(/^[0-9]*$/, 'only number allowed')
    .max(length, `Enter exact ${length} numbers`)
    .min(length, `Enter exact ${length} numbers`);

const sharedFields = {
  accName: yup.string().trim().required('GL Name is required'),
  accStatus: yup.boolean(),
  // accParentId: yup.number(),
  accTypeId: yup.number(),
  currencyCode: yup.string()
};

/**
 * Both schemas are FACTORIES rather than ready-made objects: the expected code
 * length comes from GL Settings (`parentLength`), so the rule - and the message
 * quoting that number - can only be built once the setting is known. Callers
 * should memoise the result, since useForm re-reads its resolver each render.
 *
 * @param {number} parentGlLength - full parent GL code length.
 */
export const ParentGlValidationSchemaAdd = (
  parentGlLength = FALLBACK_PARENT_GL_LENGTH
) =>
  yup
    .object({
      // On ADD the user types only the tail of the code: the parent's first
      // character is rendered as a fixed prefix beside the input, and
      // _handleSubmit concatenates the two before posting. So this field is one
      // character shorter than the finished code.
      accountNo: digitsOfExactLength(parentGlLength - 1),
      accParent: digitsOfExactLength(parentGlLength),
      ...sharedFields
    })
    .required();

export const ParentGlValidationSchemaEdit = (
  parentGlLength = FALLBACK_PARENT_GL_LENGTH
) =>
  yup
    .object({
      // On EDIT the field holds the whole, already-concatenated code - there is
      // no prefix being added - so it is the full length, not one less.
      accountNo: digitsOfExactLength(parentGlLength),
      accParent: digitsOfExactLength(parentGlLength),
      ...sharedFields
    })
    .required();
