import moment from 'moment';
import PropTypes from 'prop-types';
import React from 'react';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import * as yup from 'yup';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import TextInputController from '../../common/components/FormComponents/TextInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { convertToTitleCase } from '../../utilities/helperUtils';

const ReportFilter = ({
  searchFields = [],
  reportDownloadHandler,
  setApiUrl,
  postReport,
  isBank = false
}) => {
  const { setPage } = useUrlPagination();

  const createFilterSchema = (isBank) => {
    return yup.object().shape({
      fromDate: yup
        .string()
        .required('From date is required')
        .test('minToday', 'From date cannot be greater than today', (value) =>
          value ? moment(value).isSameOrBefore(moment(), 'day') : true
        ),
      toDate: yup
        .string()
        .required('To date is required')
        .test(
          'minFromDate',
          'To date cannot be less than from date',
          (value, schema) =>
            !!value && !!schema?.parent?.fromDate
              ? moment(value).isSameOrAfter(moment(schema?.parent?.fromDate))
              : true
        ),
      bankInfoId: isBank
        ? yup.string().required('Selecting a bank is required') // If isBank is true, apply required validation
        : yup.string().notRequired() // If isBank is false, make it not required
    });
  };
  const filterSchema = createFilterSchema(isBank);

  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DD'),
    toDate: moment().format('YYYY-MM-DD')
  };

  const { control, handleSubmit, reset } = useValidatedForm(
    filterSchema,
    defaultValues
  );

  const onFormSubmit = (data, e) => {
    const submitter = e?.nativeEvent?.submitter;

    // const searchQuery = Object.entries(data)
    //   .filter((query = []) => Boolean(query[1]))
    //   .map(([key, value]) => `${key}=${value}`)
    //   .join('&');
    let newData = {
      ...data,
      fromDate: moment(data?.fromDate).format('YYYY-MM-DD'),
      toDate: moment(data?.toDate).format('YYYY-MM-DD')
    };
    if (submitter?.name === 'excel') {
      reportDownloadHandler('excel', newData);
      return;
    }

    if (submitter?.name === 'csv') {
      reportDownloadHandler('csv', newData);
      return;
    }

    setApiUrl(data);
    setPage(1);
    postReport(newData);
  };

  const onFormReset = () => {
    reset({ ...defaultValues });
    setApiUrl('');
  };

  if (!searchFields?.length) {
    return;
  }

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
          <button type="submit" name="view" className="btn btn-primary px-3">
            <FaEye style={{ fontSize: '17px', marginTop: -3 }} /> View
          </button>

          <button type="submit" name="excel" className="btn btn-success px-3">
            <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} /> Excel
          </button>

          {/* <button type="submit" name="csv" className="btn btn-success px-3">
            <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />
            CSV
          </button> */}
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

ReportFilter.propTypes = {
  searchFields: PropTypes.array,
  reportDownloadHandler: PropTypes.func,
  setApiUrl: PropTypes.func
};

export default ReportFilter;

