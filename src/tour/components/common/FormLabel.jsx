import React from 'react'

const FormLabel = ({ title = '', required = false }) => {
	return (
		<label className="form-label fw-bold text-black-50 fs-5 mb-1">
			{title}
			{required && <span className="text-danger ps-1">*</span>}
		</label>
	)
}

export default FormLabel
