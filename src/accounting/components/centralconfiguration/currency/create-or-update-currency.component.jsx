import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { useForm } from 'react-hook-form';
import { notifySuccess } from '@accounting/utils/customToast';
import { API } from '../../../api/endpoints';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import { CRUD_ACTION_TYPE } from '../../../utils/crudActionTypes';
import CurrencyList from '../../../utils/CurrencyList.json';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonInputFields, {
  CustomCheckbox
} from '../../common/CommonInputFields';
import CurrencyValidationSchema from '../validation/currency-validation-schema';
import { Button } from 'react-bootstrap';
import renderUnicode from '../../../utilities/unicodeRenderer';

export const CreateorUpdateCurrency = ({
  closebtn,
  edititem,
  title,
  refetch
}) => {
  const currencyData = CurrencyList.map((cur) => ({
    ...cur,
    dispName: `${cur.name} (${cur.code} ${cur.symbol})`,
    id: cur.code
  }));

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(CurrencyValidationSchema),
    defaultValues: {
      currency: '',
      currencyCode: '',
      currencyName: '',
      currencySymbol: '',
      currencyUnitName: '',
      currencySubUnitName: '',
      isActive: true
    },
    values: {
      currency: edititem?.currencyCode || '',
      currencyCode: edititem?.currencyCode || '',
      currencyName: edititem?.currencyName || '',
      currencySymbol: renderUnicode(edititem?.currencySymbol) || '',
      currencyUnitName: edititem?.currencyUnitName || '',
      currencySubUnitName: edititem?.currencySubUnitName || '',
      baseCurrYn: edititem?.baseCurrYn,
      isActive: edititem?.isActive ?? true
    }
  });

  const handleReset = () => reset();

  const onSuccess = (message) => {
    notifySuccess(message);
    closebtn();
    refetch();
    handleReset();
  };

  const currencyApiEndpoint = API.AddCurrency;
  const { mutate, isLoading } = usePost(currencyApiEndpoint, onSuccess);

  const { mutate: CurrencyUpdate, isLoading: isCurrencyUpdating } = usePut(
    API.UpdateCurrency,
    onSuccess
  );

  const toUnicodeEscape = (str = '') =>
    [...str]
      .map((char) => '\\u' + char.codePointAt(0).toString(16).padStart(4, '0'))
      .join('');

  const onSubmit = (data) => {
    const payload = {
      ...data,
      currencySymbol: toUnicodeEscape(data.currencySymbol)
    };

    if (title !== CRUD_ACTION_TYPE.UPDATE) {
      mutate(payload);
    } else {
      payload.id = edititem?.id;
      CurrencyUpdate(payload);
    }
  };

  const getSelectedValue = (obj) => {
    const {
      name = '',
      code = '',
      unit = '',
      subUnit = '',
      symbol = ''
    } = obj ?? {};

    setValue('currencyName', name);
    setValue('currencyCode', code);
    setValue('currencyUnitName', unit);
    setValue('currencySubUnitName', subUnit);
    setValue('currencySymbol', renderUnicode(symbol));
  };

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            {fields.map((item) => (
              <div className="col-12 col-md-6 col-xl-3" key={item?.name}>
                {item?.name === 'isActive' && (
                  <CustomCheckbox
                    name={item?.name}
                    control={control}
                    text={item?.label}
                  />
                )}

                <CommonInputFields
                  label={item?.label}
                  name={item?.name}
                  placeholder={item?.placeholder}
                  required={item?.isRequired}
                  disabled={item?.isDisabled}
                  type={item?.type}
                  control={control}
                  errors={errors}
                  floatingLabel
                  {...(item?.type === 'searchableDropdown' && {
                    options: currencyData,
                    onChangeHandler: getSelectedValue,
                    optionMaxWidth: '500px',
                    isClearable: true,
                    labelKey: 'dispName'
                  })}
                />
              </div>
            ))}

            <div className="d-flex align-items-center justify-content-center gap-3">
              <Button
                variant="danger"
                onClick={handleReset}
                disabled={!isDirty}>
                {CRUD_ACTION_TYPE.UPDATE ? FORM_TEXTS.RESET : FORM_TEXTS.CLEAR}
              </Button>

              <Button
                type="submit"
                variant="success"
                // isDirty alone is not a submit guard - the form only resets in
                // onSuccess, so it stays dirty (and the button enabled) for the
                // whole request.
                disabled={!isDirty || isLoading || isCurrencyUpdating}>
                {title === CRUD_ACTION_TYPE.UPDATE
                  ? FORM_TEXTS.UPDATE
                  : FORM_TEXTS.SUBMIT}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

const fields = [
  {
    label: 'Currency',
    name: 'currency',
    type: 'searchableDropdown',
    placeholder: 'Select Currency',
    isRequired: true
  },
  {
    label: 'Currency name',
    name: 'currencyName',
    type: 'text',
    placeholder: 'Enter Currency name',
    isRequired: true,
    isDisabled: true
  },
  {
    label: 'Currency code',
    name: 'currencyCode',
    type: 'text',
    placeholder: 'Enter Currency code',
    isRequired: true,
    isDisabled: true
  },
  {
    label: 'Symbol',
    name: 'currencySymbol',
    type: 'text',
    placeholder: 'Enter Currency Symbol',
    isRequired: true,
    isDisabled: true
  },
  {
    label: 'Unit',
    name: 'currencyUnitName',
    type: 'text',
    placeholder: 'Enter Unit Name',
    isRequired: true,
    isDisabled: true
  },
  {
    label: 'Sub Unit',
    name: 'currencySubUnitName',
    type: 'text',
    placeholder: 'Enter Currency Sub Unit Name',
    isRequired: false,
    isDisabled: false
  },
  {
    label: 'Active',
    name: 'isActive'
  }
];
