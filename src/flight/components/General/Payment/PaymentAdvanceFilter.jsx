import moment from 'moment';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { FaFilter } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../../utilities/helperUtils';

const PaymentAdvanceFilter = ({
  searchFields = [],
  show = false,
  setQueryFilters = () => {},
  reportDonwloadhandler
}) => {
  // hook form initialized
  const { control, handleSubmit, reset, setValue } = useForm();

  //   form Submit handler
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

    setQueryFilters(searchQuery);
  };

  const defaultValues = {
    FromDate: moment().format('YYYY-MM-DD 00:00'),
    ToDate: moment().format('YYYY-MM-DD 23:59')
  };

  const onFormReset = () => {
    reset({ ...defaultValues });
    setQueryFilters('');
  };

  useEffect(() => {
    if (typeof defaultValues === 'object') {
      Object.entries(defaultValues)?.map(([key, value]) => {
        setValue(key, value);
      });
    }
  }, []);

  return (
    <div className={`collapsible ${show ? 'open' : ''}`}>
      <div className="card m-0">
        <div className="card-body py-3">
          <div className="form-validation">
            <form className="form-valide" onSubmit={handleSubmit(onFormSubmit)}>
              <div className="form-group row">
                {searchFields?.map(
                  ({
                    name = '',
                    label = '',
                    controller: InputController = TextInputController,
                    inputProps = {}
                  }) => (
                    <div className={'form-group mb-3 col-xl-3'} key={name}>
                      <div>
                        <label className="fs-5" htmlFor={`input-${name}`}>
                          {`${label || convertToTitleCase(name)}:`}
                        </label>
                      </div>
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
                <button
                  type="submit"
                  className="btn btn-primary px-3"
                  name="view">
                  <FaFilter style={{ fontSize: '10px', marginTop: -3 }} />{' '}
                  Filter
                </button>
                <button
                  type="submit"
                  name="excel"
                  className="btn btn-success px-3">
                  <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />{' '}
                  Excel
                </button>
                <button
                  type="submit"
                  name="csv"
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
        </div>
      </div>
    </div>
  );
};

export default PaymentAdvanceFilter;
