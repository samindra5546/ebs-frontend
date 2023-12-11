import React, {createRef, forwardRef, useImperativeHandle, useRef, useState} from 'react';
import { Table } from 'react-bootstrap';
import {
  TableEmptyMessage,
  TableLoaderSkeleton
} from '../../../tour/components/common/table';
import TravellerStatusMailModal from "./TravellerStatusMailModal";

export const TravellerStatusTable = forwardRef(({
	bookingId,
  travellerList,
  travellerListLoading,
	bookingStatusList,
	mailData,
	prepareMailData,
	customerRemarksRef,
	initialTravellerStatus,
	currentTravellerStatus,
	resetToInitialBookingStatus,
	handleBookingStatusUpdateSubmit
}, ref) => {
	const [showMailModal, setShowMailModal] = useState(false);
	const optionRefs = useRef({});
	optionRefs.current = travellerList?.map(item => createRef());
	const travellerWiseOptionRefs = [];

	useImperativeHandle(ref, () => ({
		updateAllTravellerStatus(status) {
			if (status) {
				optionRefs?.current?.map(optionRef => {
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
		optionRefs?.current?.map(optionRef => {
			travellerWiseOptionRefs?.map(travellerWiseRef => {
				if (optionRef === travellerWiseRef.optionRef) {
					optionRef.current.value = initialTravellerStatus?.get(travellerWiseRef.travellerId);
				}
			})
		})
	}

  return (
    <>
      <Table
        responsive={true}
        className="table-bordered primary-table-bordered"
        style={{ borderCollapse: 'separate', borderSpacing: '0 10px'}}>
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center w-5 p-3">
              SL
            </th>
            <th scope="col" className="w-25 p-3">
              Full Name
            </th>
            <th scope="col" className="w-25 p-3">
              Date of Birth
            </th>
            <th scope="col" className="w-25 p-3">
              Passport No.
            </th>
            <th scope="col" className="w-25 p-3">
              Passport Expiry Date
            </th>
            <th scope="col" className="w-25 p-3">
              Status
            </th>
          </tr>
        </thead>

        {(travellerListLoading && bookingId) ? (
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
                    <td className="text-center p-3">
                      {index + 1}
                    </td>
                    <td className="p-3">{travellerName}</td>
                    <td className="p-3">{dateOfBirth}</td>
                    <td className="p-3">{passportNumber}</td>
                    <td className="p-3">{passportExpiryDate}</td>
                    <td className="p-3">
											<select
												className="form-select"
												style={{minWidth: '150px'}} ref={optionRefs.current[index]}
												onChange={(e) => {
													currentTravellerStatus.set(travellerId, parseInt(e.target.value));
												}}>
												{travellerWiseOptionRefs.push({travellerId: travellerId, optionRef: optionRefs.current[index]})}
												<option value="" hidden>--Select--</option>
												{bookingStatusList?.map((item) => (
													<option key={item.value}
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
								className={`btn btn-lg me-4 py-4 ${!bookingId ? 'disabled' : ''}`}
								style={{ backgroundColor: '#362465', color: '#fff' }}
								onClick={() => {
									handleBookingStatusUpdateSubmit();
								}}>
								Save
							</button>
							<button
								type="button"
								className={`btn btn-lg me-4 py-4 ${!bookingId ? 'disabled' : ''}`}
								style={{
									backgroundColor: '#fff',
									border: '1px solid #362465'
								}}
								onClick={resetTravellerStatusDropdown}>
								Reset
							</button>
							<button
								type="button"
								onClick={() => {
									prepareMailData();
									setShowMailModal(true);
								}}
								className={`btn btn-lg py-4 ${(!bookingId || customerRemarksRef.current.value.length > 300) ? 'disabled' : ''}`}
								style={{ backgroundColor: '#9568FF', color: '#fff' }}>
								Send Mail
							</button>
						</div>
					</div>
				</div>
			</div>

			<TravellerStatusMailModal
				mailData={mailData}
				showModal={showMailModal}
				setShowModal={setShowMailModal}
			/>
    </>
  );
});
TravellerStatusTable.displayName = '';