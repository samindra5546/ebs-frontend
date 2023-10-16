import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import { yupResolver } from '@hookform/resolvers/yup'
import { useMutation, useQuery } from '@tanstack/react-query'
import React, { Fragment, useRef, useState } from 'react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import * as yup from 'yup'
import mutationToaster from '../../../utils/mutationToaster'
import InquiryHistoryList from './InquiryHistoryList'
import { useTourPost, useTourQuery } from '../../tour-api/tourQueryClient'
import formatDate from '../common/dateFormatter'
import moment from 'moment'

const InquirySetup = () => {
	const [showInquiryList, setShowInquiryList] = useState(true)
	const [selectedInquiryId, setSelectedInquiryId] = useState(null)
	const [inquirySetupId, setInquirySetupId] = useState(true)
	const [responseStatusbyId, setResponseStatusbyId] = useState(2)
	const inputFormRef = useRef(null)

	//
	// Location submit form
	const {
		register,
		getValues,
		handleSubmit,
		setValue,
		setFocus,
		reset,
		control,
		watch,
		formState: { errors }
	} = useForm({
		mode: 'all'
		// resolver: yupResolver(locationSetupScheme),
		// defaultValues: initialFormData,
	})

	// get all Inquiry ID list
	const {
		isLoading: allLocationLoading,
		isSuccess: idListIsSucces,
		refetch : inquiryRefetch,
		data: allInquiryIdList
	} = useTourQuery(['inquiry-list'], `/tourInquiryResponses/inquiryNumber/list`)

	// inquiryResponseById
	const {
		isLoading: inquiryResponseLoading,
		refetch: inquiryResponseRefetch,
		data: inquiryResponseByIdData
	} = useTourQuery(
		['inquiryResponseById', selectedInquiryId],
		`/tourInquiryResponses/tourInquiry?id=${selectedInquiryId}`,

		{
			enabled: !!selectedInquiryId
		}
	)

	// TourinquiryResponseListById
	const {
		isLoading: tourInquiryResponseLoading,
		refetch: tourInquiryResponseRefetch,
		data: inquiryHistoryListById
	} = useTourQuery(
		['inquiryHistoryListById', selectedInquiryId],
		`/tourInquiryResponses/inquiryId?inquiryId=${selectedInquiryId}&pageNumber=1&pageSize=10`,
		{
			enabled: !!selectedInquiryId
		}
	)

		//submit response
	  const { mutate: inquiryResponseAdd, isLoading: inquiryResponseAddLoading } = useTourPost('/tourInquiryResponses', {
			onSuccess: () => {
				reset()
				inquiryRefetch()
			},
			onError: (v) => console.log(v)
		})

	console.log({ inquiryResponseByIdData })

	const onSubmit = (data) => {
		console.log({data})
		const { responseText, responseDate, inquiryStatus, nextReminderDate, tourInquiryId } = data

		const newObject = { responseText, responseDate, inquiryStatus, nextReminderDate, tourInquiryId }

		inquiryResponseAdd(newObject)
	}

	const nowDateTime = moment(new Date().toLocaleString([], { timeZone: 'Asia/Dhaka' })).format('YYYY-MM-DDTHH:mm')

	return (
		<>
			<PageTitle
				activeMenu={!!showInquiryList ? `Package Inquiry List` : 'Package Inquiry Response'}
				motherMenu="Package"
				pageContent="Inquiry Setup"
			/>

			<div className="d-flex flex-lg-row flex-column justify-content-between px-4">
				<h3 className="">Package Inquiry Response</h3>
			</div>

			<Fragment>
				<div ref={inputFormRef} />

				<form onSubmit={handleSubmit(onSubmit)}>
					<div className="row">
						<div className="col-lg-12">
							<div className="card">
								<div className="card-header">
									<h4 className="card-title">{inquirySetupId ? 'Update' : 'Add'} Inquiry</h4>
								</div>

								<div className="card-body">
									<div className="form-validation">
										<div className="row">
											<div className="col-xl-12">
												<div className="form-group mb-3 row">
													<label htmlFor="locationName" className="col-lg-2 col-form-label">
														Inquiry Id
														<span className="text-danger ps-1">*</span>
													</label>
													<div className="col-lg-4">
														<select
															{...register('inquiry-list')}
															onChange={(e) => {
																setSelectedInquiryId(e.target.value)
																setValue('tourInquiryId', e.target.value)
															}}
															className="form-select">
															<option value="">--Select--</option>
															{allInquiryIdList?.map(({ name = '', id = '', displayName = '' }) => (
																<option value={id} key={id}>
																	{displayName}
																</option>
															))}
														</select>
														{errors && <p className="text-danger m-0">{errors.countryId?.message}</p>}
													</div>
												</div>
											</div>

											{selectedInquiryId && (
												<>
													<div className="col-xl-12">
														<div className="form-group mb-1 row">
															<label htmlFor="description" className="col-lg-2 col-sm-6 col-form-label">
																Inquiry Description
															</label>
															<div className="col-lg-8 pt-1">
																<p type="text" {...register('requirement')} defaultValue={''}>
																	{inquiryResponseByIdData?.requirement}
																</p>
															</div>
														</div>
													</div>
													<div className="col-xl-12">
														<div className="row">
															<div className="col-xl-6">
																<div className="form-group mb-1 row">
																	<label className="col-lg-4 col-form-label" htmlFor="latitude">
																		Customer Email
																	</label>
																	<div className="col-lg-8 pt-1">
																		<p type="text" placeholder="Enter description" {...register('email')}>
																			{inquiryResponseByIdData?.email}
																		</p>
																	</div>
																</div>
															</div>
														</div>
													</div>
													<div className="col-xl-12">
														<div className="row">
															<div className="col-xl-6">
																<div className="form-group mb-1 row">
																	<label className="col-lg-4 col-form-label" htmlFor="inquiryNumber">
																		Customer Phone
																	</label>
																	<div className="col-lg-8 pt-1">
																		<p type="text" placeholder="Enter description" {...register('inquiryNumber')}>
																			{inquiryResponseByIdData?.inquiryNumber}
																		</p>
																	</div>
																</div>
															</div>
														</div>
													</div>
													<div className="col-xl-12">
														<div className="row">
															<div className="col-xl-6">
																<div className="form-group mb-1 row">
																	<label className="col-lg-4 col-form-label" htmlFor="latitude">
																		Inquiry Date
																	</label>
																	<div className="col-lg-8 pt-1">
																		<p type="text" placeholder="Enter description" {...register('dateOfInquiry')}>
																			{formatDate(inquiryResponseByIdData?.dateOfInquiry)}
																		</p>
																	</div>
																</div>
															</div>
														</div>
													</div>
													<div className="col-xl-12">
														<div className="row">
															<div className="col-xl-6">
																<div className="form-group mb-1 row">
																	<label className="col-lg-4 col-form-label" htmlFor="latitude">
																		Response Date
																	</label>
																	<div className="col-lg-8 pt-1">
																		<p type="text" placeholder="Enter description">
																			{formatDate(inquiryResponseByIdData?.responseDate)}
																		</p>
																	</div>
																</div>
															</div>
														</div>
													</div>
													<div className="col-xl-12">
														<div className="row">
															<div className="col-xl-12">
																<div className="form-group mb-3 row">
																	<label className="col-sm-4 col-lg-2 col-form-label" htmlFor="locationMapLink">
																		Response Text
																	</label>
																	<div className="col-lg-8">
																		<input
																			onChange={(e) => {
																				console.log(e)
																			}}
																			type="text"
																			className="form-control border-light"
																			placeholder="Enter Response"
																			{...register('responseText')}
																		/>
																		{/* {errors && <p className="text-danger m-0"> {errors?.locationMapLink?.message}</p>} */}
																	</div>
																</div>
															</div>
														</div>
													</div>
													<div className="col-xl-12">
														<div className="row">
															<div className="col-xl-6">
																<div className="form-group mb-3 row">
																	<label htmlFor="localLanguage" className="col-lg-4 col-form-label">
																		Next Reminder Date
																	</label>

																	<div className="col-lg-8">
																		<Controller
																			control={control}
																			name="nextReminderDate"
																			defaultValue={nowDateTime}
																			render={({ field, fieldState: { error } }) => (
																				<>
																					<input id="val-validFrom" type="datetime-local" min={nowDateTime} className="form-control" {...field} />
																				</>
																			)}
																		/>
																	</div>
																</div>
															</div>
														</div>
													</div>
													<div className="col-xl-12">
														<div className="row">
															<div className="col-xl-6">
																<div className="form-group mb-3 row d-flex align-items-center">
																	<label className="col-lg-4 col-form-label" htmlFor="isActive">
																		Status
																	</label>
																	<div className="col-lg-8">
																		<p className="d-inline-block mb-0">
																			<input
																				defaultChecked
																				type="radio"
																				name="val-inquiryType"
																				value={2}
																				className="align-middle"
																				{...register('inquiryStatus')}
																				// onSelect={() => {
																				// 	// setResponseStatusbyId(2)
																				// 	setValue('inquiryStatus', 5)
																				// }}
																			/>
																			<span className="px-2">Reminder</span>
																		</p>
																		<p className="d-inline-block mb-0">
																			<input
																				type="radio"
																				name="val-inquiryType"
																				value={5}
																				className="align-middle"
																				{...register('inquiryStatus')}
																				// onSelect={() => {
																				// 	// setResponseStatusbyId(5)
																				// 	setValue('inquiryStatus', 5)
																				// }}
																			/>
																			<span className="px-2">Close Inquiry</span>
																		</p>
																	</div>
																</div>
															</div>
														</div>
													</div>
													<div className="d-flex justify-content-end">
														<button
															onClick={() => {
																setValue('responseDate', inquiryResponseByIdData?.responseDate)
															}}
															type="submit"
															style={{
																backgroundColor: '#362465',
																marginRight: '5px'
															}}
															className="btn btn-success ">
															Save Response
														</button>
													</div>
												</>
											)}
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</form>
			</Fragment>

			<Fragment>
				<div className="card mt-5">
					<InquiryHistoryList dataLoading={false} data={inquiryHistoryListById} />
				</div>
			</Fragment>
		</>
	)
}

export default InquirySetup
