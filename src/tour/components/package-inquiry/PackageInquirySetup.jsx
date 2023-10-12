import React, {Fragment, useRef, useState} from "react";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import * as yup from "yup";
import {useMutation, useQuery} from "@tanstack/react-query";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import mutationToaster from "../../../utils/mutationToaster";
import tourAxiosInstance from "../../tour-api/tourAxiosInstance";

export const PackageInquirySetup = () => {
	const inputFormRef = useRef(null);
	const [savedInquiry, setSavedInquiry] = useState({});
	const [generatedInquiryNumber, setGeneratedInquiryNumber] = useState('');
	const [isTourSpecificInquiry, setIsTourSpecificInquiry] = useState(true);
	const [packageId, setPackageId] = useState('');
	const [locationId, setLocationId] = useState('');

	const [inquiryType, setInquiryType] = useState("TOUR_SPECIFIC");

	const updateInquiryType = (type) => {
		setInquiryType(type)
		setValue('inquiryType', type)
	}

	const piSchema = yup
		.object({
			inquiryNumber: yup
				.string(),
			customerName: yup
				.string()
				.trim()
				.required("This field is required"),
			customerEmail: yup
				.string()
				.trim()
				.email("Must be a valid email address"),
			customerMobile: yup
				.string()
				.trim()
				.required("This field is required"),
			customerNeed: yup
				.string(),
			isHajjUmrah: yup
				.boolean(),
			journeyDate: yup
				.string()
				.required("This field is required"),
			inquiryType: yup
				.string(),
			packageId: yup
				.string()
				.when("inquiryType", {
					is: "TOUR_SPECIFIC",
					then: () => yup.string().required("This field is required")
				}),
			locationId: yup
				.string()
				.when("inquiryType", {
					is: "TOUR_SPECIFIC",
					then: () => yup.string().required("This field is required")
				}),
			journeySource: yup
				.string()
				.when("inquiryType", {
					is: "GENERAL",
					then: () => yup.string().required("This field is required")
				}),
			journeyDestination: yup
				.string()
				.when("inquiryType", {
					is: "GENERAL",
					then: () => yup.string().required("This field is required")
				}),
		})
		.required();

	const {
		register,
		handleSubmit,
		setValue,
		setFocus,
		reset,
		clearErrors,
		formState: { errors },
	} = useForm({
		mode: "all",
		resolver: yupResolver(piSchema),
		defaultValues : {},
		values : {}
	});

	const { mutate: piSaveMutate, isLoading: piSaveLoading } = useMutation(
		(payload) =>
			mutationToaster(tourAxiosInstance.post("http://localhost:8089/api/v1/packageInquiries", payload)),
		{
			onSuccess: (data) => {
				reset();
				console.log(data.data);
				setFormValues(data?.data);
			},
		},
	);

	const onSubmit = (data) => {
		console.log(data);
		piSaveMutate({...data});
	};

	// const cpUpdateHandler = (data) => {
	// 	setFormValues(data);
	// };

	const setFormValues = (data) => {
		clearErrors();
		setValue("inquiryNumber", data.inquiryNumber);
		setValue("customerName", data.customerName);
		setValue("customerEmail", data.customerEmail);
		setValue("customerMobile", data.customerMobile);
		setValue("inquiryType", data.inquiryType);
		setValue("isHajjUmrah", data.isHajjUmrah);
		setValue("customerNeed", data.customerNeed);
		setValue("journeySource", data.journeySource);
		setValue("journeyDestination", data.journeyDestination);
		setValue("locationId", data.locationId);
		setValue("packageId", data.packageId);
		setFocus("customerName");
	};

	return (
		<Fragment>
			<div ref={inputFormRef} />

			<PageTitle
				activeMenu="Package Inquiry"
				motherMenu="Package"
				pageContent="Package Inquiry"
			/>

			<form
				className="form-valide"
				action="#"
				method="post"
				onSubmit={handleSubmit(onSubmit)}
			>

				<div className="row">
					<div className="col-lg-12">
						<div className="card">
							<div className="card-header">
								<h4 className="card-title">
									Customer Information
								</h4>
							</div>
							<div className="card-body">
								<div className="row">
									<div className="col-xl-8">
										<div className="form-group mb-3 row">
											<label
												className="col-lg-4 col-form-label"
												htmlFor="customerName"
											>
												Customer Name
												<span className="text-danger">&nbsp;*</span>
											</label>
											<div className="col-lg-8">
												<input
													type="text"
													className="form-control"
													placeholder="Enter Customer Name"
													{...register("customerName")}
												/>
												{errors && (
													<p className="text-danger m-0">
														{errors.customerName?.message}
													</p>
												)}
											</div>
										</div>

										<div className="form-group mb-3 row">
											<label
												className="col-lg-4 col-form-label"
												htmlFor="customerMobile"
											>
												Mobile Number
												<span className="text-danger">&nbsp;*</span>
											</label>
											<div className="col-lg-8">
												<input
													type="text"
													className="form-control"
													placeholder="Enter Mobile Number"
													{...register("customerMobile")}
												/>
												{errors && (
													<p className="text-danger m-0">
														{errors.customerMobile?.message}
													</p>
												)}
											</div>
										</div>

										<div className="form-group mb-3 row">
											<label
												className="col-lg-4 col-form-label"
													htmlFor="customerEmail"
											>
												Email Address
											</label>
											<div className="col-lg-8">
												<input
													type="text"
													className="form-control"
													placeholder="Enter Email Address"
													{...register("customerEmail")}
												/>
												{errors && (
													<p className="text-danger m-0">
														{errors.customerEmail?.message}
													</p>
												)}
											</div>
										</div>

										<div className="form-group mb-3 row d-flex align-items-center">
											<label
												className="col-lg-4 col-form-label"
												htmlFor="inquiryType"
											>
												Inquiry Type
												<span className="text-danger">&nbsp;*</span>
											</label>
											<div className="col-lg-8">
												<p className="d-inline-block mb-0">
													<input
														type="radio"
														checked={inquiryType === "TOUR_SPECIFIC"}
														className="align-middle"
														onClick={() => {
															updateInquiryType("TOUR_SPECIFIC")
															setIsTourSpecificInquiry(true)
														}}
													/>
													<span className="px-2">Tour Package</span>
												</p>
												<p className="d-inline-block mb-0 mx-3">
													<input
														type="radio"
														className="align-middle"
														checked={inquiryType === "GENERAL"}
														onClick={() => {
															updateInquiryType("GENERAL")
															setIsTourSpecificInquiry(false)
														}}
													/>
													<span className="px-2">Custom Inquiry</span>
												</p>
											</div>
										</div>

										<div className="form-group mb-3 row">
											<label
												className="col-lg-4 col-form-label"
												htmlFor="isHajjUmrah"
											>
												Hajj/Umrah
												<span className="text-danger">&nbsp;*</span>
											</label>
											<div className="col-lg-8">
												<input
													defaultChecked={false}
													className="form-check-input align-bottom"
													role="switch"
													type="checkbox"
													{...register("isHajjUmrah")}
												/>
												<span className="px-3">Yes</span>
											</div>
										</div>
									</div>

								</div>
							</div>
						</div>
					</div>
				</div>

				<div className="row">
					<div className="col-lg-12">
						<div className="card">
							<div className="card-header">
								<h4 className="card-title">
									{isTourSpecificInquiry ? 'Tour Package' : 'Customize Package'}
								</h4>
							</div>
							<div className="card-body">
								<div className="row">
									<div className="col-xl-8">
										{isTourSpecificInquiry && (
											<div className="form-group mb-3 row">
												<label
													className="col-lg-4 col-form-label"
													htmlFor="packageId"
												>
													Package Name/Code
												</label>
												<div className="col-lg-8">
													<input
														type="text"
														className="form-control"
														placeholder="Select package name and code"
														{...register("packageId")}
													/>
													{errors && (
														<p className="text-danger m-0">
															{errors.packageId?.message}
														</p>
													)}
												</div>
											</div>
										)}

										<div className="form-group mb-3 row">
											<label
												className="col-lg-4 col-form-label"
												htmlFor="inquiryNumber"
											>
												Inquiry ID
											</label>
											<div className="col-lg-8">
												<input
													disabled
													type="text"
													className="form-control"
													placeholder=""
													{...register("inquiryNumber")}
												/>
											</div>
										</div>

										{isTourSpecificInquiry && (
											<div className="form-group mb-3 row">
												<label
													className="col-lg-4 col-form-label"
													htmlFor="locationId"
												>
													Location
													<span className="text-danger">&nbsp;*</span>
												</label>
												<div className="col-lg-8">
													<input
														type="text"
														className="form-control"
														placeholder="Write tour location"
														{...register("locationId")}
													/>
													{errors && (
														<p className="text-danger m-0">
															{errors.locationId?.message}
														</p>
													)}
												</div>
											</div>
										)}

										<div className="form-group mb-3 row">
											<label
												className="col-lg-4 col-form-label"
												htmlFor="journeyDate"
											>
												When you want to go
												<span className="text-danger">&nbsp;*</span>
											</label>
											<div className="col-lg-8">
												<input
													type="datetime-local"
													className="form-control"
													{...register("journeyDate")}
												/>
												{errors && (
													<p className="text-danger m-0">
														{errors.journeyDate?.message}
													</p>
												)}
											</div>
										</div>

										{!isTourSpecificInquiry && (
											<div className="form-group mb-3 row">
												<label
													className="col-lg-4 col-form-label"
													htmlFor="journeySource"
												>
													Where are you leaving from
													<span className="text-danger">&nbsp;*</span>
												</label>
												<div className="col-lg-8">
													<input
														type="text"
														className="form-control"
														placeholder=""
														{...register("journeySource")}
													/>
													{errors && (
														<p className="text-danger m-0">
															{errors.journeySource?.message}
														</p>
													)}
												</div>
											</div>
										)}

										{!isTourSpecificInquiry && (
											<div className="form-group mb-3 row">
												<label
													className="col-lg-4 col-form-label"
													htmlFor="journeyDestination"
												>
													Location
													<span className="text-danger">&nbsp;*</span>
												</label>
												<div className="col-lg-8">
													<input
														type="text"
														className="form-control"
														placeholder=""
														{...register("journeyDestination")}
													/>
													{errors && (
														<p className="text-danger m-0">
															{errors.journeyDestination?.message}
														</p>
													)}
												</div>
											</div>
										)}

										<div className="form-group mb-3 row">
											<label
												className="col-lg-4 col-form-label"
												htmlFor="customerNeed"
											>
												Customer need in brief
											</label>
											<div className="col-lg-8">
												<textarea
													type="text"
													className="form-txtarea form-control"
													rows="4"
													placeholder="Write Overview Here"
													{...register("customerNeed")}
												></textarea>
												{errors && (
													<p className="text-danger m-0">
														{errors.customerNeed?.message}
													</p>
												)}
											</div>
										</div>
									</div>

								</div>
							</div>
						</div>
					</div>
				</div>

				<div>
					<div className="row">
						<div className="form-group mb-3 row gap-2">
							<div className="col-lg-12 p-0 text-end">
								<button
									type="submit"
									className="btn btn-danger"
									style={{marginRight:15+'px'}}
									// disabled={cpLoading}
								>
									{/*{cpLoading ? `Saving...` : "Save"}*/}
									Reset
								</button>

								<button
									type="submit"
									className="btn btn-primary"
									// disabled={cpLoading}
								>
									{/*{cpLoading ? `Saving...` : "Save"}*/}
									Save Inquiry
								</button>
							</div>
						</div>
					</div>
				</div>
			</form>

		</Fragment>
	);
}