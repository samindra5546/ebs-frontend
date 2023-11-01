import React, { Fragment } from 'react'
import FormLabel from '../common/FormLabel'
import { Controller } from 'react-hook-form'

const CustomInput = ({
	name,
	label = '',
	defaultValue,
	placeholder,
	control,
	isRequired = false,
	type = 'text',
	conditions = {},
	hideLabel = false
}) => {
	return (
		<Fragment>
			{!hideLabel && <FormLabel title={label} required={isRequired} />}
			<div className="col-lg-12">
				<Controller
					name={name}
					control={control}
					defaultValue={defaultValue}
					render={({ field, fieldState: { error } }) => (
						<Fragment>
							<input
								{...field}
								{...conditions}
								type={type}
								className={`form-control ${error?.message && 'border-danger'}`}
								placeholder={placeholder}
							/>
							{error && <p className="text-danger m-0">{error?.message}</p>}
						</Fragment>
					)}
				/>
			</div>
		</Fragment>
	)
}

export default CustomInput
