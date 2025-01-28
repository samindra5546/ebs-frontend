import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { useState } from 'react';
import { Modal, Table } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import * as yup from 'yup';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import { FlightComponentCode } from '../../../../constants/PermissionComponentCode';
import { formatDatewithMonth } from '../../../../utilities/dateFormatter';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';

function PromoCodeModal({
  openPromoModal,
  handleClosePromoModal,
  updateId,
  setIdForUpdate
}) {
  const [tempTableData, setTempTableData] = useState([]);

  const { control, handleSubmit, reset, setError, clearErrors } = useForm({
    mode: 'onChange',
    defaultValues: {
      fromDate: new Date(),
      toDate: new Date()
    },
    resolver: yupResolver(
      yup.object().shape({
        fromDate: yup.string().required('From Date is required!'),
        toDate: yup.string().required('To Date is required!')
      })
    )
  });

  // get blackout dates
  const {
    data: { data: promoCodeBlackoutDateData = {} } = {},
    isLoading: blackoutDateListIsLoading
  } = useQuery([`/api/DynamicDiscount/GetBlackoutDateListData/${updateId}`], {
    enabled: !!updateId,
    onSuccess: ({ data = {} }) => {
      const cData = data?.map((d) => ({
        showDate: formatDatewithMonth(d?.blackoutDate),
        blackoutDate: d?.blackoutDate
      }));

      setTempTableData(formatDateArray(cData));
    }
  });

  // PUT mutation
  const {
    mutate: promoCodeBlackoutDateUpdate,
    isLoading: promoCodeBlackoutDateUpdateLoading
  } = useFlightUpdate({
    endpoint: '/api/DynamicDiscount/UpdateBlackoutDates',
    onSuccess: () => {
      reset();
      setIdForUpdate(null);
      setTempTableData(null);
      handleClosePromoModal();
    }
  });

  const handleOnSubmit = () => {
    const payload = {
      id: updateId,
      blackoutDates: [
        ...(tempTableData?.map((data) => ({
          date:
            moment(data?.blackoutDate)?.format('YYYY-MM-DD') + 'T00:00:00.000Z'
        })) || [])
      ]
    };

    promoCodeBlackoutDateUpdate(payload);
  };

  const selectedFromDate = useWatch({ control, name: 'fromDate' });
  const selectedToDate = useWatch({ control, name: 'toDate' });

  const formatDateArray = (dateArray) =>
    dateArray?.sort(
      (a, b) => new Date(a?.blackoutDate) - new Date(b?.blackoutDate)
    );

  const addDataListHandler = () => {
    const fromDate = new Date(selectedFromDate);
    const toDate = new Date(selectedToDate);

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
        blackoutDate:
          moment(currentDate)?.format('YYYY-MM-DD') + 'T00:00:00.000Z'
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    const calculateFinalDate = (prevState) => {
      return [
        ...(prevState || []),
        ...(dateList?.filter(
          (date) => !prevState?.some((ps) => ps?.showDate === date?.showDate)
        ) || [])
      ];
    };

    setTempTableData((prevState) =>
      formatDateArray(calculateFinalDate(prevState))
    );
  };

  return (
    <Modal
      show={openPromoModal}
      centered={'center'}
      size={'xl'}
      onHide={() => {
        handleClosePromoModal();
        setIdForUpdate(null);
        reset();
      }}>
      <Modal.Header closeButton>
        <Modal.Title>Blackout Date:</Modal.Title>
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

            {blackoutDateListIsLoading && <TableLoaderSkeleton rowCount={6} />}

            <tbody>
              {!blackoutDateListIsLoading && !(tempTableData?.length > 0) && (
                <tr>
                  <td colSpan={3}>
                    <div className="text-danger text-center w-100 mx-auto py-1 px-2 font-w500 fs-16 d-inline-block">
                      Sorry!, no date selected yet.
                    </div>
                  </td>
                </tr>
              )}

              {!blackoutDateListIsLoading &&
                tempTableData?.length > 0 &&
                tempTableData?.map((tempData, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>{tempData?.showDate}</td>
                    <td>
                      <button
                        type="button"
                        className="btn text-danger rounded border"
                        onClick={() => {
                          setTempTableData((prevState) => {
                            return prevState?.filter(
                              (ps) => ps?.showDate !== tempData?.showDate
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
          <PermissionWrapper
            componentCode={FlightComponentCode.UpdateBlackoutDate}>
            <div className="text-center">
              <button
                type="submit"
                className="btn btn-primary px-5"
                disabled={promoCodeBlackoutDateUpdateLoading}>
                Submit
              </button>
            </div>
          </PermissionWrapper>
        </form>
      </Modal.Body>
    </Modal>
  );
}

export default PromoCodeModal;
