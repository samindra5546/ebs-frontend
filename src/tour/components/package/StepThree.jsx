import React, { useMemo } from 'react'
import { useState } from 'react'
import { Button } from 'react-bootstrap'
import { useFieldArray, useForm } from 'react-hook-form'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import ItineraryItem from './ItineraryItem'
import { useTourQuery } from '../../tour-api/tourQueryClient'

const StepThree = ({
	nextStep,
	prevStep,
	formData,
	setFormData,
	getFormStateValue,
	changeMode,
	loadingContent
}) => {
	const [isItineraryShown, setIsItineraryShown] = useState(
		formData?.isItineraryShown
	)

	const { data: itineraryElements } = useTourQuery(
		['itineraryElement'],
		'/tourPackages/itineraryElement',
		{
			onSuccess: (data) => console.log('itinerary elements: ', data)
		}
	)

	const totalDays = useMemo(
		() => getFormStateValue({ step: 'stepOne', key: 'noOfDays' }),
		[]
	)

	const checkboxHandler = () => {
		setIsItineraryShown(!isItineraryShown)
	}

	const itinerarySchema = yup.object().shape({
		itineraries: yup.array().of(
			yup.object().shape({
				itineraryDay: yup.number().required('Select Day required'),
				itineraryTitle: yup.string().required('Itinerary Title required'),
				itineraryElementId: yup
					.number()
					.typeError('Element required')
					.required('Element required'),
				startTime: yup.string().required('Start Time required'),
				endTime: yup.string().required('End Time required'),
				description: yup.string().optional(),
				itineraryContents: yup.array().of(
					yup.object().shape({
						file: yup.mixed().required('Image required'),
						position: yup.number().required('Image Position required'),
						isActive: yup.boolean().optional()
					})
				)
			})
		)
	})

	const {
		register,
		handleSubmit,
		setValue,
		setFocus,
		reset,
		clearErrors,
		watch,
		formState: { errors },
		control,
		getValues
	} = useForm({
		mode: 'all',
		resolver: isItineraryShown ? yupResolver(itinerarySchema) : undefined,
		defaultValues: formData
	})

	const { fields, append, remove } = useFieldArray({
		control,
		name: 'itineraries'
	})

	const onSubmit = (data) => {
		setFormData((prev) => ({
			...prev,
			stepThree: { ...data, isItineraryShown }
		}))

		nextStep()
	}

	return (
		<>
			<form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
				<div className="card">
					<div className="card-body">
						<div className="d-flex justify-content-between">
							<div>
								<h3>Itinerary</h3>
							</div>
							<div>
								<div className=" form-check form-switch">
									<input
										style={{ marginLeft: '-20px' }}
										className="form-check-input"
										type="checkbox"
										role="switch"
										checked={isItineraryShown}
										onChange={checkboxHandler}
									/>
								</div>
							</div>
						</div>

						{isItineraryShown && !loadingContent?.stepThree ? (
							<div>
								<hr />
								{fields.length
									? fields.map((item, index) => {
											return (
												<ItineraryItem
													key={item.id}
													control={control}
													register={register}
													setValue={setValue}
													totalDays={totalDays}
													watch={watch}
													itineraryElements={itineraryElements}
													fieldsLength={fields?.length}
													index={index}
													remove={remove}
													errors={errors}
												/>
											)
									  })
									: null}

								<div className="d-flex justify-content-end">
									<button
										className="btn btn-primary"
										type="button"
										onClick={() => append({ itineraryContents: [{}] })}>
										Add Itinerary
									</button>
								</div>
							</div>
						) : (
							<div className="d-flex justify-content-center align-items-center">
								Loading...
							</div>
						)}
					</div>
				</div>

				<div className="d-flex gap-3 float-end">
					<Button
						variant="outline-secondary"
						onClick={prevStep}
						className="px-5">
						Previous
					</Button>

					<Button
						variant="secondary"
						type="submit"
						className="px-5"
						disabled={loadingContent?.stepThree}>
						Continue
					</Button>
				</div>
			</form>
		</>
	)
}

export default StepThree
