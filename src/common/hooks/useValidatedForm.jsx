import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';

const useValidatedForm = (validationSchema, defaultValues = {}) => {
  return useForm({
    mode: 'all',
    resolver: yupResolver(validationSchema),
    defaultValues
  });
};

export default useValidatedForm;
