import { yupResolver } from '@hookform/resolvers/yup'
import React, { useEffect, useRef } from 'react'
import { Controller, useForm } from 'react-hook-form'
import Select from 'react-select'
import PackageImageTable from './PackageImageTable'
import { useTourQuery } from '../../tour-api/tourQueryClient'
import { BrochureUpload } from './BrochureUpload'
import FormLabel from '../common/FormLabel'
import { packageStepOneSchema } from './packageSchema'
import CustomTextInput from '../hook-form-components/CustomTextInput'

const StepOne = ({
	nextStep,
	formData,
	setFormData,
	categories,
	tags,
	days,
	loadingContent
}) => {
	const {
		register,
		handleSubmit,
		setValue,
		watch,
		control,
		getValues,
		reset,
		formState: { errors }
	} = useForm({
		mode: 'all',
		resolver: yupResolver(packageStepOneSchema),
		defaultValues: formData
	})
	const countryId = watch('countryId')
	const isHajjUmrahPackage = watch('isHajjUmrahPackage')
	const packageMode = watch('packageMode')

	const { data: dataTourDirectionList } = useTourQuery(
		['tour_direction_list'],
		`/tourPackages/tourDirections`
	)

	const { data: dataCountryList } = useTourQuery(
		['country_list'],
		`/tourCountries`
	)

	const { data: dataCityList } = useTourQuery(
		['city_list', countryId],
		`/tourCities/${countryId}`,
		{
			enabled: !!countryId
		}
	)

	const { data: dataSuitableForList } = useTourQuery(
		['suitable_for_list'],
		`/tourAudiences`
	)

	const { data: dataTravelModeList } = useTourQuery(
		['travel_mode_list'],
		`/tourPackages/travelModes`
	)

	const { data: dataPackageModeList } = useTourQuery(
		['package_mode_list'],
		`/tourPackages/packageModes`
	)
	console.log(
		'🚀 ~ file: StepOne.jsx:68 ~ dataPackageModeList:',
		dataPackageModeList
	)

	const { data: dataSalesChannelList } = useTourQuery(
		'sales_channel_list',
		`/tourPackages/salesChannels`
	)

	const { data: dataLocationList, refetch: refetchLocation } = useTourQuery(
		'location_list',
		`/locations/locationDropdown`
	)

	const onSubmit = (data) => {
		console.log('🚀 ~ file: StepOne.jsx:81 ~ onSubmit ~ data:', data)
		setFormData((prev) => ({ ...prev, stepOne: data }))

		nextStep()
	}

	const handleIsHajjUmrahToggle = (e, handler) => {
		setValue('packageCategory', undefined)
		setValue('packageTag', undefined)
		setValue('packageMode', undefined)

		handler(e)
	}

	useEffect(() => {
		if (!formData?.cityId) return
		setValue('cityId', formData.cityId)
	}, [dataCityList])

	// useEffect(() => {
	// 	refetchLocation()
	// }, [])

	return (
		<div>
			<form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
				<div className="card">
					<div className="card-body">
						<div className="d-flex justify-content-between align-items-center">
							<h3>Package Details</h3>

							<div className="form-group d-flex align-items-center gap-2 mb-3">
								<FormLabel title="Is Hajj/Umrah" required />
								<div className="form-check form-switch mb-1">
									<Controller
										name="isHajjUmrahPackage"
										control={control}
										render={({ field }) => (
											<>
												<input
													{...field}
													onChange={(e) =>
														handleIsHajjUmrahToggle(e, field.onChange)
													}
													style={{ marginLeft: '-20px' }}
													className="form-check-input"
													type="checkbox"
													role="switch"
													id="isHajjUmrahPackage"
												/>
												{errors && (
													<p className="text-danger m-0">
														{errors.isHajjUmrahPackage?.message}
													</p>
												)}
											</>
										)}
									/>
								</div>
							</div>
						</div>

						<hr />
						<div className="row">
							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<CustomTextInput
										label="Tour Code"
										defaultValue={formData.packageCode}
										placeholder="Enter Tour Code"
										error={errors?.packageCode?.message}
										register={register}
										name="packageCode"
										isRequired
									/>
								</div>
							</div>

							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<CustomTextInput
										label="Package Name"
										defaultValue={formData.packageName}
										placeholder="Enter Package Name"
										error={errors?.packageName?.message}
										register={register}
										name="packageName"
										isRequired
									/>
								</div>
							</div>
						</div>

						<div className="row">
							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel required title="Location/Tour for" />
									<div className="col-lg-12">
										<select
											{...register('locationId')}
											defaultValue={formData.locationId}
											className="form-select">
											<option value="">--Select--</option>
											{dataLocationList?.map((location, index) => {
												return (
													<option key={index} value={location.id}>
														{location.displayName}
													</option>
												)
											})}
										</select>
										{errors && (
											<p className="text-danger m-0">
												{errors.locationId?.message}
											</p>
										)}
									</div>
								</div>
							</div>

							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel required title="Tour Direction" />
									<div className="col-lg-12">
										<select
											name="tourDirection"
											className="form-select"
											{...register('tourDirection')}
											defaultValue={formData.tourDirection}>
											<option value="">--Select--</option>
											{dataTourDirectionList?.map((tourDirection, index) => {
												return (
													<option key={index} value={tourDirection.name}>
														{tourDirection.value}
													</option>
												)
											})}
										</select>
										{errors && (
											<p className="text-danger m-0">
												{errors.tourDirection?.message}
											</p>
										)}
									</div>
								</div>
							</div>
						</div>

						<div className="row">
							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel title="Country" />
									<div className="col-lg-12">
										<select
											{...register('countryId')}
											className="form-select"
											defaultValue={formData.countryId}>
											<option value="">--Select--</option>
											{dataCountryList?.map((country, index) => {
												return (
													<option key={index} value={country.id}>
														{country.name}
													</option>
												)
											})}
										</select>
										{errors && (
											<p className="text-danger m-0">
												{errors.countryId?.message}
											</p>
										)}
									</div>
								</div>
							</div>

							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel title="City" />
									<div className="col-lg-12">
										<select
											{...register('cityId')}
											defaultValue={formData.cityId}
											className="form-select">
											<option value="">--Select--</option>
											{dataCityList?.map((city, index) => (
												<option key={index} value={city.id}>
													{city.cityName}
												</option>
											))}
										</select>
										{errors && (
											<p className="text-danger m-0">
												{errors.cityId?.message}
											</p>
										)}
									</div>
								</div>
							</div>
						</div>

						<div className="row">
							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel title="Package Category" required />
									<div className="col-lg-12">
										<Controller
											control={control}
											name={'packageCategory'}
											render={({ field, formState: { errors } }) => (
												<>
													<Select
														{...field}
														value={field.value ? field.value : []}
														isMulti
														options={categories?.filter(
															(i) => i.hajjUmrah == isHajjUmrahPackage
														)}
														className="basic-multi-select"
													/>
													{errors && (
														<p className="text-danger m-0">
															{errors.packageCategory?.message}
														</p>
													)}
												</>
											)}
										/>
									</div>
								</div>
							</div>

							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel title="Package Tag" required />
									<div className="col-lg-12">
										<Controller
											control={control}
											name={'packageTag'}
											render={({
												field: { onChange, value },
												formState: { errors }
											}) => (
												<>
													<Select
														isMulti
														onChange={onChange}
														value={value ? value : []}
														options={tags?.filter(
															(i) => i.hajjUmrah == isHajjUmrahPackage
														)}
														defaultValue={formData.packageTag}
														className="basic-multi-select"
													/>
													{errors && (
														<p className="text-danger m-0">
															{errors.packageTag?.message}
														</p>
													)}
												</>
											)}
										/>
									</div>
								</div>
							</div>
						</div>

						<div className="row">
							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel title="Suitable For" required />
									<div className="col-lg-12">
										<select
											name="suitableFor"
											className="form-select"
											defaultValue={formData.suitableFor}
											{...register('suitableFor')}>
											<option value="">--Select--</option>
											{dataSuitableForList?.map((item, index) => {
												return (
													<option key={index} value={item.id}>
														{item.name}
													</option>
												)
											})}
										</select>
										{errors && (
											<p className="text-danger m-0">
												{errors.suitableFor?.message}
											</p>
										)}
									</div>
								</div>
							</div>

							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel title="Travel Mode" required />
									<div className="col-lg-12">
										<select
											name="travelMode"
											className="form-select"
											defaultValue={formData.travelMode}
											{...register('travelMode')}>
											<option value="">--Select--</option>
											{dataTravelModeList?.map((travelMode, index) => {
												return (
													<option key={index} value={travelMode.name}>
														{travelMode.value}
													</option>
												)
											})}
										</select>
										{errors && (
											<p className="text-danger m-0">
												{errors.travelMode?.message}
											</p>
										)}
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className="card">
					<div className="card-body">
						<h3>Validity Period</h3>
						<hr />

						<div className="row">
							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel title="Package Mode" required />
									<div className="col-lg-12">
										<select
											name="packageMode"
											className="form-select"
											defaultValue={formData.packageMode}
											{...register('packageMode')}>
											<option value="">--Select--</option>
											{dataPackageModeList?.map((packageMode, index) => {
												return (
													<option
														key={index}
														value={packageMode.name}
														disabled={
															isHajjUmrahPackage
																? !packageMode.hajjUmrah
																: false
														}>
														{packageMode.displayName}
													</option>
												)
											})}
										</select>
										{errors && (
											<p className="text-danger m-0">
												{errors.packageMode?.message}
											</p>
										)}
									</div>
								</div>
							</div>

							{packageMode === 'NIGHT_STAY' ? (
								<>
									<div className="col-lg-3">
										<div className="form-group mb-3 row">
											<FormLabel title="No. of Nights" required />
											<div className="col-lg-12">
												<input
													type="number"
													min={0}
													className="form-control"
													defaultValue={formData.noOfNights}
													{...register('noOfNights', {
														onChange: (e) => {
															if (parseInt(e?.target?.value) < 0) {
																setValue('noOfNights', 0)
															}
															setValue(
																'noOfDays',
																parseInt(e?.target?.value) + 1
															)
														}
													})}
												/>
												{errors && (
													<p className="text-danger m-0">
														{errors.noOfNights?.message}
													</p>
												)}
											</div>
										</div>
									</div>

									<div className="col-lg-3">
										<div className="form-group mb-3 row">
											<FormLabel title="No. of Days" required />
											<div className="col-lg-12">
												<input
													type="number"
													min={0}
													className="form-control"
													defaultValue={formData.noOfDays}
													{...register('noOfDays', {
														onChange: (e) => {
															if (parseInt(e?.target?.value) < 0) {
																setValue('noOfDays', 0)
															}
														}
													})}
													readOnly
												/>
												{errors && (
													<p className="text-danger m-0">
														{errors.noOfDays?.message}
													</p>
												)}
											</div>
										</div>
									</div>
								</>
							) : (
								<div className="col-lg-6">
									<div className="form-group mb-3 row">
										<FormLabel title="Duration" required />
										<div className="col-lg-12">
											<div className="d-flex gap-2 align-items-center">
												<input
													type="number"
													min={0}
													className="form-control"
													placeholder="0"
													defaultValue={formData?.activityDuration}
													{...register('activityDuration')}
												/>
												<p className="fs-5 font-weight-bold m-0">
													{watch('activityDuration') > 1 ? 'hours' : 'hour'}
												</p>
											</div>
											{errors && (
												<p className="text-danger m-0">
													{errors.activityDuration?.message}
												</p>
											)}
										</div>
									</div>
								</div>
							)}
						</div>

						<div className="row">
							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel title="Start" />
									<div className="d-flex justify-content-between">
										<div className="col-lg-5">
											<input
												type="date"
												className="form-control"
												defaultValue={formData.packageStartDate}
												{...register('packageStartDate')}
											/>
											{errors && (
												<p className="text-danger m-0">
													{errors.packageStartDate?.message}
												</p>
											)}
										</div>

										<div className="col-lg-5">
											<input
												type="date"
												className="form-control"
												defaultValue={formData.packageEndDate}
												{...register('packageEndDate')}
											/>
											{errors && (
												<p className="text-danger m-0">
													{errors.packageEndDate?.message}
												</p>
											)}
										</div>
									</div>
								</div>
							</div>

							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel title="Tour Operation Days" required />
									<div className="col-lg-12">
										<Controller
											name="selectionOfDays"
											control={control}
											defaultValue={formData?.selectionOfDays}
											render={({ field }) => (
												<Select
													{...field}
													isMulti
													options={days}
													className="basic-multi-select"
												/>
											)}></Controller>
										{errors && (
											<p className="text-danger m-0">
												{errors.selectionOfDays?.message}
											</p>
										)}
									</div>
								</div>
							</div>
						</div>

						<div className="row">
							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel title="Sales Channel" required />
									<div className="col-lg-12">
										<select
											name="salesChannel"
											className="form-select"
											{...register('salesChannel')}>
											<option value="">--Select--</option>
											{dataSalesChannelList?.map((salesChannel, index) => {
												return (
													<option key={index} value={salesChannel.intValue}>
														{salesChannel.value}
													</option>
												)
											})}
										</select>
										{errors && (
											<p className="text-danger m-0">
												{errors.salesChannel?.message}
											</p>
										)}
									</div>
								</div>
							</div>

							<div className="col-lg-3">
								<div className="form-group mb-3 row">
									<FormLabel title="Package Booking Method" required />
									<div className="d-flex gap-2">
										<div className="form-check form-check-inline cursor-pointer">
											<input
												className="form-check-input"
												type="radio"
												{...register('packageBookingMethod')}
												id="inlineRadio1"
												value={1}
												defaultChecked={formData?.packageBookingMethod == 1}
											/>
											<label
												className="form-check-label"
												htmlFor="inlineRadio1">
												Send Inquiry
											</label>
										</div>
										<div className="form-check form-check-inline cursor-pointer">
											<input
												className="form-check-input"
												type="radio"
												{...register('packageBookingMethod')}
												id="inlineRadio2"
												value={2}
												defaultChecked={formData?.packageBookingMethod == 2}
											/>
											<label
												className="form-check-label"
												htmlFor="inlineRadio2">
												Booking
											</label>
											{errors && (
												<p className="text-danger m-0">
													{errors.packageBookingMethod?.message}
												</p>
											)}
										</div>
									</div>
								</div>
							</div>

							<div className="col-lg-1">
								<div className="form-group mb-3 row">
									<FormLabel title="Status" required />
									<div className="col-lg-12 form-check form-switch">
										<input
											{...register('status')}
											style={{ marginLeft: '-20px' }}
											className="form-check-input"
											type="checkbox"
											role="switch"
											id="status"
											defaultChecked={formData.status}
										/>
										{errors && (
											<p className="text-danger m-0">
												{errors.status?.message}
											</p>
										)}
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className="card">
					<div className="card-body position-relative">
						{loadingContent?.stepOne?.brochure ||
						loadingContent?.stepOne?.images ? (
							<div
								className="position-absolute top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center fs-3 text-white fw-bold rounded"
								style={{
									backgroundColor: 'rgba(0,0,0,0.3)',
									zIndex: 1
								}}>
								Loading...
							</div>
						) : null}
						<div>
							<PackageImageTable
								control={control}
								setValue={setValue}
								watch={watch}
								packageContent={{}}
								name="image"
								errors={errors}
							/>
						</div>

						<div className="row">
							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel title="Brochure Upload" required />
									<div
										className="col-lg-12"
										style={{
											width: '550px',
											maxHeight: 200
										}}>
										<BrochureUpload control={control} />
									</div>
								</div>
							</div>

							<div className="col-lg-6">
								<div className="form-group mb-3 row">
									<FormLabel title="Video Link" />
									<div className="col-lg-12">
										<input
											type="text"
											className="form-control"
											placeholder="Enter Video Link"
											defaultValue={formData.videoLink}
											{...register('videoLink')}
										/>
										{errors && (
											<p className="text-danger m-0">
												{errors.videoLink?.message}
											</p>
										)}
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className="d-flex justify-content-end align-items-center gap-2">
					<button
						type="submit"
						className="btn btn-secondary float-end px-5"
						disabled={
							loadingContent?.stepOne?.brochure ||
							loadingContent?.stepOne?.images
						}>
						{loadingContent?.stepOne?.brochure ||
						loadingContent?.stepOne?.images
							? 'Loading'
							: 'Continue'}
					</button>
				</div>
			</form>
		</div>
	)
}

export default StepOne
