import React, { Fragment, useEffect, useRef, useState } from 'react'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import StepTwo from '../../components/package/StepTwo'
import Final from '../../components/package/Final'
import StepOne from '../../components/package/StepOne'
import StepThree from '../../components/package/StepThree'
import StepFour from '../../components/package/StepFour'
import { OverlayTrigger, Tooltip } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import { useTourQuery } from '../../tour-api/tourQueryClient'

const COLOR_CODE = '#362465'
const DEFAULT_FORM_DATA = {
	stepOne: {
		status: true,
		packageBookingMethod: 1,
		image: [{}]
	},
	stepTwo: {},
	stepThree: {
		isItineraryShown: false,
		itineraries: [
			{
				itineraryContents: [{}]
			}
		]
	},
	stepFour: {}
}

const CreateOrEditPackage = ({ handleMode, mode, packageId }) => {
	const navigate = useNavigate()
	const inputFormRef = useRef(null)
	const [step, setStep] = useState(1)
	const [stepData, setStepdata] = useState([
		{ id: 1, name: 'Step One', Description: 'Basic Info' },
		{ id: 2, name: 'Step Two', Description: 'Additional Info' },
		{ id: 3, name: 'Step Three', Description: 'Itinerary' },
		{ id: 4, name: 'Step Four', Description: 'Payment & Travelers Info' }
	])
	const [formData, setFormData] = useState(DEFAULT_FORM_DATA)
	console.log(
		'🚀 ~ file: CreateOrEditPackage.jsx:42 ~ CreateOrEditPackage ~ formData:',
		formData
	)

	const { data: dataPackageCategoryList } = useTourQuery(
		['package_category_list'],
		`/packageCategories`,
		{
			select: (res) =>
				res?.map((entry) => ({
					id: entry?.id,
					value: entry?.id,
					label: entry?.categoryName
				}))
		}
	)

	const { data: dataPackageTagList } = useTourQuery(
		['package_tag_list'],
		`/packageTags?PageNumber=1&PageSize=500`,
		{
			select: (res) =>
				res?.content?.map((entry) => ({
					id: entry?.id,
					value: entry?.id,
					label: entry?.tagName
				}))
		}
	)

	const { data: dataTourDayList } = useTourQuery(
		['tour_days_list'],
		`/tourPackages/tourDays`,
		{
			select: (res) =>
				res?.map((item) => ({
					value: item?.value,
					label: item?.name
				}))
		}
	)

	const { data: packageDetails = {}, refetch } = useTourQuery(
		['package_details', packageId],
		`/tourPackages/${packageId}`,
		{
			enabled: !!packageId
		}
	)

	const handleFormDataSet = async () => {
		const _data = packageDetails

		setFormData((prevState) => ({
			...prevState,
			stepOne: {
				...prevState.stepOne,
				packageCode: _data?.packageCode,
				packageName: _data?.packageName,
				locationId: _data?.location?.id,
				tourDirection: _data?.tourDirection,
				countryId: _data?.country?.id,
				cityId: _data?.city?.id,
				suitableFor: _data?.tourAudience?.id,
				travelMode: _data?.travelMode,
				packageMode: _data?.packageMode,
				noOfNights: _data?.noOfNights,
				noOfDays: _data?.noOfDays,
				activityDuration: _data?.activityDuration,
				packageStartDate: _data?.packageStartDate,
				packageEndDate: _data?.packageEndDate,
				tourDay: _data?.tourDay,
				salesChannel: _data?.salesChannel,
				packageBookingMethod: _data?.packageBookingMethod,
				isHajjUmrahPackage: _data?.isHajjUmrahPackage,
				status: _data?.isActive,
				videoLink: _data?.videoLink
			},
			stepTwo: {
				...prevState.stepTwo,
				packageOverview: _data?.packageOverview,
				inclusion: _data?.inclusion,
				exclusion: _data?.exclusion,
				travelTips: _data?.travelTips,
				additionalNote: _data?.additionalNote,
				disclaimer: _data?.disclaimer,
				adultMax: _data?.adultMax,
				adultMin: _data?.adultMin,
				childMax: _data?.childMax,
				childMin: _data?.childMin,
				infantMax: _data?.infantMax,
				infantMin: _data?.infantMin,
				noOfPeopleForDisplay: _data?.noOfPeopleForDisplay
			},
			stepThree: {
				...prevState.stepThree,
				isItineraryShown: Boolean(_data?.tourPackageItinerary?.length),
				itineraries: _data?.tourPackageItinerary?.map((item) => ({
					...item,
					itineraryElementId: item?.itineraryElement?.id
				}))
			},
			stepFour: {
				...prevState.stepFour,
				refundPolicyId: _data?.refundPolicy?.id,
				childPolicyId: _data?.childPolicyIds?.[0],
				otherPolicy: _data?.otherPolicy,
				cancellationText: _data?.cancellationText,
				netPrice: _data?.netPrice,
				currentMarkUp: _data?.currentMarkUp,
				discount: _data?.generalDiscountPercentage
			}
		}))
	}

	const updateCategoriesData = () => {
		setFormData((prevState) => ({
			...prevState,
			stepOne: {
				...prevState.stepOne,
				packageCategory: dataPackageCategoryList?.filter((category) =>
					packageDetails?.packageCategoryIds?.includes(category?.id)
				)
			}
		}))
	}
	const updateTagsData = () => {
		setFormData((prevState) => ({
			...prevState,
			stepOne: {
				...prevState.stepOne,
				packageTag: dataPackageTagList?.filter((tag) =>
					packageDetails?.packageTagIds?.includes(tag?.id)
				)
			}
		}))
	}
	const updateTourDaysData = () => {
		setFormData((prevState) => ({
			...prevState,
			stepOne: {
				...prevState.stepOne,
				selectionOfDays: dataTourDayList?.filter((day) =>
					packageDetails?.tourDay?.includes(day?.label)
				)
			}
		}))
	}
	const updatePackageContents = async (contents = []) => {
		let images = []
		for (let i = 0; i < contents?.length; i++) {
			try {
				const content = contents[i]
				const _item = {
					isActive: content?.isActive,
					position: content?.position,
					file: await createFile({
						path: content?.path,
						type: content?.mimeType
					})
				}
				images.push(_item)
			} catch (error) {
				console.error('content update error: ', error)
			}
		}
		setFormData((prevState) => ({
			...prevState,
			stepOne: {
				...prevState.stepOne,
				image: images
			}
		}))
	}

	const updateBrochure = async (brochurePath) => {
		const file = await createFile({
			path: brochurePath,
			type: 'application/pdf'
		})
		setFormData((prevState) => ({
			...prevState,
			stepOne: {
				...prevState.stepOne,
				brochurePath: file
			}
		}))
	}

	/**
	 * 
	 * stepThree: {
		isItineraryShown: false,
		itineraries: [
			{
				itineraryContents: [{}]
			}
		]
	}

	 */

	const updateItineraryContent = async (data) => {
		const isItineraryShown = Boolean(data?.length)
		if (!isItineraryShown) return
		// const itineraries = data?.map(async (item) => ({
		// 	...item,
		// 	itineraryElementId: item?.itineraryElement?.id,
		// 	itineraryContents: item?.itineraryContents?.map(async (img) => ({
		// 		file: await createFile({ path: img?.path, type: img?.mimeType }),
		// 		position: img?.position,
		// 		isActive: img?.isActive
		// 	}))
		// }))
		// await Promise.all(itineraries)

		let itineraryItems = []

		for (let i = 0; i < data?.length; i++) {
			const {
				itineraryDay = 0,
				itineraryTitle = '',
				description = '',
				startTime = '',
				endTime = '',
				sortOrder = 0,
				itineraryContents = []
			} = data[i]

			let images = []
			for (let j = 0; j < itineraryContents?.length; j++) {
				const {
					mimeType = '',
					path = '',
					position = 0,
					isActive = false
				} = itineraryContents[j]

				const file = await createFile({ path, type: mimeType })

				const imageContent = {
					file,
					position,
					isActive
				}
				images.push(imageContent)
			}

			const singleItem = {
				itineraryDay,
				itineraryTitle,
				description,
				startTime,
				endTime,
				sortOrder,
				itineraryElementId: data[i]?.itineraryElement?.id,
				itineraryContents: images
			}

			itineraryItems.push(singleItem)
		}

		console.log(
			'🚀 ~ file: CreateOrEditPackage.jsx:257 ~ itineraries ~ itineraries:',
			itineraryItems
		)
		setFormData((prevState) => ({
			...prevState,
			stepThree: {
				isItineraryShown,
				itineraries: itineraryItems
			}
		}))
	}

	const createFile = async ({ path, type }) => {
		const response = await fetch(path)
		const blob = await response.blob()
		const urlObj = new URL(path)
		const fileName = urlObj.pathname.split('/').pop()
		const existingFile = new File([blob], fileName, {
			type
		})
		return existingFile
	}

	const handleFormSubmission = () => {
		setFormData(DEFAULT_FORM_DATA)
		setStep(1)
		handleMode('update')
		if (packageId) {
			refetch()
		}
	}

	const nextStep = () => {
		setStep((current) => current + 1)
	}

	const prevStep = () => {
		setStep((current) => current - 1)
	}

	const getFormStateValue = ({ step, key }) => {
		return formData?.[step]?.[key]
	}

	const pointToList = () => handleMode('list')

	const stepForms = [
		<StepOne
			key={0}
			nextStep={nextStep}
			formData={formData.stepOne}
			setFormData={setFormData}
			categories={dataPackageCategoryList}
			tags={dataPackageTagList}
			days={dataTourDayList}
			changeMode={pointToList}
		/>,
		<StepTwo
			key={1}
			nextStep={nextStep}
			prevStep={prevStep}
			formData={formData.stepTwo}
			setFormData={setFormData}
			getFormStateValue={getFormStateValue}
			changeMode={pointToList}
		/>,
		<StepThree
			key={2}
			nextStep={nextStep}
			prevStep={prevStep}
			formData={formData.stepThree}
			setFormData={setFormData}
			getFormStateValue={getFormStateValue}
			changeMode={pointToList}
		/>,
		<StepFour
			key={3}
			nextStep={nextStep}
			prevStep={prevStep}
			formData={formData}
			setFormData={setFormData}
			getFormStateValue={getFormStateValue}
			handleFormSubmission={handleFormSubmission}
			changeMode={pointToList}
			mode={mode}
			packageId={packageId}
		/>,
		<Final key={4} formData={formData} prevStep={prevStep} />
	]

	const StepFormComponent = () => {
		return stepForms[step - 1]
	}

	useEffect(() => {
		if (!Object.hasOwn(packageDetails, 'id') || mode == 'create') return
		handleFormDataSet()
		updatePackageContents(packageDetails?.tourPackageContents)
		updateBrochure(packageDetails?.brochurePath)
		updateItineraryContent(packageDetails?.tourPackageItinerary)
	}, [packageDetails?.id])

	useEffect(() => {
		if (!Object.hasOwn(packageDetails, 'id') || mode == 'create') return
		if (Array.isArray(dataPackageCategoryList)) {
			updateCategoriesData()
		}
		if (Array.isArray(dataPackageTagList)) {
			updateTagsData()
		}
		if (Array.isArray(dataTourDayList)) {
			updateTourDaysData()
		}
	}, [
		packageDetails,
		dataPackageCategoryList,
		dataPackageTagList,
		dataTourDayList
	])

	return (
		<Fragment>
			<div ref={inputFormRef} />
			<PageTitle activeMenu="Package" motherMenu="Tour" pageContent="Package" />

			<div className="d-flex justify-content-end mb-4">
				<button
					className="btn btn-secondary"
					onClick={() => handleMode('list')}>
					Back to List
				</button>
			</div>

			<div className="d-flex justify-content-between mb-3 gap-3">
				<div>
					<h2>Package Creation</h2>
				</div>
				<StepCountComponent
					stepData={stepData}
					step={step}
					setStep={setStep}
					COLOR_CODE={COLOR_CODE}
				/>
			</div>
			<div className="jodit-react-container">
				<StepFormComponent />
			</div>
		</Fragment>
	)
}

