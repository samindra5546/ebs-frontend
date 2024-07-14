import React, {
  createRef,
  forwardRef,
  useImperativeHandle,
  useRef,
  useState
} from 'react';
import { Table } from 'react-bootstrap';
import {
  TableEmptyMessage,
  TableLoaderSkeleton
} from '../../../shared/components/table';
import VisaInquiryCreateMailModal from '../visa-inquiry/VisaInquiryCreateMailModal';

export const TravellerStatusTable = forwardRef(
  (
    {
      bookingId,
      travellerList,
      travellerListLoading,
      bookingStatusList,
      mailData,
      // prepareMailData,
      initialBookingStatus,
      mailEligibleStatusCode,
      selectedInquiryNumber,
      customerRemarksRef,
      initialTravellerStatus,
      currentTravellerStatus,
      resetToInitialBookingStatus,
      handleBookingStatusUpdateSubmit
    },
    ref
  ) => {
    const [showMailModal, setShowMailModal] = useState(false);
    const optionRefs = useRef({});
    optionRefs.current = travellerList?.map((item) => createRef());
    const travellerWiseOptionRefs = [];

    useImperativeHandle(ref, () => ({
      applyToAllTravellerStatus(status) {
        if (status) {
          optionRefs?.current?.map((optionRef) => {
            optionRef.current.value = status;
          });
          for (let key of currentTravellerStatus.keys()) {
            currentTravellerStatus?.set(key, status);
          }
        }
      }
    }));

    const resetTravellerStatusDropdown = () => {
      resetToInitialBookingStatus();
      optionRefs?.current?.map((optionRef) => {
        travellerWiseOptionRefs?.map((travellerWiseRef) => {
          if (optionRef === travellerWiseRef.optionRef) {
            optionRef.current.value = initialTravellerStatus?.get(
              travellerWiseRef.travellerId
            );
          }
        });
      });
    };

    return (
      <>
        <Table
          responsive={true}
          className="table-bordered primary-table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center w-5">
                SL
              </th>
              <th scope="col" className="w-25">
                Full Name
              </th>
              <th scope="col" className="w-25">
                Date of Birth
              </th>
              <th scope="col" className="w-25">
                Passport No.
              </th>
              <th scope="col" className="w-25">
                Passport Expiry Date
              </th>
              <th scope="col" className="w-25">
                Status
              </th>
            </tr>
          </thead>

          {travellerListLoading && bookingId ? (
            <TableLoaderSkeleton />
          ) : (
            <tbody>
              {travellerList?.length === 0 ? (
                <TableEmptyMessage />
              ) : (
                travellerList?.map((item, index) => {
                  const {
                    travellerId,
                    travellerName,
                    dateOfBirth,
                    passportNumber,
                    passportExpiryDate,
                    visaStatus
                  } = item;
                  return (
                    <tr key={travellerId} className="bg-white fs-16">
                      <td className="text-center">{index + 1}</td>
                      <td>{travellerName}</td>
                      <td>{dateOfBirth}</td>
                      <td>{passportNumber}</td>
                      <td>{passportExpiryDate}</td>
                      <td>
                        <select
                          className="form-select"
                          style={{ minWidth: '150px' }}
                          ref={optionRefs.current[index]}
                          onChange={(e) => {
                            currentTravellerStatus.set(
                              travellerId,
                              parseInt(e.target.value)
                            );
                          }}>
                          {travellerWiseOptionRefs.push({
                            travellerId: travellerId,
                            optionRef: optionRefs.current[index]
                          })}
                          <option value="" hidden>
                            --Select--
                          </option>
                          {bookingStatusList?.map((item) => (
                            <option
                              key={item.value}
                              value={item.value}
                              selected={item.value === visaStatus}>
                              {item.name}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          )}
        </Table>

        <div className="mt-3 mb-5">
          <div className="row">
            <div className="form-group row p-0">
              <div className="col-lg-12 p-0 text-end">
                <button
                  type="submit"
                  className={`btn btn-secondary me-3 ${!bookingId ? 'disabled' : ''}`}
                  onClick={() => handleBookingStatusUpdateSubmit()}>
                  Save
                </button>
                <button
                  type="button"
                  className={`btn btn-outline-secondary me-3 ${!bookingId ? 'disabled' : ''}`}
                  onClick={() => {
                    resetTravellerStatusDropdown();
                    customerRemarksRef.current.value = '';
                  }}>
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    //   prepareMailData();
                    setShowMailModal(true);
                  }}
                  className={`btn btn-primary ${!mailEligibleStatusCode.includes(initialBookingStatus) || customerRemarksRef?.current?.value?.length > 300 ? 'disabled' : ''}`}>
                  Send Mail
                </button>
              </div>
            </div>
          </div>
        </div>

        <VisaInquiryCreateMailModal
          mailData={mailData}
          showModal={showMailModal}
          setShowModal={setShowMailModal}
        />
      </>
    );
  }
);
TravellerStatusTable.displayName = '';
