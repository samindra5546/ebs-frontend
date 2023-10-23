import React, { Fragment } from 'react'
import FormLabel from '../common/FormLabel'

const CustomTextInput = ({
	name,
	label = '',
	defaultValue,
	placeholder,
	register,
	error,
	isRequired = false
}) => {
	return (
		<Fragment>
			<FormLabel title={label} required={isRequired} />
			<div className="col-lg-12">
				<input
					type="text"
					className="form-control"
					placeholder={placeholder}
					defaultValue={defaultValue}
					{...register(name)}
				/>
				{error && <p className="text-danger m-0">{error}</p>}
			</div>
		</Fragment>
	)
}

export default CustomTextInput
