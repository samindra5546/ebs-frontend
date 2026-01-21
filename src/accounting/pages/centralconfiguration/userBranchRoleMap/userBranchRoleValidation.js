import * as yup from 'yup';

const userMapSchema = yup.object().shape({
  branchId: yup
    .number()
    .typeError('Branch is required')
    .required('Branch is required'),

  roleId: yup
    .number()
    .typeError('Role is required')
    .required('Role is required'),

  isDefault: yup.boolean().required()
});

export const userBranchRoleSchema = yup.object().shape({
  userRow: yup
    .array()
    .of(
      yup.object().shape({
        userId: yup
          .number()
          .typeError('User is required')
          .required('User is required'),

        emailId: yup
          .string()
          .email('Invalid email')
          .required('Email is required'),

        userMap: yup
          .array()
          .of(userMapSchema)
          .min(1, 'At least one branch-role mapping is required')
          .test(
            'exactly-one-default',
            'Exactly one branch must be marked as default',
            (userMap = []) => {
              const defaultCount = userMap.filter(
                (item) => item.isDefault === true
              ).length;

              return defaultCount === 1;
            }
          )
      })
    )
    .min(1, 'At least one user is required')
});
