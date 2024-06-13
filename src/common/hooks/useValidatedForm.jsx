import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';

const useValidatedForm = (
  validationSchema,
  defaultValues = {},
  values = {}
) => {
  return useForm({
    mode: 'all',
    resolver: yupResolver(validationSchema),
    defaultValues,
    values
  });
};

export default useValidatedForm;
