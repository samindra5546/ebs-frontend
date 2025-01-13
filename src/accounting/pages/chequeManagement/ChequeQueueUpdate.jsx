import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import Select from 'react-select';
import { API } from '../../api/endpoints';
import { chequeUpdateSchema } from '../../components/centralconfiguration/validation/chequeMgmtChequeAddSchema';
import useGET from '../../hooks/use-get.hook';
// import CommonInputFields from '../../components/common/CommonInputFields';
import DatePicker from 'react-datepicker';
// import { formatDatewithMonth } from '../../../utilities/dateFormatter';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';

import usePut from '../../hooks/use-put.hook';

const ChequeQueueUpdate = ({ data: formData, modalClose, refresh }) => {
  // const [editableItem, setEditableItem] = useState({});

  const handleSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refresh();
  };

  const {
    register: regForUpdate,
    handleSubmit: submitForUpdate,
    reset: resetForUpdate,
    control: updateFormControl,
    setValue: setValueForUpdate,
    watch,
    // clearErrors,
    formState: { errors: regUpdateErrors }
  } = useForm({
    resolver: yupResolver(chequeUpdateSchema),

    values: {
      bankId: formData?.bankId,
      chequeType: formData?.chequeType,
      bankBranchId: formData?.bankBranchId,
      bankAccountId: formData?.bankAccountId,
      chequeNo: formData?.chequeNo,
      passDate: formData?.passDate || '',
      expireDate: formData?.expireDate || '',
      party: formData?.party
    }
  });

  //Update Cheque
  const chequeUpdateEndpoint = API.UPDATE_CHEQUE;
  const { mutate: UpdateCheque, isLoading: updateChequeInProgress } = usePut(
    chequeUpdateEndpoint,
    handleSuccess
  );

  const submitForm = (data) => {
    const payload = {
      ...data,
      bankAccountId: parseInt(data?.bankAccountId),
      bankBranchId: parseInt(data?.bankBranchId),
      bankId: parseInt(data?.bankId),
      chequeType: parseInt(data?.chequeType)
    };

    if (formData.id) {
      data.id = formData.id;
      UpdateCheque({...payload, id: data.id});
    }
  };

  const handleReset = () => {
    resetForUpdate();
    setValueForUpdate('bankId', formData.bankId);
    setValueForUpdate('chequeType', formData.chequeType);
    setValueForUpdate('bankBranchId', formData.bankBranchId);
    setValueForUpdate('bankAccountId', formData.bankAccountId);
    setValueForUpdate('chequeNo', formData.chequeNo);
    setValueForUpdate('passDate', formData.passDate);
    setValueForUpdate('expireDate', formData.expireDate);
    setValueForUpdate('party', formData.party);
  };

  // Get all bank branch list
  const { data: BankDropDown } = useGET(`${API.DROPDOWN_BANK}`);
  const BankData =
    BankDropDown?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  // Get all bank branch list
  const { data: BranchDropDown } = useGET(
    `${API.DROPDOWN_BANK_BRANCH}/?bankId=${watch('bankId') ?? ''}`
  );
  const BankBranchData =
    BranchDropDown?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  // Get all account list
  const { data: AccountDropDown } = useGET(
    `${API.DROPDOWN_ACCOUNT}/?branchId=${watch('bankBranchId') ?? ''}`
  );
  const BankAccountData =
    AccountDropDown?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  const ChequeData = [
    { name: 'Receive', id: 1 },
    { name: 'Payment', id: 2 }
  ];

  // const handleFromDateChange = useCallback((date) => {
  //   if (date) {
  //     // const toDateWithOneYear = new Date(date);
  //     // toDateWithOneYear.setFullYear(date.getFullYear() + 1);
  //     // toDateWithOneYear.setDate(date.getDate()); // Set the same day
  //     // toDateWithOneYear.setDate(toDateWithOneYear.getDate() - 1); // Subtract 1 day
  //     // setValueForUpdate('toDate', toDateWithOneYear);
  //     // const StartDate = new Date(date);
  //     // const formattedFromDate = formatDatewithMonth(StartDate);
  //     // const formattedToDate = formatDatewithMonth(toDateWithOneYear);
  //     // setValueForUpdate('name', `${formattedFromDate} to ${formattedToDate}`);

  //     console.log(date);
  //   } else {
  //     setValueForUpdate('toDate', '');
  //     setValueForUpdate('name', '');
  //   }
  // }, []);

  const convertToYYYYMMDD = (dateString, key) => {
    const inputDate = new Date(dateString);
    const year = inputDate.getFullYear();
    const month = String(inputDate.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const day = String(inputDate.getDate()).padStart(2, '0');

    setValueForUpdate(key, `${year}-${month}-${day}`);
  };

  return (
    <div>
      <form onSubmit={submitForUpdate(submitForm)}>
        <>
          <div className="form-group row">
            <div className="col-xl-6">
              <label className="col-lg-12 col-form-label" htmlFor="bankId">
                Bank Name
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-12">
                <Controller
                  control={updateFormControl}
                  name="bankId"
                  defaultValue={null}
                  render={({ field: { onChange, value, ref } }) => {
                    const selectedBank = BankData?.find((e) => value === e?.id);

                    return (
                      <Select
                        inputRef={ref}
                        inputId="val-bankId"
                        options={BankData}
                        getOptionLabel={(option) => option?.name}
                        getOptionValue={(option) => option?.id}
                        onChange={(e) => onChange(e.id)}
                        value={selectedBank ?? null}
                        classNamePrefix="select"
                        placeholder="Select a Bank"
                        style={{
                          lineHeight: '35px',
                          color: '#7e7e7e',
                          paddingLeft: ' 15px'
                        }}
                      />
                    );
                  }}
                />
                {regUpdateErrors && (
                  <p className="text-danger m-0">
                    {regUpdateErrors?.bankId?.message}
                  </p>
                )}
              </div>

              <label
                className="col-lg-12 col-form-label"
                htmlFor="bankAccountId">
                Account Name
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-12">
                <Controller
                  control={updateFormControl}
                  name="bankAccountId"
                  defaultValue={null}
                  render={({ field: { onChange, value, ref } }) => {
                    const selectedAccount = BankAccountData?.find(
                      (e) => value === e?.id
                    );

                    return (
                      <Select
                        inputRef={ref}
                        inputId="val-bankAccountId"
                        options={BankAccountData}
                        getOptionLabel={(option) => option?.name}
                        getOptionValue={(option) => option?.id}
                        onChange={(e) => onChange(e.id)}
                        value={selectedAccount ?? null}
                        classNamePrefix="select"
                        placeholder="Select an Account"
                        style={{
                          lineHeight: '35px',
                          color: '#7e7e7e',
                          paddingLeft: ' 15px'
                        }}
                      />
                    );
                  }}
                />
                {regUpdateErrors && (
                  <p className="text-danger m-0">
                    {regUpdateErrors?.bankAccountId?.message}
                  </p>
                )}
              </div>

              <label className="col-lg-12 col-form-label" htmlFor="chequeType">
                Cheque Type
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-12">
                <Controller
                  control={updateFormControl}
                  name="chequeType"
                  defaultValue={null}
                  render={({ field: { onChange, value, ref } }) => {
                    const selectedType = ChequeData?.find(
                      (e) => value === e?.id
                    );

                    return (
                      <Select
                        inputRef={ref}
                        inputId="val-chequeType"
                        options={ChequeData}
                        getOptionLabel={(option) => option?.name}
                        getOptionValue={(option) => option?.id}
                        onChange={(e) => onChange(e.id)}
                        value={selectedType ?? null}
                        classNamePrefix="select"
                        placeholder="Select Type"
                        style={{
                          lineHeight: '35px',
                          color: '#7e7e7e',
                          paddingLeft: ' 15px'
                        }}
                      />
                    );
                  }}
                />
                {regUpdateErrors && (
                  <p className="text-danger m-0">
                    {regUpdateErrors?.chequeType?.message}
                  </p>
                )}
              </div>

              <label className="col-lg-12 col-form-label" htmlFor="chequeNo">
                Cheque Number
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-12">
                <input
                  type="text"
                  className="form-control"
                  id="chequeNo"
                  name="chequeNo"
                  placeholder="Enter Party Name"
                  {...regForUpdate('chequeNo')}
                />
                {regUpdateErrors && (
                  <p className="text-danger m-0">
                    {regUpdateErrors.chequeNo?.message}
                  </p>
                )}
              </div>
            </div>

            <div className="col-xl-6">
              <label
                className="col-lg-12 col-form-label"
                htmlFor="bankBranchId">
                Branch Name
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-12">
                <Controller
                  control={updateFormControl}
                  name="bankBranchId"
                  defaultValue={null}
                  render={({ field: { onChange, value, ref } }) => {
                    const selectedBankBranch = BankBranchData?.find(
                      (e) => value === e?.id
                    );

                    return (
                      <Select
                        inputRef={ref}
                        inputId="val-bankBranchId"
                        options={BankBranchData}
                        getOptionLabel={(option) => option?.name}
                        getOptionValue={(option) => option?.id}
                        onChange={(e) => onChange(e.id)}
                        value={selectedBankBranch ?? null}
                        classNamePrefix="select"
                        placeholder="Select a Branch"
                        style={{
                          lineHeight: '35px',
                          color: '#7e7e7e',
                          paddingLeft: ' 15px'
                        }}
                      />
                    );
                  }}
                />
                {regUpdateErrors && (
                  <p className="text-danger m-0">
                    {regUpdateErrors?.bankBranchId?.message}
                  </p>
                )}
              </div>

              <label className="col-lg-12 col-form-label" htmlFor="party">
                Party Name
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-12">
                <input
                  type="text"
                  className="form-control"
                  id="party"
                  name="party"
                  placeholder="Enter Party Name"
                  {...regForUpdate('party')}
                />
                {regUpdateErrors && (
                  <p className="text-danger m-0">
                    {regUpdateErrors.party?.message}
                  </p>
                )}
              </div>

              {/* <label className="col-lg-12 col-form-label" htmlFor="passDate">
                Cheque Pass Date
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-12">
                <Controller
                  control={updateFormControl}
                  name="passDate"
                  render={({ field }) => (
                    <>
                      <input
                        id="val-passDate"
                        type="date"
                        className="form-control"
                        {...field}
                      />
                    </>
                  )}
                />

                {regUpdateErrors && (
                  <p className="text-danger m-0">
                    {regUpdateErrors?.passDate?.message}
                  </p>
                )}
              </div> */}

              {/* <label className="col-lg-12 col-form-label" htmlFor="expireDate">
                Cheque Expire Date
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-12">
                <Controller
                  control={updateFormControl}
                  name="expireDate"
                  render={({ field }) => (
                    <>
                      <input
                        id="val-expireDate"
                        type="date"
                        className="form-control"
                        {...field}
                      />
                    </>
                  )}
                />

                {regUpdateErrors && (
                  <p className="text-danger m-0">
                    {regUpdateErrors?.expireDate?.message}
                  </p>
                )}
              </div> */}

              <label className="col-lg-12 col-form-label" htmlFor="passDate">
                Cheque Pass Date
                <span className="text-danger">&nbsp;*</span>
              </label>
              <Controller
                control={updateFormControl}
                name="passDate"
                render={({ field: { value, onChange } }) => {
                  return (
                    <DatePicker
                      selected={value && new Date(value)}
                      onChange={(date) => {
                        onChange(date);
                        convertToYYYYMMDD(date, 'passDate');
                      }}
                      dateFormat="dd MMM, yyyy"
                      className="form-control"
                      placeholderText="dd MMM, yyyy"
                      // disabled={data?.hasDependency}
                      yearDropdownItemNumber={100}
                      scrollableYearDropdown={true}
                      showYearDropdown
                      showMonthDropdown
                    />
                  );
                }}
              />
              {regUpdateErrors && (
                <p className="text-danger m-0">
                  {regUpdateErrors.passDate?.message}
                </p>
              )}

              <label className="col-lg-12 col-form-label" htmlFor="expireDate">
                Cheque Expire Date
                <span className="text-danger">&nbsp;*</span>
              </label>
              <Controller
                control={updateFormControl}
                name="expireDate"
                render={({ field: { value, onChange } }) => {
                  return (
                    <DatePicker
                      selected={value && new Date(value)}
                      onChange={(date) => {
                        onChange(date);
                        convertToYYYYMMDD(date, 'expireDate');
                      }}
                      dateFormat="dd MMM, yyyy"
                      className="form-control"
                      placeholderText="dd MMM, yyyy"
                      // disabled={data?.hasDependency}
                      yearDropdownItemNumber={100}
                      scrollableYearDropdown={true}
                      showYearDropdown
                      showMonthDropdown
                    />
                  );
                }}
              />
              {regUpdateErrors && (
                <p className="text-danger m-0">
                  {regUpdateErrors.expireDate?.message}
                </p>
              )}

              {/* <CommonInputFields
                type="date"
                name="passDate"
                label="Cheque Pass Date"
                errors={regUpdateErrors}
                control={updateFormControl}
                placeholder="Enter Pass Date"
                required={true}
                // {...field}
              /> */}
            </div>
          </div>
          <div className="d-flex justify-content-end gap-3 mt-4">
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleReset}
              disabled={updateChequeInProgress}>
              Reset
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={updateChequeInProgress}>
              Save
            </button>
          </div>
        </>{' '}
      </form>
    </div>
  );
};

export default ChequeQueueUpdate;



