import * as yup from 'yup';
const BranchWiseGlValidationSchema = yup
  .object({
    glCode: yup.string().required('GL code is required'),
    branchName: yup.string().required('Please give a branch name'),
    accStatus: yup.boolean()
  })
  .required();

export default BranchWiseGlValidationSchema;

