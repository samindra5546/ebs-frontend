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

	// console.log('dataDashboard', dataDashboard)

	const CardTitle = {
		generalInquiry: { name: 'General Inquiry', tourLink: '#', hajjLink: '#' },
		tourInquiry: { name: 'Tour Package Inquiry', tourLink: '#', hajjLink: '#' },
		bookedPackage: {
			name: 'Booked Package',
			tourLink: '/booked-package?isHajjUmrahPackage=false',
			hajjLink: '/booked-package?isHajjUmrahPackage=true'
		}
	}

	return (
		<div className="row">
			{dataDashboard &&
				Object.entries(dataDashboard).map(([key, item]) => (
					<div className="col-lg-4" key={key}>
						<CardComponent
							name={CardTitle[key].name}
							tourCount={
								item
									?.filter((o) => o?.type == 'TourPackage')
									.map((f) => f?.count)[0]
									? item
											?.filter((o) => o?.type == 'TourPackage')
											.map((f) => f?.count)[0]
									: 0
							}
							hajjCount={
								item
									?.filter((o) => o?.type == 'HajjUmrah')
									.map((f) => f?.count)[0]
									? item
											?.filter((o) => o?.type == 'HajjUmrah')
											.map((f) => f?.count)[0]
									: 0
							}
							tourLink={CardTitle[key].tourLink}
							hajjLink={CardTitle[key].hajjLink}
						/>
					</div>
				))}
		</div>
	)
}
