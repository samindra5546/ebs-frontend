import React from 'react'
import { Controller } from 'react-hook-form'
import { useTourQuery } from '../../tour-api/tourQueryClient'

export const PolicyTypeTableRows = ({
	index,
	disableDelete = true,
	control,
	remove,
	errors,
	append
}) => {
	const { data: policyTypes } = useTourQuery(
		['policyTypes'],
		'/refundPolicies/policyTypes'
	)
	return (
		<tr key={index}>
			<td>
				<Controller
					control={control}
					name={`policyMethods.${index}.policyTypeId`}
					render={({ field, fieldState: { error } }) => (
						<>
							<select
								className={`form-select${
									'policyMethods' in errors &&
									errors?.policyMethods.length > 0 &&
									errors?.policyMethods[index] &&
									!errors?.policyMethods[index]?.policyTypeId
										? ' mb-4'
										: ''
								}`}
								id="val-policy-type-id"
								name={`policyMethods.${index}.policyTypeId`}
								{...field}>
								<option value={0} hidden>
									Select one
								</option>
								{policyTypes?.map(({ id, name }) => (
									<option value={id} key={id}>
										{name}
									</option>
								))}
							</select>
							{!!error && (
								<p className="text-danger m-0 error-message">
									{errors?.policyMethods[index]?.policyTypeId?.message}
								</p>
							)}
						</>
					)}
				/>
			</td>
			<td>
				<Controller
					control={control}
					name={`policyMethods.${index}.percentage`}
					render={({ field, fieldState: { error } }) => (
						<>
							<input
								type="number"
								name={`policyMethods.${index}.percentage`}
								min={0}
								pattern="[0-9]"
								className={`form-control${
									'policyMethods' in errors &&
									errors?.policyMethods.length > 0 &&
									errors?.policyMethods[index] &&
									!errors?.policyMethods[index]?.percentage
										? ' mb-4'
										: ''
								}`}
								{...field}
							/>
							{!!error && (
								<p className="text-danger m-0 error-message">
									{errors?.policyMethods[index]?.percentage?.message}
								</p>
							)}
						</>
					)}
				/>
			</td>
			<td>
				<Controller
					control={control}
					name={`policyMethods.${index}.priorDays`}
					render={({ field, fieldState: { error } }) => (
						<>
							<input
								type="number"
								name={`policyMethods.${index}.priorDays`}
								min={1}
								pattern="[0-9]"
								className={`form-control${
									'policyMethods' in errors &&
									errors?.policyMethods.length > 0 &&
									errors?.policyMethods[index] &&
									!errors?.policyMethods[index]?.priorDays
										? ' mb-4'
										: ''
								}`}
								{...field}
							/>
							{!!error && (
								<p className="text-danger m-0 error-message">
									{errors?.policyMethods[index]?.priorDays?.message}
								</p>
							)}
						</>
					)}
				/>
			</td>
			<td>
				<Controller
					control={control}
					name={`policyMethods.${index}.adjustmentDays`}
					render={({ field, fieldState: { error } }) => (
						<>
							<input
								name={`policyMethods.${index}.adjustmentDays`}
								type="number"
								min={1}
								pattern="[0-9]"
								className={`form-control${
									'policyMethods' in errors &&
									errors?.policyMethods.length > 0 &&
									errors?.policyMethods[index] &&
									!errors?.policyMethods[index]?.adjustmentDays
										? ' mb-4'
										: ''
								}`}
								{...field}
							/>
							{!!error && (
								<p className="text-danger m-0 error-message">
									{errors?.policyMethods[index]?.adjustmentDays?.message}
								</p>
							)}
						</>
					)}
				/>
			</td>
			<td className="text-center">
				<button
					className={`btn btn-success${
						'policyMethods' in errors &&
						errors?.policyMethods.length > 0 &&
						errors?.policyMethods[index]
							? ' mb-4'
							: ''
					}`}
					onClick={() => append({})}>
					<i className="fa fa-add"></i>
				</button>
			</td>
			<td className="text-center">
				<button
					className={`btn btn-danger${
						'policyMethods' in errors &&
						errors?.policyMethods.length > 0 &&
						errors?.policyMethods[index]
							? ' mb-4'
							: ''
					}`}
					disabled={disableDelete}
					onClick={() => remove(index)}>
					<i className="fa fa-trash"></i>
				</button>
			</td>
		</tr>
	)
}
