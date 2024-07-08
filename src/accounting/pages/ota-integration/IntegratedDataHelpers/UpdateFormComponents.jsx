import { API } from '../../../api/endpoints';
import CommonInputFields from '../../../components/common/CommonInputFields';
import AccReactSelectInputController from '../../../components/common/FormController/AccReactSelectInputController';
import useGET from '../../../hooks/use-get.hook';

export const UpdateOperationForm = ({ handleSubmit, onSubmit, control }) => {
  const serviceDropDown = [
    {
      name: 'Flight',
      id: 1
    },
    {
      name: 'Tour',
      id: 2
    },
    {
      name: 'Visa',
      id: 3
    },
    {
      name: 'TravelInsurance',
      id: 4
    },
    {
      name: 'GroupFare',
      id: 5
    },
    {
      name: 'MeetAndGreet',
      id: 6
    },
    {
      name: 'Hotel',
      id: 7
    },
    {
      name: 'Umrah',
      id: 8
    },
    {
      name: 'CashOnDelivery',
      id: 9
    }
  ];

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group mb-3 row">
          <div className="col-12">
            <CommonInputFields
              name={'operationName'}
              placeholder="Operation Name"
              type={'text'}
              control={control}
              label={'Operation:'}
              // errors={errors}
              // readOnly
            />
          </div>
          <div className="col-12">
            <div className="row">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-serviceId`}>
                  Service:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={serviceDropDown}
                  name="serviceId"
                  // onInputChange={setTransactionId}
                  // isClearable
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button type="submit" className="btn btn-primary" disabled={false}>
            Update
          </button>
        </div>
      </form>
    </div>
  );
};

export const UpdateVoucherTypeForm = ({ handleSubmit, onSubmit, control }) => {
  const { data: operationDropdownList } = useGET(API.DROPDOWN_OPERATION);
  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group mb-3 row">
          <div className="col-12">
            <CommonInputFields
              name={'voucherName'}
              placeholder="Voucher Name"
              type={'text'}
              control={control}
              label={'Voucher:'}
              // errors={errors}
              // readOnly
            />
          </div>

          <div className="col-12">
            <CommonInputFields
              name={'code'}
              placeholder="Code"
              type={'text'}
              control={control}
              label={'Code:'}
              // errors={errors}
              // readOnly
            />
          </div>

          <div className="col-12">
            <div className="row">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-serviceId`}>
                  Operation:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={OperationOptions}
                  name="operationId"
                  // onInputChange={setTransactionId}
                  // isClearable
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button type="submit" className="btn btn-primary" disabled={false}>
            Update
          </button>
        </div>
      </form>
    </div>
  );
};

export const UpdateVoucherTypeParticularForm = ({
  handleSubmit,
  onSubmit,
  control,
  setOperation
}) => {
  //operations
  const { data: operationDropdownList } = useGET(API.DROPDOWN_OPERATION);
  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: item.name
    })) ?? [];

  // voucher type dropdown list
  const { data: voucherTypeDropdownList } = useGET(
    `${API.DROPDOWN_VOUCHER_TYPE}/?operationId=${setOperation ?? ''}`
  );
  const VoucherTypeOptions =
    voucherTypeDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  // particular dropdown list
  const { data: voucherParticularDropdownList } = useGET(
    API.DROPDOWN_VOUCHER_PARTICULAR
  );
  const ParticularTypeOptions =
    voucherParticularDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  const TransactionTypeOption = [
    {
      name: 'Adjustment',
      id: 0
    },
    {
      name: 'Debit',
      id: 1
    },
    {
      name: 'Credit',
      id: 2
    }
  ];

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group mb-3 row">
          <div className="col-12">
            <div className="row">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-serviceId`}>
                  Operation:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={OperationOptions}
                  name="operationId"
                  // onInputChange={setTransactionId}
                  // isClearable
                />
              </div>
            </div>

            <div className="row mt-3">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-serviceId`}>
                  Voucher:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={VoucherTypeOptions}
                  name="operationId"
                  // onInputChange={setTransactionId}
                  // isClearable
                />
              </div>
            </div>

            <div className="row mt-3">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-serviceId`}>
                  Particular:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={ParticularTypeOptions}
                  name="operationId"
                  // onInputChange={setTransactionId}
                  // isClearable
                />
              </div>
            </div>
            <div className="row mt-3">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-serviceId`}>
                  Transaction:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={TransactionTypeOption}
                  name="operationId"
                  // onInputChange={setTransactionId}
                  // isClearable
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button type="submit" className="btn btn-primary" disabled={false}>
            Update
          </button>
        </div>
      </form>
    </div>
  );
};

export const UpdateCOAParticularForm = ({
  handleSubmit,
  onSubmit,
  control,
  setOperation
}) => {
  // particular dropdown list
  const { data: voucherParticularDropdownList } = useGET(
    API.DROPDOWN_VOUCHER_PARTICULAR
  );
  const ParticularTypeOptions =
    voucherParticularDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`
    })) ?? [];

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group mb-3 row">
          <div className="col-12">
            <div className="row">
              <div className="col-4">
                <label
                  className="col-form-label fs-5"
                  htmlFor={`input-serviceId`}>
                  Particular:
                </label>
              </div>
              <div className="col-8">
                <AccReactSelectInputController
                  control={control}
                  options={ParticularTypeOptions}
                  name="operationId"
                  // onInputChange={setTransactionId}
                  // isClearable
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button type="submit" className="btn btn-primary" disabled={false}>
            Update
          </button>
        </div>
      </form>
    </div>
  );
};

