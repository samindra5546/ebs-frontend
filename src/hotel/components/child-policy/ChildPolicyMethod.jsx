import React from 'react';
import { CustomInput, CustomSelect } from '../../../shared/hook-form-components';

export const ChildPolicyMethod = ({
	index,
	fields,
	control,
	watch,
	setValue,
	clearErrors,
	append,
	remove,
	trigger,
	policyTypeList,
	policyTypeIds,
	usedPolicyTypeIds,
	updateUsedPolicyIds
}) => {
	const handlePolicyTypeChange = (e, handler, index) => {
		handler(e);
		const selectedPolicyTypeId = parseInt(e.target.value);
		const isNoPay = selectedPolicyTypeId === policyTypeIds.noPayId;

		if (isNoPay) {
			clearErrors(`policyMethods.${index}.fee`);
			setValue(`policyMethods.${index}.fee`, 0);
		}

		updateUsedPolicyIds(index, selectedPolicyTypeId);
	};

	return (
		<div className="p-3 mt-1">
			<div className="row p-3 position-relative" style={{ boxShadow: '0px 1px 5px #bbb', borderRadius: '7px' }}>
				<div className="col-lg-11">
					<div className="row">
						<div className="col-lg-3 col-md-6 mb-3">
							<CustomSelect
								name={`policyMethods.${index}.policyTypeId`}
								control={control}
								placeholder="Select One..."
								label="Policy Type"
								isRequired={true}
								inlineLabel={false}
								options={policyTypeList}
								handleChange={(e, handler) => handlePolicyTypeChange(e, handler, index)}
								isOptionDisabled={(option) =>
									Object.values(usedPolicyTypeIds).find(
										(value) => option.value === value &&
											(value === policyTypeIds.fullPayId ||
												value === policyTypeIds.noPayId)) != undefined
								}
							/>
						</div>
						<div className="col-lg-3 col-md-6 mb-3">
							<CustomInput
								name={`policyMethods.${index}.fee`}
								control={control}
								placeholder="Type Here..."
								label="Fee in Amount"
								isRequired={true}
								inlineLabel={false}
								conditions={{
									disabled: parseInt(watch(`policyMethods.${index}.policyTypeId`)) === policyTypeIds.noPayId
								}}
							/>
						</div>
						<div className="col-lg-3 col-md-6 mb-3">
							<CustomInput
								name={`policyMethods.${index}.ageFrom`}
								control={control}
								placeholder="Type Here..."
								label="Age From"
								isRequired={true}
								inlineLabel={false}
								onChange={(e, handler) => {
									handler(e);
									trigger([`policyMethods.${index}.ageFrom`, `policyMethods.${index}.ageTo`])
								}}
							/>
						</div>
						<div className="col-lg-3 col-md-6 mb-3">
							<CustomInput
								name={`policyMethods.${index}.ageTo`}
								control={control}
								placeholder="Type Here..."
								label="Age To"
								isRequired={true}
								inlineLabel={false}
								onChange={(e, handler) => {
									handler(e);
									trigger([`policyMethods.${index}.ageFrom`, `policyMethods.${index}.ageTo`])
								}}
							/>
						</div>
					</div>
				</div>
				<div className="col-lg-1 pe-0">
					<p className="d-none d-lg-block d-xl-block d-xxl-block" style={{ marginTop: '28px' }}></p>
					<button
						type="button"
						className="btn btn-sm btn-success mb-3"
						style={{ padding: '10px' }}
						onClick={() => append({
							policyTypeId: null,
							fee: 0,
							ageFrom: 0,
							ageTo: 0
						}, { shouldFocus: false })}>
						<span className="fa fa-plus-circle"></span>
					</button>
					<button
						type="button"
						disabled={fields?.length <= 1}
						className="btn btn-sm btn-danger mb-3 ms-2"
						style={{ padding: '10px' }}
						onClick={() => {
							remove(index);
							updateUsedPolicyIds(index, null);
						}}>
						<span className="fa fa-trash"></span>
					</button>
				</div>
			</div>
		</div>
	);
};
