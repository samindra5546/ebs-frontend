import React, { Fragment, useState } from 'react'
import { ListPackage } from '../../components/package/ListPackage'
import CreateOrEditPackage from '../../components/package/CreateOrEditPackage'

const Package = () => {
	const [mode, setMode] = useState('list')
	const handleMode = (modeName) => {
		console.log('clicked in handle mode')
		setMode(modeName)
	}
	return (
		<Fragment>
			{mode === 'create' ? (
				<CreateOrEditPackage handleMode={handleMode} />
			) : (
				<ListPackage handleMode={handleMode} />
			)}
		</Fragment>
	)
}

export default Package
