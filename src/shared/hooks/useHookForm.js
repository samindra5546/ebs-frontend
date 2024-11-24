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

  const onSubmitWrapper = (data, fn, rest) => {
    // Customize the form data before passing it to the original onSubmit
    const customizedData = {
      ...data
      // Add any custom modifications to the data here
    };

    // Call the original onSubmit with the customized data
    fn(customizedData, rest);
  };

  const customHandleSubmit = (fn) => {
    // Wrap the provided onSubmit function with the onSubmitWrapper
    const wrappedSubmitFunction = (_, event) =>
      onSubmitWrapper(methods.getValues(), fn, event);

    // Use the original handleSubmit with the wrapped onSubmit
    return methods.handleSubmit(wrappedSubmitFunction);
  };

  return {
    ...methods,
    setValue: customSetValue,
    handleSubmit: customHandleSubmit
  };
};

export default useHookForm;

