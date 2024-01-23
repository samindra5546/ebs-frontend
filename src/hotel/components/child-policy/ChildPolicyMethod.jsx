import React from 'react'
import FormLabel from '../../../shared/components/FormLabel'

export const ChildPolicyMethod = ({
	index,
	fields,
	watch,
	setValue,
	getValues,
	clearErrors,
	append,
	remove,
	policyTypeList,
	register,
	errors,
	trigger,
	fullPayId,
	partialPayId,
	noPayId,
	fullPayUsed,
	setFullPayUsed,
	noPayUsed,
	setNoPayUsed
}) => {
	const handlePolicyTypeChange = (index) => {
		const isFullPay = parseInt(getValues(`policyMethods.${index}.policyType`)) === fullPayId;
		const isNoPay = parseInt(getValues(`policyMethods.${index}.policyType`)) === noPayId;

		if (isNoPay) {
			setNoPayUsed(true);
			clearErrors(`policyMethods.${index}.fee`);
			setValue(`policyMethods.${index}.fee`, 0);
		} else {
			setValue(`policyMethods.${index}.fee`, '');
		}

		if (isFullPay) {
			setFullPayUsed(true);
		}
	};

	return (
		<div className='row'>
			<div className='col-lg-11'>
				<div className='row'>
					<div className='col-lg-3 col-md-6 mb-3'>
						<div className="pb-2">
							<FormLabel title='Policy Type' required={true}/>
						</div>

						<div>
							<select
								className='form-select'
								defaultValue=''
								{...register(`policyMethods.${index}.policyType`, {
									onChange: () => handlePolicyTypeChange(index)
								})}>
								<option value=''>--Select--</option>
								{policyTypeList?.map((item) => (
									<option
										key={item.value}
										value={item.value}
										disabled={
											(item.value === fullPayId && fullPayUsed) ||
											(item.value === noPayId && noPayUsed)
										}
									>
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
					<div className='col-lg-3 col-md-6 mb-3'>
						<div className='pb-2'>
							<FormLabel title='Fee in Amount' required={true}/>
						</div>

						<div>
							<input
								disabled={
									parseInt(getValues(`policyMethods.${index}.fee`)) === 0 &&
									parseInt(getValues(`policyMethods.${index}.policyType`)) === noPayId
								}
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
					<div className='col-lg-3 col-md-6 mb-3'>
						<div className='pb-2'>
							<FormLabel title='Age From' required={true}/>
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
					<div className='col-lg-3 col-md-6 mb-3'>
						<div className='pb-2'>
							<FormLabel title='Age To' required={true}/>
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
			<div className='col-lg-1'>
				<p className="d-none d-lg-block d-xl-block d-xxl-block" style={{marginTop: '28px'}}></p>
				<button
					type='button'
					disabled={fields?.length <= 1}
					className='btn btn-danger px-3 py-2 mb-3'
					onClick={() => {
						const isFullPay = parseInt(getValues(`policyMethods.${index}.policyType`)) === fullPayId;
						const isNoPay = parseInt(getValues(`policyMethods.${index}.policyType`)) === noPayId;
						if (isFullPay) {
							setFullPayUsed(false);
						}
						if (isNoPay) {
							setNoPayUsed(false);
						}
						remove(index);
					}}>
					<span className='fa fa-trash'></span>
				</button>
			</div>
		</div>
	);
};