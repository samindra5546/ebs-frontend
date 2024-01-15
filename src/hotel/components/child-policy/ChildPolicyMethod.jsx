import React from 'react'
import FormLabel from '../../../shared/components/FormLabel'

export const ChildPolicyMethod = ({
	index,
	fields,
	append,
	remove,
	policyTypeList,
	register,
	errors,
	trigger
}) => {
	return (
		<div className='row'>
			<div className='col-lg-11'>
				<div className='row'>
					<div className='col-lg-3 mb-3'>
						<div className="pb-2">
							<FormLabel title='Policy Type' required={true}/>
						</div>

						<div>
							<select
								className='form-select'
								defaultValue=''
								{...register(`policyMethods.${index}.policyType`)}>
								<option value=''>--Select--</option>
								{policyTypeList?.map((item) => (
									<option key={item.value} value={item.value}>
										{item.name}
									</option>
								))}
							</select>
							{errors && (
								<p className='text-danger m-0'>
									{errors.policyMethods && errors.policyMethods[index]?.policyType?.message}
								</p>
							)}
						</div>
					</div>
					<div className='col-lg-3 mb-3'>
						<div className='pb-2'>
							<FormLabel title='Fee in Amount'  required={true}/>
						</div>

						<div>
							<input
								type='text'
								className='form-control'
								placeholder='Enter Fee'
								{...register(`policyMethods.${index}.fee`)}
							/>
							{errors && (
								<p className='text-danger m-0'>
									{errors.policyMethods && errors.policyMethods[index]?.fee?.message}
								</p>
							)}
						</div>
					</div>
					<div className='col-lg-3 mb-3'>
						<div className='pb-2'>
							<FormLabel title='Age From'  required={true}/>
						</div>

						<div>
							<input
								type='text'
								className='form-control'
								placeholder='Enter From Age'
								{...register(`policyMethods.${index}.ageFrom`, {
									onChange: (e) => {
										trigger([`policyMethods.${index}.ageFrom`, `policyMethods.${index}.ageTo`])
									}
								})}
							/>
							{errors && (
								<p className='text-danger m-0'>
									{errors.policyMethods && errors.policyMethods[index]?.ageFrom?.message}
								</p>
							)}
						</div>
					</div>
					<div className='col-lg-3 mb-3'>
						<div className='pb-2'>
							<FormLabel title='Age To'  required={true}/>
						</div>

						<div>
							<input
								type='text'
								className='form-control'
								placeholder='Enter To Age'
								{...register(`policyMethods.${index}.ageTo`, {
									onChange: (e) => {
										trigger([`policyMethods.${index}.ageFrom`, `policyMethods.${index}.ageTo`])
									}
								})}
							/>
							{errors && (
								<p className='text-danger m-0'>
									{errors.policyMethods && errors.policyMethods[index]?.ageTo?.message}
								</p>
							)}
						</div>
					</div>
				</div>
			</div>
			<div className='col-xl-1'>
				<button
					type='button'
					disabled={fields?.length <= 1}
					className='btn btn-danger px-3 py-2'
					style={{ marginBottom: '-70px' }}
					onClick={() => remove(index)}>
					<span className='fa fa-trash'></span>
				</button>
			</div>
		</div>
	);
};