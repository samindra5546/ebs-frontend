import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';

export const useHookForm = ({ schema, defaultValues, ...rest }) => {
  return useForm({
    mode: 'all',
    resolver: yupResolver(schema),
    defaultValues,
    ...rest
  });
};
