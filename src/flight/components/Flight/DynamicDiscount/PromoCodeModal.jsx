import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Modal, Table } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import { formatDatewithMonth } from '../../../../utilities/dateFormatter';
import useFlightUpdate from '../../../hooks/useFlightUpdate';

function PromoCodeModal({ openPromoModal, handleClosePromoModal, updateId }) {
  const [tempTableData, setTempTableData] = useState([]);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    setFocus,
    watch,
    setError,
    clearErrors,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      fromDate: new Date(),
      toDate: new Date()
    }
  });

  // get blackout dates
  const { data: { data: promoCodeBlackoutDateData = {} } = {} } = useQuery(
    [`/api/DynamicDiscount/GetBlackoutDateListData/${updateId}`],
    {
      enabled: !!updateId,
      onSuccess: ({ data = {} }) => {
        const cData = data?.map((d) => ({
          date: d?.blackoutDate,
          showDate: formatDatewithMonth(d?.blackoutDate)
        }));
        setTempTableData((prevState) => [...prevState, cData]);
        console.log('s data', data);
      }
    }
  );

  console.log('promoCodeBlackoutDateData: ', promoCodeBlackoutDateData);

  // PUT mutation
  const {
    mutate: promoCodeBlackoutDateUpdate,
    isLoading: promoCodeBlackoutDateUpdateLoading
  } = useFlightUpdate({
    endpoint: '/api/DynamicDiscount/UpdateBlackoutDates',
    onSuccess: () => {
      setTempTableData(null);
      handleClosePromoModal();
    }
  });

  const handleOnSubmit = () => {
    const payload = {
      id: updateId,
      blackoutDates: [
        ...(tempTableData?.map((data) => ({ date: data?.date })) || [])
      ]
    };

    promoCodeBlackoutDateUpdate(payload);
  };

  const selectedFromDate = useWatch({ control, name: 'fromDate' });
  const selectedToDate = useWatch({ control, name: 'toDate' });

  const addDataListHandler = () => {
    {
      const wFromDate = getValues('fromDate');
      const wToDate = getValues('toDate');

      const fromDate = new Date(wFromDate);
      const toDate = new Date(wToDate);

      const dateList = [];
      let currentDate = new Date(fromDate);

      if (toDate < currentDate) {
        setError('toDate', {
          type: 'custom',
          message: "To date can't be smaller than from-date"
        });
      } else {
        clearErrors('toDate');
      }

      while (currentDate <= toDate) {
        dateList.push({
          showDate: formatDatewithMonth(currentDate),
          date: currentDate
        });

        currentDate.setDate(currentDate.getDate() + 1);
      }

      setTempTableData(
        dateList?.map((dateL) => ({
          ...dateL,
          blackoutDate: dateL?.showDate
        }))
      );
    }
  };

  return (
    <Modal
      show={openPromoModal}
      centered={'center'}
      size={'xl'}
      onHide={handleClosePromoModal}>
      <Modal.Header closeButton>
        <Modal.Title>Promo Code Blackout Date:</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <form
          onSubmit={handleSubmit(handleOnSubmit)}
          className="d-flex flex-column gap-2">
          {/* fields */}
          <div className="row align-items-center mb-2 px-1">
            <div className="col-5">
              <div className="row align-items-center">
                <div className="col-2">From</div>
                <div className="col-10">
                  <DatePickerController
                    dateOnly={true}
                    name="fromDate"
                    control={control}
                  />
                </div>
              </div>
            </div>

            <div className="col-5">
              <div className="row align-items-center">
                <div className="col-2">To</div>
                <div className="col-10">
                  <DatePickerController
                    dateOnly={true}
                    name="toDate"
                    control={control}
                  />
                </div>
              </div>
            </div>

            <div className="col-4 col-md-2 text-end">
              <button
                className="btn btn-primary w-100"
                type="button"
                onClick={addDataListHandler}>
                Add
              </button>
            </div>
          </div>

          {/* items */}
          <Table className="border rounded-2">
            <thead>
              <tr>
                <th>SL</th>
                <th>Blackout Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {!(tempTableData?.length > 0) && (
                <tr>
                  <td colSpan={3}>
                    <div className="text-danger text-center w-100 mx-auto py-1 px-2 font-w500 fs-16 d-inline-block">
                      Sorry!, no date selected yet.
                    </div>
                  </td>
                </tr>
              )}

              {tempTableData?.length > 0 &&
                tempTableData?.map((tempData, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>{tempData?.blackoutDate}</td>
                    <td>
                      <button
                        type="button"
                        className="btn text-danger rounded border"
                        onClick={() => {
                          setTempTableData((prevState) => {
                            return prevState?.filter(
                              (ps) =>
                                ps?.blackoutDate !== tempData?.blackoutDate
                            );
                          });
                        }}>
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </Table>
          <div className="text-center">
            <button
              type="submit"
              className="btn btn-primary px-5"
              disabled={
                !(tempTableData?.length > 0) ||
                promoCodeBlackoutDateUpdateLoading
              }>
              Submit
            </button>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
}

export default PromoCodeModal;
