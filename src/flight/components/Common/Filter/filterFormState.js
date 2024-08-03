import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

function getFilterFormSchema(terms) {
  // add a new schema to this library
  // for any new filter term that you
  // want to use
  const schemaLibrary = {
    bookingCode: yup.string().trim().notRequired()
  };

  const selectedSchemas = {};

  terms?.forEach((termName) => {
    selectedSchemas[termName] = schemaLibrary?.[termName];
  });

  return yup.object().shape(
    {
      fromDate: yup
        .date()
        .when('toDate', {
          is: (val) => val,
          then: (schema) =>
            schema
              .max(
                yup.ref('toDate'),
                'From date must not be greater than the to date'
              )
              .required('From date is a required field'),
          otherwise: (schema) => schema.notRequired()
        })
        .typeError(''),
      toDate: yup
        .date()
        .when('fromDate', {
          is: (val) => val,
          then: (schema) =>
            schema
              .min(
                yup.ref('fromDate'),
                'To date must not be less than the from date'
              )
              .required('To date is a required field'),
          otherwise: (schema) => schema.notRequired()
        })
        .typeError(''),

      ...selectedSchemas
    },
    ['fromDate', 'toDate']
  );
}

export function getFilterForm(terms) {
  const termDefaults = {};

  terms?.forEach((term) => {
    termDefaults[term] = null;
  });

  return useForm({
    mode: 'onChange',
    resolver: yupResolver(getFilterFormSchema(terms)),
    defaultValues: {
      fromDate: null,
      toDate: null,
      ...termDefaults
    }
  });
}

export function setFilterForm(data, setValue, terms) {
  setValue('fromDate', data?.fromDate);
  setValue('toDate', data?.toDate);
  terms?.forEach((termName) => {
    setValue(termName, data?.[termName]);
  });
}
