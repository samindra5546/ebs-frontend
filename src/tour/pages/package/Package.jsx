import React, { Fragment, useState } from 'react'
import { ListPackage } from '../../components/package/ListPackage'
import CreateOrEditPackage from '../../components/package/CreateOrEditPackage'

const Package = () => {
	const [isCreateMode, setIsCreatetMode] = useState(true)
	return (
		<Fragment>
			{isCreateMode ? <CreateOrEditPackage /> : <ListPackage />}
		</Fragment>
	)
}

export default Package
