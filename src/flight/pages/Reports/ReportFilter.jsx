import moment from 'moment';
import React, { useEffect } from 'react';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import * as yup from 'yup';
import FormInputLabel from '../../../common/components/FormComponents/FormInputLabel';
import TextInputController from '../../../common/components/FormComponents/TextInputController';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import useValidatedForm from '../../../common/hooks/useValidatedForm';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const ReportFilter = ({
  searchFields = [],
  reportDonwloadhandler,
  setApiUrl
}) => {
  if (!searchFields?.length) {
    return;
  }

  const { setPage } = useUrlPagination();

  const filter_schema = yup.object({
    fromDate: yup
      .string()
      .required('From date is required')
      .test('minToday', 'From date can not greter than today', (value) => {
        return moment(value).isSameOrBefore(moment(), 'day');
      }),
    toDate: yup
      .string()
      .required('To date is required')
      .test(
        'minFromDate',
        'To date can not greter than from date',
        (value, schema) => {
          if (!schema?.parent?.fromDate) return true;
          return moment(value).isSameOrAfter(moment(schema?.parent?.fromDate));
        }
      )
  });

  const { control, handleSubmit, reset, setValue } =
    useValidatedForm(filter_schema);

  const onFormSubmit = (data, e) => {
    const submitter = e?.nativeEvent?.submitter;

    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    if (submitter?.name === 'excel') {
      reportDonwloadhandler('excel', searchQuery);
      return;
    }

    if (submitter?.name === 'csv') {
      reportDonwloadhandler('csv', searchQuery);
      return;
    }

    setApiUrl(searchQuery);
    setPage(1);
  };
  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DD 00:00'),
    toDate: moment().format('YYYY-MM-DD 23:59')
  };

  const onFormReset = () => {
    reset({ ...defaultValues });
    setApiUrl('');
  };

  useEffect(() => {
    if (typeof defaultValues === 'object') {
      Object.entries(defaultValues)?.map(([key, value]) => {
        setValue(key, value);
      });
    }
  }, []);

  return (
    <div>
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
        <div className="form-group me-2 d-flex gap-2">
          <button
            type="submit"
            name="view"
            className="btn btn-primary px-3"
            // onClick={() => setSubmitType('view')}
          >
            <FaEye style={{ fontSize: '17px', marginTop: -3 }} /> View
          </button>
          <button
            type="submit"
            name="excel"
            // onClick={() => {
            //   onDownloadHandler('excel');
            //   setSubmitType('excel');
            // }}
            className="btn btn-success px-3">
            <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} /> Excel
          </button>
          <button
            type="submit"
            name="csv"
            // onClick={() => {
            //   onDownloadHandler('csv');
            //   setSubmitType('csv');
            // }}
            className="btn btn-success px-3">
            <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />
            CSV
          </button>
          <button
            type="button"
            onClick={onFormReset}
            className="btn btn-danger px-3">
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReportFilter;
