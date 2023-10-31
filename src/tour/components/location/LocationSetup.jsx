import { yupResolver } from '@hookform/resolvers/yup'
import React, { Fragment, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import * as yup from 'yup'
import useUrlPagination from '../../../hooks/useUrlPagination'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import LocationListsTable from './LocationListsTable'
import PointsOfInterest from '../dynamic-point-of-interest-form/pointOfInterestForm.component'
import {
	useTourPost,
	useTourPut,
	useTourQuery
} from '../../tour-api/tourQueryClient'
import LocationImageTable from '../dynamic-image-table/LocationImageTable'

export const LocationSetup = () => {
	const [addPoi, setAddPoi] = useState(false)
	const [locationSetupId, setLocationSetupId] = useState(null)
	const [showLocationList, setShowLocationList] = useState(true)
	const [locationStatus, setLocationStatus] = useState(true)
	const inputFormRef = useRef(null)
	const initialData = {
		imageList: [[{ file: '' }]],
		locationName: '',
		isActive: true,
		pointsOfInterests: [
			{
				poiName: '',
				description: '',
				isActive: true,
				pointsOfInterestContents: [
					{
						path: '',
						position: '',
						videoLink: ''
					}
				]
			}
		]
	}
	const [initialFormData, setInitialFormData] = useState(initialData)

	//pagination
	const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
		useUrlPagination()

	// location create mutation
	const { mutate: locationCreateMutate, isLoading: packageTagCreateLoading } =
		useTourPost(
			'/locations',

			{
				onSuccess: (data) => {
					setLocationSetupId(data?.data?.id)
					// setShowLocationList(true)
					// reset()
					// refetch()
				}
			}
		)

	// location update mutation
	const {
		mutate: locationUpdateMutate,
		isLoading: packageTagUpdateLoading,
		data: postedResponse
	} = useTourPut(`/locations/${locationSetupId}`, {
		onSuccess: (data) => {
			// reset()
			// refetch()
			// setShowLocationList(true)
		}
	})

	// get all location list
	const {
		isLoading: allLocationLoading,
		refetch,
		data: allLocationList
	} = useTourQuery(
		['location-list', page, size],
		`/locations?pageNumber=${page}&pageSize=${size}`,

		{
			onSuccess: ({ data = {} }) => {
				rollbackPageByRecords(data?.totalElements)
			}
		}
	)

	const { data: tagIdentifierResponse } = useTourQuery(
		['tag_identifier'],
		`/tourIdentifiers/active`
	)

	const { data: countryResponse } = useTourQuery(
		['country'],
		`/tourCountries/active`
	)

	//location create schema
	const locationSetupScheme = yup
		.object({
			imageList: yup.array().of(
				yup.array().of(
					yup.object({
						file: yup.mixed()
					})
				)
			),
			locationName: yup
				.string('Please enter a valid location name')
				.trim()
				.required('Location name is required.'),
			description: yup
				.string('Please enter a valid location name')
				.trim()
				.max(500, 'Location name must not exceed 50 characters'),
			localCurrency: yup
				.string('Please enter Valid Local Currency')
				.trim()
				.nullable(),
			localLanguage: yup
				.string('Please enter Valid Local Language')
				.trim()
				.nullable(),
			latitude: yup.string().nullable(),
			longitude: yup.string().nullable(),
			locationMapLink: yup.string().required('Map link is required'),
			weather: yup.string('please put a valid weather inofrmation'),
			isActive: yup.boolean('status'),
			sortOrder: yup
				.number()
				.nullable()
				.typeError('Must be a number')
				.min(1, 'Must be greater than 0')
				.transform((_, val) => (val === '' ? null : Number(val))),
			tagIdentifierId: yup.mixed().nullable(),
			countryId: yup.mixed().nullable()
			// pointsOfInterests: yup.array().of(
			// 	yup.object({
			// 		poiName: yup.string().nullable(),
			// 		description: yup.string().nullable(),
			// 		isActive: yup.boolean('status'),
			// 		pointsOfInterestContents: yup.array().of(
			// 			yup.object({
			// 				path: yup.string('').nullable(''),
			// 				videoLink: yup.string('').trim().nullable(),
			// 				position: yup.string().when('latitude', {
			// 					is: null || undefined || '',
			// 					then: () => yup.string().optional(),
			// 					otherwise: yup.string().required('test')
			// 				})
			// 			})
			// 		)
			// 	})
			// )
		})
		.required()

	// Location submit form
	const {
		register,
		handleSubmit,
		setValue,
		getValues,
		setFocus,
		reset,
		control,
		watch,
		setError,
		clearErrors,
		formState: { errors }
	} = useForm({
		mode: 'all',
		resolver: yupResolver(locationSetupScheme),
		defaultValues: initialFormData
	})

	//
	// const convertToFormData = async (fileArray, jsonObject) => {
	// 	const formData = new FormData()
	// 	formData.append('request', JSON.stringify(jsonObject, null, 2))
	//
	// 	if (!!fileArray && Array.isArray(fileArray)) {
	// 		const fetchPromises = fileArray.map(async (item) => {
	// 			const fileInputName = 'files'
	//
	// 			if (item.file instanceof File) {
	// 				formData.append(fileInputName, item.file)
	// 			}
	// 		})
	//
	// 		// Wait for all fetch promises to resolve before returning the formData
	// 		await Promise.all(fetchPromises)
	//
	// 		return formData
	// 	}
	// }

	const convertToFormData = async (poiImages, locationImages, jsonObject) => {
		const formData = new FormData()
		formData.append('request', JSON.stringify(jsonObject, null, 2))
		const promises = []

		if (!!poiImages && Array.isArray(poiImages)) {
			poiImages.forEach((item) => {
				const fileInputName = 'files'
				if (item.file instanceof File) {
					formData.append(fileInputName, item.file)
					promises.push(Promise.resolve())
				}
			})
		}

		if (!!locationImages && Array.isArray(locationImages)) {
			locationImages.forEach((item) => {
				const fileInputName = 'locationImages'
				if (item instanceof File) {
					formData.append(fileInputName, item)
					promises.push(Promise.resolve())
				}
			})
		}

		await Promise.all(promises)

		return formData
	}

	// const onSubmit = (data) => {
	// 	const { imageList = [], ...rest } = data
	// 	const arrayOfObjects = imageList?.reduce((result, innerArray) => {
	// 		return result.concat(innerArray)
	// 	}, [])
	//
	// 	convertToFormData(arrayOfObjects, rest).then((converted) => {
	// 		if (locationSetupId) {
	// 			locationUpdateMutate(converted)
	// 		} else {
	// 			locationCreateMutate(converted)
	// 		}
	// 	})
	// }

	const onSubmit = (data) => {
		const { imageList = [], locationImages = [], ...rest } = data
		const poiImages = imageList?.reduce((result, innerArray) => {
			return result.concat(innerArray)
		}, [])

		convertToFormData(poiImages, locationImages, rest).then((converted) => {
			if (locationSetupId) {
				locationUpdateMutate(converted)
			} else {
				locationCreateMutate(converted)
			}
		})
	}

	// const updateHandler = async (data) => {
	// 	setAddPoi(true)
	// 	setInitialFormData(data)
	// 	setLocationSetupId(data?.id)
	// 	setValue('locationName', data.locationName)
	// 	setValue('description', data.description)
	// 	setValue('latitude', data.latitude)
	// 	setValue('longitude', data.longitude)
	// 	setValue('locationMapLink', data.locationMapLink)
	// 	setValue('localCurrency', data.localCurrency)
	// 	setValue('localLanguage', data.localLanguage)
	// 	setValue('weather', data.weather)
	// 	setValue('isActive', data.isActive)
	//
	// 	if (data?.pointsOfInterests && Array.isArray(data?.pointsOfInterests)) {
	// 		await Promise.all(
	// 			data.pointsOfInterests.map(async (item, parentIndex) => {
	// 				setValue(`pointsOfInterests[${parentIndex}].poiName`, item.poiName)
	// 				setValue(
	// 					`pointsOfInterests[${parentIndex}].description`,
	// 					item.description
	// 				)
	// 				setValue(`pointsOfInterests[${parentIndex}].isActive`, item.isActive)
	// 				setValue(`pointsOfInterests[${parentIndex}].id`, item.id)
	//
	// 				if (
	// 					item.pointsOfInterestContents &&
	// 					Array.isArray(item.pointsOfInterestContents)
	// 				) {
	// 					const contentPromises = item.pointsOfInterestContents.map(
	// 						async (content, index) => {
	// 							try {
	// 								const response = await fetch(content?.path)
	// 								const blob = await response.blob()
	// 								const urlObj = new URL(content?.path)
	// 								const fileName = urlObj.pathname.split('/').pop()
	// 								const existingFile = new File([blob], fileName, {
	// 									type: 'image/webp'
	// 								})
	//
	// 								setValue(
	// 									`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.path`,
	// 									existingFile?.name
	// 								)
	// 								setValue(
	// 									`imageList.${parentIndex}.${index}.file`,
	// 									existingFile
	// 								)
	// 								setValue(
	// 									`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.id`,
	// 									content?.id
	// 								)
	// 								setValue(
	// 									`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.position`,
	// 									content?.position
	// 								)
	// 								setValue(
	// 									`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.videoLink`,
	// 									content?.videoLink
	// 								)
	// 							} catch (error) {
	// 								console.error('Error fetching the image:', error)
	// 							}
	// 						}
	// 					)
	//
	// 					// Wait for all contentPromises to resolve before continuing
	// 					await Promise.all(contentPromises)
	// 				}
	// 			})
	// 		)
	//
	// 		setShowLocationList(false)
	// 	}
	//
	// 	setShowLocationList(false)
	//
	// 	if (data?.pointsOfInterests?.length === 0) {
	// 		setAddPoi(false)
	// 	}
	// }

	const updateHandler = async (data) => {
		console.log(data)
		setAddPoi(true)
		setInitialFormData(data)
		setLocationSetupId(data?.id)
		setValue('locationName', data.locationName)
		setValue('description', data.description)
		setValue('latitude', data.latitude)
		setValue('longitude', data.longitude)
		setValue('locationMapLink', data.locationMapLink)
		setValue('localCurrency', data.localCurrency)
		setValue('localLanguage', data.localLanguage)
		setValue('weather', data.weather)
		setValue('isActive', data.isActive)
		setValue('sortOrder', data.sortOrder)
		setValue('tagIdentifierId', data.tagIdentifierId)
		setValue('countryId', data.countryId)

		const promises = []

		if (data?.pointsOfInterests && Array.isArray(data?.pointsOfInterests)) {
			promises.push(
				Promise.all(
					data.pointsOfInterests.map(async (item, parentIndex) => {
						setValue(`pointsOfInterests[${parentIndex}].poiName`, item.poiName)
						setValue(
							`pointsOfInterests[${parentIndex}].description`,
							item.description
						)
						setValue(
							`pointsOfInterests[${parentIndex}].isActive`,
							item.isActive
						)
						setValue(`pointsOfInterests[${parentIndex}].id`, item.id)

						if (
							item.pointsOfInterestContents &&
							Array.isArray(item.pointsOfInterestContents)
						) {
							const contentPromises = item.pointsOfInterestContents.map(
								async (content, index) => {
									try {
										const response = await fetch(content?.path)
										const blob = await response.blob()
										const urlObj = new URL(content?.path)
										const fileName = urlObj.pathname.split('/').pop()
										const existingFile = new File([blob], fileName, {
											type: 'image/webp'
										})

										setValue(
											`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.path`,
											existingFile?.name
										)
										setValue(
											`imageList.${parentIndex}.${index}.file`,
											existingFile
										)
										setValue(
											`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.id`,
											content?.id
										)
										setValue(
											`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.position`,
											content?.position
										)
										setValue(
											`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.videoLink`,
											content?.videoLink
										)
									} catch (error) {
										console.error('Error fetching the image:', error)
									}
								}
							)

							// Wait for all contentPromises to resolve before continuing
							await Promise.all(contentPromises)
						}
					})
				)
			)
		}

		if (data?.locationContents && Array.isArray(data?.locationContents)) {
			promises.push(
				Promise.all(
					data.locationContents.map(async (item, index) => {
						setValue(`locationContents[${index}].id`, item.id)
						setValue(`locationContents[${index}].position`, item.position)
						setValue(`locationContents[${index}].contentType`, item.contentType)
						setValue(`locationContents[${index}].mimeType`, item.mimeType)
						setValue(`locationContents[${index}].path`, item.path)
						setValue(`locationContents[${index}].isActive`, item.isActive)
						try {
							const response = await fetch(item.path)
							const blob = await response?.blob()
							const urlObj = new URL(item.path)
							const fileName = urlObj.pathname.split('/').pop()
							const existingFile = new File([blob], fileName, {
								type: 'image/webp'
							})

							setValue(`locationImages[${index}]`, existingFile)
						} catch (error) {
							console.error('Error fetching the image:', error)
						}
					})
				)
			)
		}

		await Promise.all(promises)

		setShowLocationList(false)
	}

	const poiToggleHandler = () => {
		setAddPoi((addPoi) => !addPoi)
	}

	useEffect(() => {
		refetch()
	}, [])
	const firstEmptyRow = []

	return (
		<>
			<PageTitle
				activeMenu={
					!!showLocationList
						? `Location List`
						: 'Location List / Location Setup'
				}
				motherMenu="Package"
				pageContent="Location Setup"
			/>

			<div className="d-flex justify-content-between mt-2 mb-3">
				<h2>{!showLocationList ? 'Location Setup' : 'Location List'}</h2>
				<button
					type="button"
					style={
						showLocationList
							? {
									backgroundColor: '#362465',
									marginRight: '5px',
									color: '#fff'
							  }
							: {
									backgroundColor: '#EAE0FF',
									marginRight: '5px',
									color: '#362465',
									borderWidth: '2px',
									borderColor: '#362465'
							  }
					}
					className="btn mb-3"
					onClick={() => {
						setShowLocationList(!showLocationList)
						setAddPoi(false)
						setLocationSetupId(false)
						reset()
						refetch()
						setPage(1)
						setSize(10)
					}}>
					{showLocationList ? 'Create' : 'Back To List View'}
				</button>
			</div>

			{showLocationList ? (
				<div className="col-lg-12">
					<div className="card">
						<div className="card-body">
							<LocationListsTable
								refetch={refetch}
								setLocationSetupId={setLocationSetupId}
								updateHandler={updateHandler}
								data={allLocationList}
								page={page}
								setPage={setPage}
								size={size}
								setSize={setSize}
							/>
						</div>
					</div>
				</div>
			) : (
				<form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
					<Fragment>
						<div ref={inputFormRef} />

						<div className="row">
							<div className="col-lg-12">
								<div className="card">
									<div className="card-header">
										<h4 className="card-title">
											{locationSetupId ? 'Update' : 'Add'} Location Info
										</h4>
									</div>

									<div className="card-body">
										<div className="form-validation">
											<div className="row">
												<div className="col-xl-12">
													<div className="form-group mb-3 row">
														<label
															htmlFor="locationName"
															className="col-lg-2 col-form-label">
															Location Name
															<span className="text-danger ps-1">*</span>
														</label>
														<div className="col-lg-9">
															<input
																type="text"
																className="form-control"
																placeholder="Enter location name"
																{...register('locationName')}
															/>
															{errors && (
																<p className="text-danger m-0">
																	{errors?.locationName?.message}
																</p>
															)}
														</div>
													</div>
												</div>
												<div className="col-xl-12">
													<div className="form-group mb-3 row">
														<label
															htmlFor="description"
															className="col-lg-2 col-form-label">
															Description
														</label>
														<div className="col-lg-9">
															<textarea
																rows={3}
																type="text"
																className="form-txtarea form-control"
																placeholder="Write Location description here"
																{...register('description')}
															/>
															{errors && (
																<p className="text-danger m-0">
																	{errors?.description?.message}
																</p>
															)}
														</div>
													</div>
												</div>
												<div className="col-xl-12">
													<div className="row">
														<div className="col-xl-6">
															<div className="form-group mb-3 row">
																<label
																	className="col-lg-4 col-form-label"
																	htmlFor="latitude">
																	Latitude
																</label>
																<div className="col-lg-6">
																	<input
																		type="text"
																		className="form-control"
																		placeholder="Enter Latitude"
																		{...register('latitude')}
																	/>
																	{errors && (
																		<p className="text-danger m-0">
																			{errors?.latitude?.message}
																		</p>
																	)}
																</div>
															</div>
														</div>
														<div className="col-xl-6">
															<div className="form-group mb-3 row">
																<label
																	className="col-lg-4 col-form-label"
																	htmlFor="longitude">
																	Longitude
																</label>

																<div className="col-lg-6">
																	<input
																		type="text"
																		className="form-control"
																		placeholder="Enter Longitude"
																		{...register('longitude')}
																	/>
																	{errors && (
																		<p className="text-danger m-0">
																			{errors?.longitude?.message}
																		</p>
																	)}
																</div>
															</div>
														</div>
													</div>
												</div>
												<div className="col-xl-12">
													<div className="row">
														<div className="col-xl-6">
															<div className="form-group mb-3 row">
																<label
																	className="col-lg-4 col-form-label"
																	htmlFor="locationMapLink">
																	Location Map Link
																	<span className="text-danger ps-1">*</span>
																</label>
																<div className="col-lg-6">
																	<input
																		type="text"
																		className="form-control"
																		placeholder="Enter Map Link"
																		{...register('locationMapLink')}
																	/>
																	{errors && (
																		<p className="text-danger m-0">
																			{' '}
																			{errors?.locationMapLink?.message}
																		</p>
																	)}
																</div>
															</div>
														</div>
														<div className="col-xl-6">
															<div className="form-group mb-3 row">
																<label
																	htmlFor="localCurrency"
																	className="col-lg-4 col-form-label">
																	Local Currency
																</label>
																<div className="col-lg-6">
																	<input
																		type="text"
																		className="form-control"
																		placeholder="Enter Local Currency"
																		{...register('localCurrency')}
																	/>
																	{errors && (
																		<p className="text-danger m-0">
																			{errors?.localCurrency?.message}
																		</p>
																	)}
																</div>
															</div>
														</div>
													</div>
												</div>
												<div className="col-xl-12">
													<div className="row">
														<div className="col-xl-6">
															<div className="form-group mb-3 row">
																<label
																	htmlFor="localLanguage"
																	className="col-lg-4 col-form-label">
																	Language
																</label>
																<div className="col-lg-6">
																	<input
																		type="text"
																		className="form-control"
																		placeholder="Enter Local Language"
																		{...register('localLanguage')}
																	/>
																	{errors && (
																		<p className="text-danger m-0">
																			{errors?.localCurrency?.message}
																		</p>
																	)}
																</div>
															</div>
														</div>
														<div className="col-xl-6">
															<div className="form-group mb-3 row">
																<label
																	className="col-lg-4 col-form-label"
																	htmlFor="weather">
																	Weather Information
																</label>
																<div className="col-lg-6">
																	<input
																		type="text"
																		className="form-control"
																		placeholder="Enter Weather Information"
																		{...register('weather')}
																	/>
																	{errors && (
																		<p className="text-danger m-0">
																			{errors?.weatherInformation?.message}
																		</p>
																	)}
																</div>

																{/* {errors && (
                            <p className="text-danger m-0">
                              {`No type found for policy.`}
                            </p>
                          )} */}
															</div>
														</div>
													</div>
												</div>
												<div className="col-xl-12">
													<div className="row">
														<div className="col-xl-6">
															<div className="form-group mb-3 row">
																<label
																	className="col-lg-4 col-form-label"
																	htmlFor="tagIdentifierId">
																	Tag Identifier
																</label>
																<div className="col-lg-6">
																	<select
																		className="form-select"
																		defaultValue=""
																		{...register('tagIdentifierId')}>
																		<option value="">
																			Select a tag identifier
																		</option>
																		{tagIdentifierResponse?.map((item) => (
																			<option key={item.id} value={item.id}>
																				{item.name}
																			</option>
																		))}
																	</select>
																	{errors && (
																		<p className="text-danger m-0">
																			{errors.tagIdentifierId?.message}
																		</p>
																	)}
																</div>
															</div>
														</div>
														<div className="col-xl-6">
															<div className="form-group mb-3 row">
																<label
																	className="col-lg-4 col-form-label"
																	htmlFor="sortOrder">
																	Sort Order
																</label>
																<div className="col-lg-6">
																	<input
																		type="number"
																		step="1"
																		className="form-control"
																		placeholder="Enter sort order"
																		{...register('sortOrder')}
																	/>
																	{errors && (
																		<p className="text-danger m-0">
																			{errors.sortOrder?.message}
																		</p>
																	)}
																</div>
															</div>
														</div>
														<div className="col-xl-6">
															<div className="form-group mb-3 row">
																<label
																	className="col-lg-4 col-form-label"
																	htmlFor="tagIdentifierId">
																	Location Country
																</label>
																<div className="col-lg-6">
																	<select
																		className="form-select"
																		defaultValue=""
																		{...register('countryId')}>
																		<option value="">
																			Select location country
																		</option>
																		{countryResponse?.map((item) => (
																			<option key={item.id} value={item.id}>
																				{item.name}
																			</option>
																		))}
																	</select>
																	{errors && (
																		<p className="text-danger m-0">
																			{errors.countryId?.message}
																		</p>
																	)}
																</div>
															</div>
														</div>
													</div>
												</div>
												<div className="col-xl-12">
													<div className="row">
														<div className="col-xl-6">
															<div className="form-group mb-3 row">
																<label
																	className="col-lg-4 col-form-label"
																	htmlFor="isActive">
																	Status
																	<span className="text-danger ps-1">*</span>
																</label>
																<div className="col-lg-6">
																	<div className="form-check form-switch">
																		<input
																			defaultChecked={
																				getValues('isActive') != undefined
																					? getValues('isActive')
																					: true
																			}
																			className="form-check-input"
																			type="checkbox"
																			role="switch"
																			id="isActive"
																			{...register('isActive')}
																			onClick={() =>
																				setLocationStatus(!locationStatus)
																			}
																		/>
																		<label
																			htmlFor="isActive"
																			className="form-check-label mx-2">
																			{getValues('isActive') == true
																				? 'Active'
																				: 'Inactive'}
																		</label>
																	</div>
																</div>
															</div>
														</div>
													</div>
												</div>
											</div>
											<div className="row">
												<div className="col-xl-12">
													<div className="form-group mb-3 row">
														<LocationImageTable
															register={register}
															getValues={getValues}
															setValue={setValue}
															setError={setError}
															watch={watch}
															control={control}
															errors={errors}
															clearErrors={clearErrors}
														/>
													</div>
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</Fragment>
					<Fragment>
						<div ref={inputFormRef} />

						<div className="card">
							<div className="card-header">
								<h4 className="card-title">
									{locationSetupId ? 'Update' : 'Add'} Point of Interest
								</h4>

								<div className="form-check form-switch">
									<input
										onChange={poiToggleHandler}
										value={true}
										id="isActive"
										className="form-check-input"
										role="switch"
										type="checkbox"
										checked={addPoi}
									/>
								</div>
							</div>

							{/* fragment for points of interest */}

							{addPoi && (
								<div className="form-group mb-3 row mt-2">
									<PointsOfInterest
										setAddPoi={setAddPoi}
										getValues={getValues}
										errors={errors}
										register={register}
										setValue={setValue}
										watch={watch}
										control={control}
										pointsOfInterests={firstEmptyRow}
									/>
								</div>
							)}
						</div>
					</Fragment>
					<div className="form-group mb-3 row gap-2">
						<div className="col-lg-8 ms-auto d-flex justify-content-end gap-1">
							{!locationSetupId ? (
								<button
									type="submit"
									className="btn"
									style={{ backgroundColor: '#362465', color: 'white' }}>
									Save Location
								</button>
							) : (
								<button
									type="submit"
									className="btn"
									style={{ backgroundColor: '#362465', color: 'white' }}>
									Update
								</button>
							)}
							{locationSetupId && (
								<button
									type="button"
									className="btn btn-info"
									onClick={() => {
										updateHandler(initialFormData)
									}}>
									Reset
								</button>
							)}
							<button
								type="button"
								onClick={() => {
									locationSetupId ? setShowLocationList(true) : reset()
								}}
								className="btn btn-danger">
								{locationSetupId ? 'Cancel' : 'Reset'}
							</button>
						</div>
					</div>
				</form>
			)}
		</>
	)
}
