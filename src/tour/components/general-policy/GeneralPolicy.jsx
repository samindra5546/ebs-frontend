import React, { Fragment, useState } from 'react'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import * as yup from 'yup'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTourQuery, useTourPut } from '../../tour-api/tourQueryClient'
import {Table} from "react-bootstrap";

const GeneralPolicy = () => {
	const [generalPolicyId, setGeneralPolicyId] = useState(null)

	const gpSchema = yup
		.object({
			defaultMarkup: yup
				.number()
				.required('Default markup is required')
				.typeError('Must be a number')
				.min(1, 'Cannot be less than 0')
				.max(100, 'Cannot be more than 100'),
			priceRange1: yup
				.number()
				.typeError('Must be a number')
				.min(0, 'Cannot be less than 0'),
			priceRange2: yup
				.number()
				.typeError('Must be a number')
				.min(0, 'Cannot be less than 0'),
			priceRange3: yup
				.number()
				.typeError('Must be a number')
				.min(0, 'Cannot be less than 0'),
		})
		.required();

	const {
		register,
		handleSubmit,
		setValue,
		getValues,
		setError,
		clearErrors,
		formState: { errors }
	} = useForm({
		mode: 'all',
		resolver: yupResolver(gpSchema)
	})

	//get all general policies
	const { refetch, data: generalPolicy } = useTourQuery(
		[`/general_policy_fetch`],
		`/generalPolicies`,
		{
			// enabled: generalPolicyId == null
		}
	)

	const validatePriceRanges = () => {
		const formData = getValues();
		const {priceRange1, priceRange2, priceRange3} = formData;
		let hasError = false;
		let pr1Error = (priceRange3 - priceRange1) < 1 || (priceRange2 - priceRange1) < 1;
		let pr2Error = (priceRange3 - priceRange2) < 1 || (priceRange2 - priceRange1) < 1;
		let pr3Error = (priceRange3 - priceRange1) < 1 || (priceRange3 - priceRange2) < 1;
		if (pr1Error || pr2Error || pr3Error) hasError = true;
		if (pr1Error) {
			setError("priceRange1", {
				type: "manual",
				message: "Price range 1 must be less than price range 2 and price range 3"
			});
		}
		if (pr2Error) {
			setError("priceRange2", {
				type: "manual",
				message: "Price range 2 must be greater than price range 1 and less than price range 3"
			});
		}
		if (pr3Error) {
			setError("priceRange3", {
				type: "manual",
				message: "Price range 3 must be greater than price range 1 and price range 2"
			});
		}

		if (!hasError) clearErrors();
	}

	const setFormValues = (data) => {
		clearErrors();
		setValue("defaultMarkup", data?.defaultMarkup);
		setValue("priceRange1", data?.priceRange1);
		setValue("priceRange2", data?.priceRange2);
		setValue("priceRange3", data?.priceRange3);
	}

	if (generalPolicy && !generalPolicyId) {
		setGeneralPolicyId(generalPolicy.id);
		setFormValues(generalPolicy);
	}

	const { mutate: gpUpdateMutate } = useTourPut(
		'/generalPolicies',
		{
			onSuccess: (response) => {
				setFormValues(response?.data);
				refetch();
			}
		}
	)

	const onSubmit = (data) => {
		gpUpdateMutate({ id: generalPolicyId, ...data })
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
						<h1 className="card-title fw-bold fs-24" style={{color: '#362465'}}>General Policy Setup</h1>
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
												<th scope="col" className="w-5">SL</th>
												<th scope="col" className="w-25">Rule Name</th>
												<th scope="col" className="w-25">Value</th>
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
																	onChange: (e) => {validatePriceRanges()}
																})}
															/>
															{errors && (
																<p className="text-danger m-0">
																	{errors.priceRange1?.message}
																</p>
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
																	onChange: (e) => {validatePriceRanges()}
																})}
															/>
															{errors && (
																<p className="text-danger m-0">
																	{errors.priceRange2?.message}
																</p>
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
																	onChange: (e) => {validatePriceRanges()}
																})}
															/>
															{errors && (
																<p className="text-danger m-0">
																	{errors.priceRange3?.message}
																</p>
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
