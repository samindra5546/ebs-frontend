// --- third-party packages ---
import * as yup from 'yup';

// --- local ---
import { FEEDER_CODE_MAX_LENGTH, FEEDER_NAME_MAX_LENGTH } from './feederConfig';

const feederValidationSchema = yup
  .object({
    groupId: yup.string().trim().required('Group is mandatory'),

    feederCode: yup
      .string()
      .trim()
      .max(
        FEEDER_CODE_MAX_LENGTH,
        `Maximum ${FEEDER_CODE_MAX_LENGTH} characters allowed`
      )
      .required('Feeder Code is mandatory'),

    feederName: yup
      .string()
      .trim()
      .max(
        FEEDER_NAME_MAX_LENGTH,
        `Maximum ${FEEDER_NAME_MAX_LENGTH} characters allowed`
      )
      .required('Feeder Name is mandatory'),

    // Optional. `value` is a GUID string - never `yup.number()`, see
    // .claude/memory/api-payload-guards.md on the int-ID -> GUID migration.
    reconGlIds: yup.array().of(
      yup.object().shape({
        label: yup.string(),
        value: yup.string()
      })
    )
  })
  .required();

export default feederValidationSchema;