export default CreateOrEditPackage

const StepCountComponent = ({ stepData, step, setStep, COLOR_CODE }) => {
	return (
		<div className="d-flex mt-2 gap-3">
			{' '}
			{stepData.map((item, index) =>
				item.id === step ? (
					<div key={index}>
						<span
							key={index}
							style={{
								width: '20px',
								aspectRatio: 1,
								backgroundColor: COLOR_CODE,
								color: 'white',
								borderRadius: '50%',
								padding: '8px 14px'
							}}>
							{item.id}
						</span>

						<OverlayTrigger
							placement="top"
							overlay={
								<Tooltip placement="top" className="in" id="tooltip-top">
									{' '}
									{item.Description}
								</Tooltip>
							}>
							<span style={{ marginLeft: '10px', fontWeight: 'bold' }}>
								{item.name} &gt;
							</span>
						</OverlayTrigger>
					</div>
				) : (
					<div key={index}>
						<span
							style={{
								width: '20px',
								aspectRatio: 1,
								backgroundColor: 'gray',
								color: 'white',
								borderRadius: '50%',
								padding: '8px 14px',
								cursor: 'pointer'
							}}
							onClick={(e) => setStep(item.id)}>
							{item.id}
						</span>

						<OverlayTrigger
							placement="top"
							overlay={
								<Tooltip placement="top" className="in" id="tooltip-top">
									{' '}
									{item.Description}
								</Tooltip>
							}>
							<span style={{ marginLeft: '10px' }}>{item.name}</span>
						</OverlayTrigger>
					</div>
				)
			)}
		</div>
	)
}
