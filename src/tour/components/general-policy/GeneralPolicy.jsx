import React, { Fragment, useState } from 'react'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import * as yup from 'yup'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTourQuery, useTourPut } from '../../tour-api/tourQueryClient'
import { Table } from 'react-bootstrap'

const GeneralPolicy = () => {
	const [generalPolicyId, setGeneralPolicyId] = useState(null)
	const [hasPr1Error, setHasPr1Error] = useState(false)
	const [hasPr2Error, setHasPr2Error] = useState(false)
	const [hasPr3Error, setHasPr3Error] = useState(false)

	const gpSchema = yup
		.object({
			defaultMarkup: yup
				.number()
				.required('Default markup is required')
				.typeError('Must be a number')
				.min(0.01, 'Cannot be less than 0')
				.max(100, 'Cannot be more than 100'),
			priceRange1: yup
				.number()
				.typeError('Must be a number')
				.min(0, 'Cannot be less than 0')
				.max(1000000000, 'Cannot be greater than 1000000000'),
			priceRange2: yup
				.number()
				.typeError('Must be a number')
				.min(0, 'Cannot be less than 0')
				.max(1000000000, 'Cannot be greater than 1000000000'),
			priceRange3: yup
				.number()
				.typeError('Must be a number')
				.min(0, 'Cannot be less than 0')
				.max(1000000000, 'Cannot be greater than 1000000000')
		})
		.required()

	const initialValues = {
		defaultMarkup: 0,
		priceRange1: 0,
		priceRange2: 0,
		priceRange3: 0
	}

	const {
		register,
		handleSubmit,
		setValue,
		getValues,
		clearErrors,
		formState: { errors }
	} = useForm({
		mode: 'all',
		resolver: yupResolver(gpSchema),
		defaultValues: initialValues
	})

	//get all general policies
	const { refetch, data: generalPolicy } = useTourQuery(
		[`/general_policy_fetch`],
		`/generalPolicies`,
		{
			// enabled: generalPolicyId == null
		}
	)

	const setFormValues = (data) => {
		clearErrors()
		setValue('defaultMarkup', data?.defaultMarkup)
		setValue('priceRange1', data?.priceRange1)
		setValue('priceRange2', data?.priceRange2)
		setValue('priceRange3', data?.priceRange3)
	}

	if (generalPolicy && !generalPolicyId) {
		setGeneralPolicyId(generalPolicy.id)
		setFormValues(generalPolicy)
	}

	const { mutate: gpUpdateMutate } = useTourPut('/generalPolicies', {
		onSuccess: (response) => {
			setFormValues(response?.data)
			refetch()
		}
	})

	const validatePriceRanges = () => {
		const [pr1, pr2, pr3] = getValues([
			'priceRange1',
			'priceRange2',
			'priceRange3'
		])

		const pr1Error = pr1 >= pr2 || pr1 >= pr3
		const pr2Error = pr2 >= pr3 || pr2 <= pr1
		const pr3Error = pr3 <= pr1 || pr3 <= pr2

		if (pr1Error) setHasPr1Error(true)
		else setHasPr1Error(false)

		if (pr2Error) setHasPr2Error(true)
		else setHasPr2Error(false)

		if (pr3Error) setHasPr3Error(true)
		else setHasPr3Error(false)
	}

	const onSubmit = (data) => {
		if (!hasPr1Error && !hasPr2Error && !hasPr3Error) {
			gpUpdateMutate({ id: generalPolicyId, ...data })
		}
	}

	return (
		<Fragment>
			<PageTitle
				activeMenu="General Policy"
				motherMenu="Tour Configuration"
				pageContent="General Policy"
			/>

			<div className="col-lg-12">
				<div className="card">
					<div className="card-header">
						<h1
							className="card-title fw-bold fs-24"
							style={{ color: '#362465' }}>
							General Policy Setup
						</h1>
					</div>
					<div className="card-body">
						<div className="form-validation">
							<form
								className="form-valide"
								action="#"
								method="post"
								onSubmit={handleSubmit(onSubmit)}>
								<div>
									<Table className="primary-table-bordered table-bordered">
										<thead className="thead-primary">
											<tr>
												<th scope="col" className="w-5">
													SL
												</th>
												<th scope="col" className="w-25">
													Rule Name
												</th>
												<th scope="col" className="w-25">
													Value
												</th>
											</tr>
										</thead>

										<tbody>
											<tr>
												<td>1</td>
												<td>Default Markup (%)</td>
												<td>
													<div className="form-group row">
														<div className="col-lg-6">
															<input
																type="number"
																step="0.01"
																className="form-control"
																{...register('defaultMarkup')}
															/>
															{errors && (
																<p className="text-danger m-0">
																	{errors.defaultMarkup?.message}
																</p>
															)}
														</div>
													</div>
												</td>
											</tr>
											<tr>
												<td>2</td>
												<td>Price Range 1 For Package Filtering</td>
												<td>
													<div className="form-group row">
														<div className="col-lg-6">
															<input
																type="number"
																step="1"
																className="form-control"
																{...register('priceRange1', {
																	valueAsNumber: true,
																	onChange: (e) => {
																		validatePriceRanges()
																	}
																})}
															/>
															{errors && (
																<p className="text-danger m-0">
																	{errors.priceRange1?.message}
																</p>
															)}
															{hasPr1Error && (
																<div>
																	<p className="text-danger m-0">
																		Price range 1 has to be less than Price
																		Range 2
																	</p>
																	<p className="text-danger m-0">
																		Price range 1 has to be less than Price
																		Range 3
																	</p>
																</div>
															)}
														</div>
													</div>
												</td>
											</tr>
											<tr>
												<td>3</td>
												<td>Price Range 2 For Package Filtering</td>
												<td>
													<div className="form-group row">
														<div className="col-lg-6">
															<input
																type="number"
																step="1"
																className="form-control"
																{...register('priceRange2', {
																	valueAsNumber: true,
																	onChange: (e) => {
																		validatePriceRanges()
																	}
																})}
															/>
															{errors && (
																<p className="text-danger m-0">
																	{errors.priceRange2?.message}
																</p>
															)}
															{hasPr2Error && (
																<div>
																	<p className="text-danger m-0">
																		Price range 2 has to be greater than Price
																		Range 1
																	</p>
																	<p className="text-danger m-0">
																		Price range 2 has to be less than Price
																		Range 3
																	</p>
																</div>
															)}
														</div>
													</div>
												</td>
											</tr>
											<tr>
												<td>4</td>
												<td>Price Range 3 For Package Filtering</td>
												<td>
													<div className="form-group row">
														<div className="col-lg-6">
															<input
																type="number"
																step="1"
																className="form-control"
																{...register('priceRange3', {
																	valueAsNumber: true,
																	onChange: (e) => {
																		validatePriceRanges()
																	}
																})}
															/>
															{errors && (
																<p className="text-danger m-0">
																	{errors.priceRange3?.message}
																</p>
															)}
															{hasPr3Error && (
																<div>
																	<p className="text-danger m-0">
																		Price range 3 has to be greater than Price
																		Range 1
																	</p>
																	<p className="text-danger m-0">
																		Price range 3 has to be greater than Price
																		Range 2
																	</p>
																</div>
															)}
														</div>
													</div>
												</td>
											</tr>
										</tbody>
									</Table>
								</div>
								<div>
									<div className="row">
										<div className="form-group mt-2">
											<div className="col-lg-12 p-0 text-end">
												<button type="submit" className="btn btn-primary">
													Save Policy
												</button>
											</div>
										</div>
									</div>
								</div>
							</form>
						</div>
					</div>
				</div>
			</div>
		</Fragment>
	)
}

export default GeneralPolicy
