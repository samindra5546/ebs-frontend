import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';

const useHookForm = ({ schema, defaultValues, ...rest }) => {
  const methods = useForm({
    mode: 'all',
    resolver: yupResolver(schema),
    defaultValues,
    ...rest
  });

  const customSetValue = (name, value, options) =>
    methods.setValue(name, value, {
      // shouldValidate: true,
      ...options
    });

  return {
    ...methods,
    setValue: customSetValue
  };
};

export default useHookForm;
