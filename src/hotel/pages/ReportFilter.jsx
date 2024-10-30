import moment from 'moment';
import PropTypes from 'prop-types';
import React from 'react';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import TextInputController from '../../common/components/FormComponents/TextInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useHookForm from '../../shared/hooks/useHookForm';
import { convertToTitleCase } from '../../utilities/helperUtils';

const ReportFilter = ({
  searchFields = [],
  schema,
  defaultValues,
  onSubmit,
  reportDownloadHandler,
  setApiUrl,
  postReport,
<<<<<<< Updated upstream
  downloadOption=[] ,
=======
<<<<<<< Updated upstream
=======
  downloadOption = [],
>>>>>>> Stashed changes
>>>>>>> Stashed changes
  isBank = false
}) => {
  const { setPage } = useUrlPagination();

<<<<<<< Updated upstream
  const searchByName=(name)=> {
    return searchFields.find(item => item.name === name) || null; // Return the object or null if not found
  }

=======
<<<<<<< Updated upstream
>>>>>>> Stashed changes
  const createFilterSchema = (isBank) => {
    return yup.object({
      ...searchByName('fromDate') ? {
        fromDate: yup
          .string()
          .required('From date is required')
          .test('minToday', 'From date cannot be greater than today', (value) =>
            value ? moment(value).isSameOrBefore(moment(), 'day') : true
          ),
      } : {},
      ...searchByName('toDate') ? {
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
      } : {},
      ...searchByName('bookingDateFrom') ? {
        bookingDateFrom: yup
          .string()
          .required('Booking Date From is required')
          .test('minToday', 'From date cannot be greater than today', (value) =>
            value ? moment(value).isSameOrBefore(moment(), 'day') : true
          ),
      } : {},
      ...searchByName('bookingDateTo') ? {
        bookingDateTo: yup
          .string()
          .required('Booking Date To is required')
          .test(
            'minBookingFromDate',
            'To date cannot be less than from date',
            (value, schema) =>
              !!value && !!schema?.parent?.bookingDateFrom
                ? moment(value).isSameOrAfter(moment(schema?.parent?.bookingDateFrom))
                : true
          ),
      } : {},
      bankInfoId: isBank
        ? yup.string().required('Selecting a bank is required') // If isBank is true, apply required validation
        : yup.string().notRequired() // If isBank is false, make it not required
    }).shape();
  };

  const filterSchema = createFilterSchema(isBank);

  const defaultValues = {
    ... searchByName('fromDate') ? {fromDate: moment().format('YYYY-MM-DD'), } : {},  
    ... searchByName('toDate') ? {toDate: moment().format('YYYY-MM-DD'), } : {},  
    ... searchByName('bookingDateFrom') ? {bookingDateFrom: moment().format('YYYY-MM-DD') } : {},  
    ... searchByName('bookingDateTo') ? {bookingDateTo: moment().format('YYYY-MM-DD') } : {},  
  };

  const { control, handleSubmit, reset } = useValidatedForm(
    filterSchema,
    defaultValues
  );
=======
  const { control, handleSubmit, reset } = useHookForm({
    defaultValues,
    schema
  });
>>>>>>> Stashed changes

  const onFormSubmit = (data, e) => {
    console.log('reportFilter: ', { data, e });

    if (onSubmit) {
      onSubmit(data, e);
      return;
    }
    const submitter = e?.nativeEvent?.submitter;
    let newData = {
      ...data,
<<<<<<< Updated upstream
      ...data?.fromDate?{fromDate: moment(data?.fromDate).format('YYYY-MM-DD'),}:{},
      ...data?.toDate?{toDate: moment(data?.toDate).format('YYYY-MM-DD'),}:{},
      ...data?.bookingDateFrom?{bookingDateFrom: moment(data?.bookingDateFrom).format('YYYY-MM-DD'),}:{},
      ...data?.bookingDateTo?{bookingDateTo: moment(data?.bookingDateTo).format('YYYY-MM-DD'),}:{},
      ...data?.checkInDate?{checkInDate: moment(data?.checkInDate).format('YYYY-MM-DD'),}:{},
      ...data?.checkOutDate?{checkOutDate: moment(data?.checkOutDate).format('YYYY-MM-DD'),}:{},
=======
<<<<<<< Updated upstream
      fromDate: moment(data?.fromDate).format('YYYY-MM-DD'),
      toDate: moment(data?.toDate).format('YYYY-MM-DD')
=======
      ...(data?.fromDate
        ? { fromDate: moment(data?.fromDate).format('YYYY-MM-DD') }
        : {}),
      ...(data?.toDate
        ? { toDate: moment(data?.toDate).format('YYYY-MM-DD') }
        : {}),
      ...(data?.bookingDateFrom
        ? {
            bookingDateFrom: moment(data?.bookingDateFrom).format('YYYY-MM-DD')
          }
        : {}),
      ...(data?.bookingDateTo
        ? { bookingDateTo: moment(data?.bookingDateTo).format('YYYY-MM-DD') }
        : {}),
      ...(data?.checkInDate
        ? { checkInDate: moment(data?.checkInDate).format('YYYY-MM-DD') }
        : {}),
      ...(data?.checkOutDate
        ? { checkOutDate: moment(data?.checkOutDate).format('YYYY-MM-DD') }
        : {})
>>>>>>> Stashed changes
>>>>>>> Stashed changes
    };
    if (submitter?.name === 'excel') {
      reportDownloadHandler('excel', newData);
      return;
    }

    if (submitter?.name === 'csv') {
      reportDownloadHandler('csv', newData);
      return;
    }

    if (submitter?.name === 'pdf') {
      reportDownloadHandler('pdf', newData);
      return;
    }

    setApiUrl(data);
    setPage(1);
    postReport(newData);
  };

  const onFormReset = () => {
    reset(defaultValues);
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

<<<<<<< Updated upstream
          {downloadOption.includes('pdf') &&
=======
<<<<<<< Updated upstream
=======
          {downloadOption.includes('pdf') && (
>>>>>>> Stashed changes
            <button type="submit" name="pdf" className="btn btn-success px-3">
              <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />
              PDF
            </button>
<<<<<<< Updated upstream
          }

=======
          )}

>>>>>>> Stashed changes
>>>>>>> Stashed changes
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

