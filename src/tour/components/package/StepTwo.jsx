import { yupResolver } from '@hookform/resolvers/yup'
import JoditEditor from 'jodit-react'
import React, { useRef, useState } from 'react'
import { Form, Card, Button } from 'react-bootstrap'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import * as yup from 'yup'
import MyJoditEditor from '../hook-form-components/MyJoditEditor'
import FormLabel from '../common/FormLabel'

const StepTwo = ({ nextStep, prevStep, formData, setFormData, changeMode }) => {
	const ref1 = useRef(null)
	const ref2 = useRef(null)
	const ref3 = useRef(null)
	const ref4 = useRef(null)
	const ref5 = useRef(null)

	//organization create schema
	const packageStepTwoSchema = yup
		.object({
			adultMin: yup
				.number()
				.typeError('must be number field!')
				.required('Adult minimum age required'),
			adultMax: yup
				.number()
				.typeError('must be number field!')
				.required('Adult maximum age required')
				.min(yup.ref('adultMin'), 'Max value getter then min value'),
			childMin: yup
				.number()
				.typeError('must be number field!')
				.required('Child minimum age required'),
			childMax: yup
				.number()
				.typeError('must be number field!')
				.required('Child maximum age required')
				.min(yup.ref('childMin'), 'Max value getter then min value'),
			infantMin: yup
				.number()
				.typeError('must be number field!')
				.required('Infant minimum age required'),
			infantMax: yup
				.number()
				.typeError('must be number field!')
				.required('Infant maximum age required')
				.min(yup.ref('infantMax'), 'Max value getter then min value'),
			suitableCustomerNumber: yup
				.string()
				.optional()
				.typeError('Must be a string'),

			packageOverview: yup.string().trim(),
			inclusion: yup.string().trim(),
			exclusion: yup.string().trim(),
			additionalNote: yup.string(),
			disclaimer: yup
				.string()
				.nullable()
				.max(100, 'Disclaimer should be under 100 character')
		})
		.required()

	const {
		register,
		handleSubmit,
		getFieldState,
		setValue,
		setFocus,
		reset,
		clearErrors,
		watch,
		setError,
		getValues,
		formState: { errors },
		control
	} = useForm({
		mode: 'all',
		resolver: yupResolver(packageStepTwoSchema),
		defaultValues: formData
	})

	const [packageOverviewEditorData, setPackageOverviewEditorData] = useState('')
	const handleEditorPackageOverview = (data) => {
		setPackageOverviewEditorData(data)
	}

	const [inclusionEditorData, setInclusionEditorData] = useState('')
	const handleEditorInclusion = (data) => {
		setInclusionEditorData(data)
	}

	const [exclusionEditorData, setExclusionEditorData] = useState('')
	const handleEditorExclusion = (data) => {
		setExclusionEditorData(data)
	}

	const [travelTipsEditorData, setTravelTipsEditorData] = useState('')
	const handleEditorTravelTips = (data) => {
		setTravelTipsEditorData(data)
	}

	const [additionalNoteEditorData, setAdditionalNoteEditorData] = useState('')
	const handleEditorAdditionalNote = (data) => {
		setAdditionalNoteEditorData(data)
	}

	const [disclaimerEditorData, setDisclaimerEditorData] = useState('')
	const handleEditorDisclaimer = (data) => {
		setDisclaimerEditorData(data)
	}

	const onSubmit = (data) => {
		setFormData((prev) => ({ ...prev, stepTwo: data }))

		nextStep()
	}

	return (
		<>
			<form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
				<div className="card">
					<div className="card-body">
						<h3>Package Details</h3>
						<hr />
						<div className="row">
							<div className="col-lg-12">
								<div className="form-group mb-3">
									<FormLabel title="Overview" />
									<div className="mb-5">
										<MyJoditEditor
											value={formData?.packageOverview ?? ''}
											control={control}
											name="packageOverview"
										/>
										{errors && (
											<p className="text-danger m-0">
												{errors.packageOverview?.message}
											</p>
										)}
									</div>
								</div>
							</div>
						</div>

						<div className="row">
							<div className="col-lg-12">
								<div className="form-group mb-3">
									<FormLabel title="Inclusion" />
									<div className="">
										<MyJoditEditor
											value={formData?.inclusion ?? ''}
											control={control}
											name="inclusion"
										/>
										{errors && (
											<p className="text-danger m-0">
												{errors.inclusion?.message}
											</p>
										)}
									</div>
								</div>
							</div>
						</div>

						<div className="row">
							<div className="col-lg-12">
								<div className="form-group mb-3">
									<FormLabel title="Exclusion" />
									<div className="">
										<MyJoditEditor
											value={formData?.exclusion ?? ''}
											control={control}
											name="exclusion"
										/>
										{errors && (
											<p className="text-danger m-0">
												{errors.exclusion?.message}
											</p>
										)}
									</div>
								</div>
							</div>
						</div>

						<div className="row">
							<div className="col-lg-12">
								<div className="form-group mb-3">
									<FormLabel title="Travel Tips" />
									<div className="">
										<MyJoditEditor
											value={formData?.travelTips ?? ''}
											control={control}
											name="travelTips"
										/>
										{errors && (
											<p className="text-danger m-0">
												{errors.travelTips?.message}
											</p>
										)}
									</div>
								</div>
							</div>
						</div>

						<div className="row">
							<div className="col-lg-12">
								<div className="form-group mb-3">
									<FormLabel title="Additional Note" />
									<div className="">
										<MyJoditEditor
											value={formData?.inclusion ?? ''}
											control={control}
											name="additionalNote"
										/>
										{errors && (
											<p className="text-danger m-0">
												{errors.additionalNote?.message}
											</p>
										)}
									</div>
								</div>
							</div>
						</div>

						<div className="row">
							<div className="col-lg-12">
								<div className="form-group mb-3">
									<FormLabel title="Disclaimer" />
									<div className="">
										<input
											type="text"
											className="form-control"
											defaultValue={formData.disclaimer}
											{...register('disclaimer')}
											placeholder="Disclaimer"
										/>
										{errors && (
											<p className="text-danger m-0">
												{errors.disclaimer?.message}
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
						<h3>More Information</h3>
						<hr />
						<div className="row">
							<div className="col-lg-4">
								<div className="form-group mb-3">
									<FormLabel title="Number of Customer (Adult)" required />
									<div className="row">
										<div className="col-lg-6">
											<input
												type="number"
												min={0}
												className="form-control"
												defaultValue={formData.adultMin}
												{...register('adultMin')}
												placeholder="Min"
											/>
											{errors && (
												<p className="text-danger m-0">
													{errors.adultMin?.message}
												</p>
											)}
										</div>

										<div className="col-lg-6">
											<input
												type="number"
												min={0}
												className="form-control"
												defaultValue={formData.adultMax}
												{...register('adultMax')}
												placeholder="Max"
											/>
											{errors && (
												<p className="text-danger m-0">
													{errors.adultMax?.message}
												</p>
											)}
										</div>
									</div>
								</div>
							</div>

							<div className="col-lg-4">
								<div className="form-group mb-3">
									<FormLabel title="Number of Customer (Child)" required />
									<div className="row">
										<div className="col-lg-6">
											<input
												type="number"
												min={0}
												className="form-control"
												defaultValue={formData.childMin}
												{...register('childMin')}
												placeholder="Min"
											/>
											{errors && (
												<p className="text-danger m-0">
													{errors.childMin?.message}
												</p>
											)}
										</div>

										<div className="col-lg-6">
											<input
												type="number"
												min={0}
												className="form-control"
												defaultValue={formData.childMax}
												{...register('childMax')}
												placeholder="Max"
											/>
											{errors && (
												<p className="text-danger m-0">
													{errors.childMax?.message}
												</p>
											)}
										</div>
									</div>
								</div>
							</div>

							<div className="col-lg-4">
								<div className="form-group mb-3">
									<FormLabel title="Number of Customer (Infant)" required />
									<div className="row">
										<div className="col-lg-6">
											<input
												type="number"
												min={0}
												className="form-control"
												defaultValue={formData.infantMin}
												{...register('infantMin')}
												placeholder="Min"
											/>
											{errors && (
												<p className="text-danger m-0">
													{errors.infantMin?.message}
												</p>
											)}
										</div>

										<div className="col-lg-6">
											<input
												type="number"
												min={0}
												className="form-control"
												defaultValue={formData.infantMax}
												{...register('infantMax')}
												placeholder="Max"
											/>
											{errors && (
												<p className="text-danger m-0">
													{errors.infantMax?.message}
												</p>
											)}
										</div>
									</div>
								</div>
							</div>
						</div>

						<div className="row">
							<div className="col-lg-6">
								<div className="form-group mb-3">
									<FormLabel title="Suitable Customer Number" />
									<div className="row">
										<div className="col-lg-6">
											<input
												type="text"
												className="form-control"
												defaultValue={formData.noOfPeopleForDisplay}
												{...register('noOfPeopleForDisplay')}
												placeholder="Suitable Customer Number"
											/>
											{errors && (
												<p className="text-danger m-0">
													{errors.noOfPeopleForDisplay?.message}
												</p>
											)}
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className="d-flex gap-3 float-end">
					<Button
						variant="outline-secondary"
						onClick={prevStep}
						className="px-5">
						Previous
					</Button>

					<Button variant="secondary" type="submit" className="px-5">
						Continue
					</Button>
				</div>
			</form>
		</>
	)
}

export default StepTwo
