import moment from 'moment';
import React, {Fragment, useEffect, useRef, useState} from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import Select from 'react-select';
import TourPageTitle from "../../../tour/components/common/TourPageTitle";
import {useVisaPut, useVisaQuery} from "../../visa-api/visaQueryClient";
import {TravellerStatusTable} from "./TravellerStatusTable";
import {useLocation} from "react-router-dom";

export const TravellerStatusSetup = () => {
	const { state } = useLocation();
	const [stateBookingInquiryNumber, setStateBookingInquiryNumber] = useState(state?.inquiryNumber);
	const inputFormRef = useRef(null);
	const travelerTableRef = useRef(null);
	const inquiryNumberSearchRef = useRef(null);
	const requestDateRef = useRef(null);
	const visaCountryRef = useRef(null);
	const visaServiceRef = useRef(null);
	const visaTypeRef = useRef(null);
	const visaModeRef = useRef(null);
	const customerNameRef = useRef(null);
	const customerMobileRef = useRef(null);
	const customerEmailRef = useRef(null);
	const customerRemarksRef = useRef(null);
	const [remarksLengthError, setRemarksLengthError] = useState(false);
	const [bookingId, setBookingId] = useState('');
	const [initialBookingStatus, setInitialBookingStatus] = useState('');
	const [selectedBookingStatus, setSelectedBookingStatus] = useState('');
	const [travellerList, setTravellerList] = useState([]);
	const [selectedInquiryNumber, setSelectedInquiryNumber] = useState([]);
	const [initialTravellerStatus, setInitialTravellerStatus] = useState(new Map());
	const [currentTravellerStatus, setCurrentTravellerStatus] = useState(new Map());
	const dashedPlaceholder = "---------------";
	const mailData = {};

	const customReactSelectStyles = {
		control: (defaultStyles) => ({
			...defaultStyles,
			padding: '0 !important',
			fontSize: '1rem',
			fontWeight: '400',
			lineHeight: '1.5',
			color: '#212529',
			backgroundColor: '#fff',
			border: '1px solid #9568ff !important',
			borderRadius: '0.625rem'
		})
	};

	const formatDateForDisplay = (date) => {
		return moment(date).format('DD-MMM-YYYY');
	}

	const handleInquiryNumberChange = (selectedItem) => {
		const itemData = selectedItem?.value;
		if (itemData) {
			setSelectedInquiryNumber(selectedItem);
			setBookingId(itemData.bookingId);
			setInitialBookingStatus(itemData.bookingStatus);
			setSelectedBookingStatus(itemData.bookingStatus);
			visaCountryRef.current.value = itemData.country;
			visaServiceRef.current.value = itemData.visaService;
			visaTypeRef.current.value = itemData.visaType;
			visaModeRef.current.value = itemData.visaMode;
			customerNameRef.current.value = itemData.customerName;
			customerMobileRef.current.value = itemData.customerMobile;
			customerEmailRef.current.value = itemData.customerEmail;
			requestDateRef.current.value = formatDateForDisplay(itemData.dateOfInquiry);
			refetchTravellerList();
		} else {
			clearForm();
		}
	};

	const { data: inquiryNumbers, refetch: refetchInquiryNumbers } = useVisaQuery(
		['inquiry_number_search', stateBookingInquiryNumber],
		`/visaBooking/travellerStatusInquiries`,
		{
			select : value => value?.map(item => ({
					label: item.inquiryNumber,
					value: item
			})),
			onSuccess : value => value?.map(item => {
				if (item?.label === stateBookingInquiryNumber) {
					setSelectedInquiryNumber(item);
					handleInquiryNumberChange(item);
					setStateBookingInquiryNumber(null);
				}
			}),
			refetchOnMount: true
		}
	);

	const { data: bookingStatusList } = useVisaQuery(
		['booking_status'],
		`/visaBooking/bookingStatusDropdown`
	);

	const { data: fetchedTravellers, refetch: refetchTravellerList, isLoading: travellerListLoading } = useVisaQuery(
		['booking_traveller_list', bookingId],
		`/visaBooking/travellerStatus/${bookingId}`, {
			enabled: bookingId !== ''
		}
	);

	const { data: fetchedMailData, refetch: refetchMailData } = useVisaQuery(
		['mail_data', bookingId],
		`/email/getEmailData?id=${bookingId}&area=VISA_BOOKING_STATUS_UPDATE`, {
			enabled: bookingId !== ''
		}
	);

	const { mutate: tsUpdateMutate } = useVisaPut(`/visaBooking/bookingTravellerStatus`, {
		onSuccess: (response) => {
			setInitialBookingStatus(selectedBookingStatus);
			setInitialTravellerStatus(currentTravellerStatus);
			refetchInquiryNumbers();
			refetchMailData();
		}
	});

	useEffect(() => {
		if (fetchedTravellers) {
			setTravellerList(fetchedTravellers);
			setInitialTravellerStatus(new Map(fetchedTravellers?.map(item => [item.travellerId, item.visaStatus])));
			setCurrentTravellerStatus(new Map(fetchedTravellers?.map(item => [item.travellerId, item.visaStatus])));
		}
	}, [fetchedTravellers]);

	const handleBookingStatusUpdateSubmit = () => {
		if (bookingId) {
			const data = {};
			data.bookingId = bookingId;
			data.bookingStatus = selectedBookingStatus;
			data.travellersStatus = []
			for (let key of currentTravellerStatus.keys()) {
				const value = currentTravellerStatus.get(key);
				data.travellersStatus.push({travellerId: key, status: value})
			}
			tsUpdateMutate(data);
		}
	}

	const clearForm = () => {
		setSelectedInquiryNumber([]);
		setBookingId('');
		setInitialBookingStatus('');
		setSelectedBookingStatus('');
		visaCountryRef.current.value = dashedPlaceholder;
		visaServiceRef.current.value = dashedPlaceholder;
		visaTypeRef.current.value = dashedPlaceholder;
		visaModeRef.current.value = dashedPlaceholder;
		customerNameRef.current.value = dashedPlaceholder;
		customerMobileRef.current.value = dashedPlaceholder;
		customerEmailRef.current.value = dashedPlaceholder;
		customerRemarksRef.current.value = "";
		requestDateRef.current.value = dashedPlaceholder;
		setTravellerList([]);
	}

	const resetToInitialBookingStatus = () => {
		setSelectedBookingStatus(initialBookingStatus);
	}

	const prepareMailData = () => {
		if (fetchedMailData) {
			mailData.toMail = [fetchedMailData?.toEmail];
			mailData.ccMail = [fetchedMailData?.ccEmail];
			mailData.subject = fetchedMailData?.subject;
			mailData.body = fetchedMailData?.body;
			mailData.remarks = customerRemarksRef.current.value;
		}
	}

	return (
		<Fragment>
			<div ref={inputFormRef} />

			<TourPageTitle
				activeMenu="Traveler Wise Status Update"
				motherMenu="Visa Service"
				pageContent="Traveler Wise Status Update"
			/>

			<div>
				<div className="row">
					<div className="mt-2 mb-4">
						<h1 className="fw-bold fs-32" style={{ color: '#362465' }}>
							Traveler Wise Status Update
						</h1>
					</div>
					<div className="col-lg-12">
						<div className="card">
							<div className="card-header">
								<h4 className="card-title">Search Info</h4>
							</div>
							<div className="card-body">
								<div className="row justify-content-md-center">
									<div className="col col-6 form-group mb-3">
										<label className="col-form-label">
											Request ID
											<span className="text-danger">&nbsp;*</span>
										</label>
										<div>
											<Select
												ref={inquiryNumberSearchRef}
												isClearable={true}
												value={selectedInquiryNumber}
												inputId="selectInputElement"
												onChange={handleInquiryNumberChange}
												options={inquiryNumbers || []}
												placeholder="Search an Inquiry Number"
												styles={customReactSelectStyles}
											/>
										</div>
									</div>

									<div className="col col-6 form-group mb-3">
										<label
											className="col-form-label">
											Request Date
											<span className="text-danger">&nbsp;*</span>
										</label>
										<div>
											<input
												ref={requestDateRef}
												disabled
												type="text"
												className="form-control"
												placeholder={dashedPlaceholder}
											/>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					<div className="col-lg-12">
						<div className="card">
							<div className="card-header">
								<h4 className="card-title">Visa Service Info</h4>
							</div>
							<div className="card-body">
								<div className="row justify-content-md-center">
									<div className="col col-6 form-group mb-3">
										<label className="col-form-label">
											Visa Country
											<span className="text-danger">&nbsp;*</span>
										</label>
										<div>
											<input
												ref={visaCountryRef}
												disabled
												type="text"
												className="form-control"
												placeholder={dashedPlaceholder}
											/>
										</div>
									</div>

									<div className="col col-6 form-group mb-3">
										<label className="col-form-label">
											Visa Service
											<span className="text-danger">&nbsp;*</span>
										</label>
										<div>
											<input
												ref={visaServiceRef}
												disabled
												type="text"
												className="form-control"
												placeholder={dashedPlaceholder}
											/>
										</div>
									</div>

									<div className="col col-6 form-group mb-3">
										<label className="col-form-label">
											Visa Type
											<span className="text-danger">&nbsp;*</span>
										</label>
										<div>
											<input
												ref={visaTypeRef}
												disabled
												type="text"
												className="form-control"
												placeholder={dashedPlaceholder}
											/>
										</div>
									</div>

									<div className="col col-6 form-group mb-3">
										<label className="col-form-label">
											Visa Mode
											<span className="text-danger">&nbsp;*</span>
										</label>
										<div>
											<input
												ref={visaModeRef}
												disabled
												type="text"
												className="form-control"
												placeholder={dashedPlaceholder}
											/>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>

					<div className="col-lg-12">
						<div className="card">
							<div className="card-header">
								<h4 className="card-title">Booking Customer Info</h4>
							</div>
							<div className="card-body">
								<div className="row justify-content-md-center">
									<div className="col col-6 form-group mb-3">
										<label className="col-form-label">
											Customer Name
											<span className="text-danger">&nbsp;*</span>
										</label>
										<div>
											<input
												ref={customerNameRef}
												disabled
												type="text"
												className="form-control"
												placeholder={dashedPlaceholder}
											/>
										</div>
									</div>

									<div className="col col-6 form-group mb-3">
										<label className="col-form-label">
											Phone Number
											<span className="text-danger">&nbsp;*</span>
										</label>
										<div>
											<input
												ref={customerMobileRef}
												disabled
												type="text"
												className="form-control"
												placeholder={dashedPlaceholder}
											/>
										</div>
									</div>

									<div className="col col-6 form-group mb-3">
										<label className="col-form-label">
											Email Address
											<span className="text-danger">&nbsp;*</span>
										</label>
										<div>
											<input
												ref={customerEmailRef}
												disabled
												type="text"
												className="form-control"
												placeholder={dashedPlaceholder}
											/>
										</div>
									</div>

									<div className="col col-6 form-group mb-3">
										<label className="col-form-label">
											Booking Status
											<span className="text-danger">&nbsp;*</span>
										</label>
										<div>
											<select className="form-select" onChange={(e) => {
												setSelectedBookingStatus(e.target.value)
											}}>
												<option value="" hidden>--Select--</option>
												{bookingStatusList?.map((item) => (
													<option key={item.value} value={item.value} selected={item.value === selectedBookingStatus}>
														{item.name}
													</option>
												))}
											</select>
										</div>
									</div>

									<div className="col col-12 form-group mb-3 row">
										<label className="col-form-label px-0">
											Remarks
										</label>
										<textarea
											ref={customerRemarksRef}
											rows="2"
											className="form-control"
											placeholder="Enter Remarks"
											onChange={() => setRemarksLengthError(customerRemarksRef.current.value.length > 300)}
										></textarea>
										{remarksLengthError && (
											<p className="text-danger mt-2 mb-0 p-0">Remarks cannot exceed 300 characters</p>
										)}
									</div>
								</div>
							</div>
						</div>
					</div>

					<div className="mt-3">
						<div className="row">
							<div className="col-lg-12 p-0 text-end">
								<button
									type="button"
									className={`btn btn-lg me-4 py-4 ${!bookingId ? 'disabled' : ''}`}
									style={{ backgroundColor: '#362465', color: '#fff' }}
									onClick={() => {
										travelerTableRef.current.updateAllTravellerStatus(parseInt(selectedBookingStatus));
									}}>
									Apply To All
								</button>
							</div>
						</div>
					</div>
				</div>

				<div className="row">
					<div className="mt-4 mb-4">
						<h1 className="fw-bold fs-32" style={{ color: '#362465' }}>
							Traveler List
						</h1>
					</div>
					<div className="col-lg-12">
						<TravellerStatusTable
							ref={travelerTableRef}
							bookingId={bookingId}
							bookingStatusList={bookingStatusList}
							mailData={mailData}
							prepareMailData={prepareMailData}
							customerRemarksRef={customerRemarksRef}
							travellerList={travellerList}
							travellerListLoading={travellerListLoading}
							initialTravellerStatus={initialTravellerStatus}
							currentTravellerStatus={currentTravellerStatus}
							resetToInitialBookingStatus={resetToInitialBookingStatus}
							handleBookingStatusUpdateSubmit={handleBookingStatusUpdateSubmit}
						/>
					</div>
				</div>
			</div>
		</Fragment>
	);
};

