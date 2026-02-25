import moment from 'moment';
import React, { useEffect } from 'react';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import * as yup from 'yup';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import FormInputLabel from '../../../../common/components/FormComponents/FormInputLabel';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';
import useValidatedForm from '../../../../common/hooks/useValidatedForm';
import { AdminComponentCode } from '../../../../constants/PermissionComponentCode';
import { convertToTitleCase } from '../../../../utilities/helperUtils';

const PaymentAdvanceFilter = ({
  searchFields = [],
  setQueryFilters = () => {},
  reportDownloadHandler,
  mutate,
  isButtonDisabled = false
}) => {
  // hook form initialized

  const filter_schema = yup.object().shape({
    paymentDateSelection: yup
      .string()
      .required('Payment date type is required'),
    createBy: yup
      .mixed()
      .transform((value = []) => value?.map((e) => e?.id)?.join(',')),
    fromDate: yup
      .string()
      .required('From date is required')
      .test('minToday', 'From date can not greter than today', (value) =>
        value ? moment(value).isSameOrBefore(moment(), 'day') : true
      ),
    toDate: yup
      .string()
      .required('To date is required')
      .test(
        'minFromDate',
        'To date can not be less than from date',
        (value, schema) =>
          !!value && !!schema?.parent?.fromDate
            ? moment(value).isSameOrAfter(moment(schema?.parent?.fromDate))
            : true
      )
  });

  const { control, handleSubmit, reset, setValue } =
    useValidatedForm(filter_schema);

  //   form Submit handler
  const onFormSubmit = (data, e) => {
    const submitter = e?.nativeEvent?.submitter;

    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    if (submitter?.name === 'excel') {
      reportDownloadHandler('excel', searchQuery);
      return;
    }

    if (submitter?.name === 'csv') {
      reportDownloadHandler('csv', searchQuery);
      return;
    }

    setQueryFilters(searchQuery);
    mutate();
  };

  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DDT00:00:00').concat('Z'),
    toDate: moment().format('YYYY-MM-DDT23:59:59').concat('Z'),
    paymentDateSelection: 1
  };

  const onFormReset = () => {
    reset({ ...defaultValues });
    setQueryFilters('');
  };

  useEffect(() => {
    if (typeof defaultValues === 'object') {
      Object.entries(defaultValues)?.forEach(([key, value]) => {
        setValue(key, value);
      });
    }
  }, []);

  return (
    <div className="form-validation">
      <form className="form-valide" onSubmit={handleSubmit(onFormSubmit)}>
        <div className="form-group row">
          {searchFields?.map(
            ({
              name = '',
              label = '',
              required = false,
              controller: InputController = TextInputController,
              inputProps = {}
            }) => (
              <div className={'form-group mb-3 col-xl-3'} key={name}>
                <FormInputLabel
                  label={label || convertToTitleCase(name)}
                  inputName={name}
                  required={required}
                />
                <div>
                  <InputController
                    control={control}
                    name={name}
                    {...inputProps}
                  />
                </div>
              </div>
            )
          )}
        </div>

        <div className="form-group d-flex gap-2">
          <PermissionWrapper componentCode={AdminComponentCode.View}>
            <button
              type="submit"
              className="btn btn-success px-3"
              name="view"
              disabled={isButtonDisabled}>
              <FaEye style={{ fontSize: '16px', marginTop: -3 }} /> View
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.DownloadReport}>
            <button
              type="submit"
              name="excel"
              className="btn btn-success px-3"
              disabled={isButtonDisabled}>
              <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />{' '}
              Excel
            </button>
            <button
              type="submit"
              name="csv"
              className="btn btn-success px-3"
              disabled={isButtonDisabled}>
              <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />
              CSV
            </button>
          </PermissionWrapper>
          <button
            type="button"
            onClick={onFormReset}
            className="btn btn-danger px-3"
            disabled={isButtonDisabled}>
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};

export default PaymentAdvanceFilter;
