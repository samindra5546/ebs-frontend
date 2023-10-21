import React, { Fragment, useState } from 'react'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import * as yup from 'yup'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import useUrlPagination from '../../../hooks/useUrlPagination'
import { useTourQuery, useTourPut } from '../../tour-api/tourQueryClient'
import {Table} from "react-bootstrap";

const GeneralPolicy = () => {
	const { rollbackPageByRecords } = useUrlPagination()
	const [generalPolicyId, setGeneralPolicyId] = useState(null)

	const gpSchema = yup
		.object({
			defaultMarkup: yup
				.number()
				.required('Default markup is required')
				.typeError('Must be a number')
				.min(0, 'Cannot be less than 0')
				.max(100, 'Cannot be more than 100'),
			priceRange1: yup
				.number()
				.required('Default markup is required')
				.typeError('Must be a number')
				.min(0, 'Cannot be less than 0'),
			priceRange2: yup
				.number()
				.required('Default markup is required')
				.typeError('Must be a number')
				.min(0, 'Cannot be less than 0'),
			priceRange3: yup
				.number()
				.required('Default markup is required')
				.typeError('Must be a number')
				.min(0, 'Cannot be less than 0')
		})
		.required()

	const {
		register,
		handleSubmit,
		setValue,
		setFocus,
		reset,
		clearErrors,
		formState: { errors }
	} = useForm({
		// mode: 'all',
		resolver: yupResolver(gpSchema)
	})

	//get all general policies
	const { refetch, data: allPolicies } = useTourQuery(
		[`/generalPolicies`],
		`/generalPolicies`,

		{
			onSuccess: ({ data = {} }) => {
				setGeneralPolicyId(data.id);
				rollbackPageByRecords(data?.totalElements)
			},
			enabled: generalPolicyId == null
		}
	)

	const setFormValues = (data) => {
		if (data) {
			setValue("defaultMarkup", data?.defaultMarkup);
			setValue("priceRange1", data?.priceRange1);
			setValue("priceRange2", data?.priceRange2);
			setValue("priceRange3", data?.priceRange3);
		}
	}

	if (allPolicies) {
		setFormValues(allPolicies);
	}

	//update general policy
	const { mutate: gpUpdateMutate } = useTourPut(
		'/generalPolicies',

		{
			onSuccess: () => {
				refetch()
				reset()
			}
		}
	)

	const onSubmit = (data) => {
		console.log(generalPolicyId)
		if (generalPolicyId) {
			gpUpdateMutate({ id: generalPolicyId, ...data })
		}
	}

	// const updateHandler = (item) => {
	// 	setGeneralPolicyId(item?.id)
	// }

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
						<h4 className="card-title">General Policy</h4>
					</div>
					<div className="card-body">
						<div className="form-validation">
							<form
								className="form-valide"
								action="#"
								method="post"
								onSubmit={handleSubmit(onSubmit)}>
								<div>
									<Table responsive className="primary-table-bordered table-bordered">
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
											<td>Default Markup</td>
											<td>
												<div className="form-group row">
													<div className="col-lg-6">
														<input
															type="number"
															step="1"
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
											<td>Price Range 1</td>
											<td>
												<div className="form-group row">
													<div className="col-lg-6">
														<input
															type="number"
															step="1"
															className="form-control"
															{...register('priceRange1')}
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
											<td>Price Range 2</td>
											<td>
												<div className="form-group row">
													<div className="col-lg-6">
														<input
															type="number"
															step="1"
															className="form-control"
															{...register('priceRange2')}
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
											<td>Price Range 3</td>
											<td>
												<div className="form-group row">
													<div className="col-lg-6">
														<input
															type="number"
															step="1"
															className="form-control"
															{...register('priceRange3')}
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
										<div className="form-group mt-4 row gap-2">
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

			{/*<div className="row">*/}
			{/*	{isEditable ? (*/}
			{/*		<div className="col-lg-12">*/}
			{/*			<div className="card">*/}
			{/*				<div className="card-header">*/}
			{/*					<h4 className="card-title">General Policy</h4>*/}
			{/*				</div>*/}
			{/*				<div className="card-body">*/}
			{/*					<div className="form-validation">*/}
			{/*						<form*/}
			{/*							className="form-valide"*/}
			{/*							action="#"*/}
			{/*							method="post"*/}
			{/*							onSubmit={handleSubmit(onSubmit)}>*/}
			{/*							<div className="row">*/}
			{/*								<div className="col-xl-12">*/}
			{/*									<div className="form-group mb-3 row">*/}
			{/*										<label*/}
			{/*											className="col-lg-2 col-form-label"*/}
			{/*											htmlFor="percentageDescription">*/}
			{/*											Default markup percentage*/}
			{/*											<span className="text-danger">&nbsp;*</span>*/}
			{/*										</label>*/}
			{/*										<div className="col-lg-8">*/}
			{/*											<input*/}
			{/*												type="number"*/}
			{/*												step="1"*/}
			{/*												className="form-control"*/}
			{/*												id="defaultMarkup"*/}
			{/*												disabled={editingDisabled}*/}
			{/*												placeholder="Enter Percentage Details"*/}
			{/*												{...register('defaultMarkup')}*/}
			{/*											/>*/}
			{/*											{errors && (*/}
			{/*												<p className="text-danger m-0">*/}
			{/*													{errors.defaultMarkup?.message}*/}
			{/*												</p>*/}
			{/*											)}*/}
			{/*										</div>*/}
			{/*									</div>*/}
			{/*								</div>*/}

			{/*								<div className="form-group mb-3 row gap-2">*/}
			{/*									<div className="col-lg-8 ms-auto d-flex gap-1">*/}
			{/*										<button*/}
			{/*											type="submit"*/}
			{/*											className="btn btn-primary"*/}
			{/*											disabled={submittingDisabled}>*/}
			{/*											submit*/}
			{/*										</button>*/}
			{/*									</div>*/}
			{/*								</div>*/}
			{/*							</div>*/}
			{/*						</form>*/}
			{/*					</div>*/}
			{/*				</div>*/}
			{/*			</div>*/}
			{/*		</div>*/}
			{/*	) : (*/}
			{/*		<div className="col-lg-12">*/}
			{/*			<div className="card">*/}
			{/*				<div className="card-header d-flex justify-content-between gap-2">*/}
			{/*					<h4 className="card-title">General Policy List</h4>*/}
			{/*				</div>*/}
			{/*				<div className="card-body">*/}
			{/*					<GeneralPolicyTable*/}
			{/*						data={allGeneralPolicies}*/}
			{/*						updateHandler={(v) => {*/}
			{/*							setIsEditable((state) => !state)*/}
			{/*							updateHandler(v)*/}
			{/*						}}*/}
			{/*					/>*/}
			{/*				</div>*/}
			{/*			</div>*/}
			{/*		</div>*/}
			{/*	)}*/}
			{/*</div>*/}
		</Fragment>
	)
}

export default GeneralPolicy
