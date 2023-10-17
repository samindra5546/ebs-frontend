import React, { useState } from 'react'
import { CardComponent } from './CardComponent'
import { useTourQuery } from '../../tour-api/tourQueryClient'

export const DashboardTour = () => {
	const {
		isSuccess: isSuccessDashboard,
		isLoading: isLoadingDashboard,
		isError: isErrorDashboard,
		error: errorDashboard,
		data: dataDashboard
	} = useTourQuery('dashboard', `/dashboards`)

	console.log('dataDashboard', dataDashboard)

	let objGeneralInquiryTour = dataDashboard?.generalInquiry?.find((o) => o.type == 'TourPackage')
	let objGeneralInquiryHajj = dataDashboard?.generalInquiry?.find((o) => o.type == 'HajjUmrah')

	let objTourInquiryTour = dataDashboard?.tourInquiry?.find((o) => o.type == 'TourPackage')
	let objTourInquiryHajj = dataDashboard?.tourInquiry?.find((o) => o.type == 'HajjUmrah')

	let objBookedPackageTour = dataDashboard?.bookedPackage?.find((o) => o.type == 'TourPackage')
	let objBookedPackageHajj = dataDashboard?.bookedPackage?.find((o) => o.type == 'HajjUmrah')

	return (
		<div className="row">
			<div className="col-lg-4">
				<CardComponent
					name="General Inquiry"
					tourCount={objGeneralInquiryTour?.count ?? 0}
					hajjCount={objGeneralInquiryHajj?.count ?? 0}
					tourLink="#"
					hajjLink="#"
				/>
			</div>
			<div className="col-lg-4">
				<CardComponent
					name="Tour Package Inquiry"
					tourCount={objTourInquiryTour?.count ?? 0}
					hajjCount={objTourInquiryHajj?.count ?? 0}
					tourLink="#"
					hajjLink="#"
				/>
			</div>
			<div className="col-lg-4">
				<CardComponent
					name="Booked Package"
					tourCount={objBookedPackageTour?.count ?? 0}
					hajjCount={objBookedPackageHajj?.count ?? 0}
					tourLink="/booked-package?isHajjUmrahPackage=false"
					hajjLink="/booked-package?isHajjUmrahPackage=true"
				/>
			</div>
		</div>
	)
}
