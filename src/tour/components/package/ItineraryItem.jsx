import React from 'react'
import { useFieldArray } from 'react-hook-form'
import MyJoditEditor from '../hook-form-components/MyJoditEditor'
import PackageImageTable from './PackageImageTable'

const ItineraryItem = ({
	control,
	setValue,
	watch,
	register,
	totalDays,
	itineraryElements
}) => {
	const { fields, append, remove } = useFieldArray({
		control,
		name: 'itineraries'
	})

	/**
	 * String path,
	 * Short position
	 */

	/**
	 *  Short itineraryDay,
		String itineraryTitle,
		String description,
		String startTime,
		String endTime,
		Short sortOrder,
		ItineraryElement itineraryElement,
		Set<ItineraryContentRequest> itineraryContents
	 */

	// [
	// 	{
	// 		itineraryDay: 1,
	// 		itineraryTitle: "",
	// 		description: "",
	// 		startTime: "",
	// 		endTime: "",
	// 		sortOrder: 1,
	// 		itineraryElementId: 1,
	// 		itineraryContents: [
	// 			{
	// 				path: "",
	// 				position: 1,
	// 				isActive: true,
	// 			}
	// 		]
	// 	}
	// ]

	return (
		<div className="">
			{fields.length &&
				fields.map((item, index) => {
					return (
						<section key={item.id} className="card shadow-sm rounded my-5">
							<h3>Itinerary {index + 1 < 10 ? `0${index + 1}` : index + 1}</h3>
							<div className="row">
								<div className="col-lg-6">
									<div className="form-group mb-3 row">
										<label className="col-form-label">
											Select Day
											<span className="text-danger ps-1">*</span>
										</label>
										<div className="col-lg-12">
											<select
												{...register(`itineraries.${index}.itineraryDay`)}
												className="form-select">
												<option value="">--Select Day--</option>
												{Array.from(
													{ length: totalDays ?? 1 },
													(_, i) => i + 1
												).map((item) => {
													return (
														<option key={item} value={item}>
															Day {item < 10 ? `0${item}` : item}
														</option>
													)
												})}
											</select>
										</div>
									</div>
								</div>

								<div className="col-lg-6">
									<div className="form-group mb-3 row">
										<label className="col-form-label">
											Itinerary Tittle
											<span className="text-danger ps-1">*</span>
										</label>
										<div className="col-lg-12">
											<input
												{...register(`itineraries.${index}.itineraryTitle`)}
												type="text"
												className="form-control"
												placeholder="Enter Tour Code"
											/>
										</div>
									</div>
								</div>
							</div>
							<div className="row">
								<div className="col-lg-6">
									<div className="form-group mb-3">
										<label className="col-lg-12 col-form-label">
											Element
											<span className="text-danger ps-1">*</span>
										</label>
										<div className="row">
											<div className="col-lg-12">
												<select
													{...register(
														`itineraries.${index}.itineraryElementId`
													)}
													className="form-select">
													<option value="">-- Select --</option>
													{itineraryElements?.length &&
														itineraryElements.map((item) => (
															<option key={item?.id} value={item?.id}>
																{item?.displayName}
															</option>
														))}
												</select>
												{/* {fields && <p className="text-danger m-0">{errors.adultMin?.message}</p>} */}
											</div>
										</div>
									</div>
								</div>

								<div className="col-lg-6">
									<div className="form-group mb-3">
										<label className="col-lg-12 col-form-label">
											Start
											<span className="text-danger ps-1">*</span>
										</label>
										<div className="row">
											<div className="col-lg-6">
												<input
													{...register(`itineraries.${index}.startTime`)}
													type="time"
													className="form-control"
													placeholder="From"
												/>
												{/* {errors && <p className="text-danger m-0">{errors.sFrom?.message}</p>} */}
											</div>

											<div className="col-lg-6">
												<input
													{...register(`itineraries.${index}.endTime`)}
													type="time"
													className="form-control"
													placeholder="To"
												/>
												{/* {errors && <p className="text-danger m-0">{errors.sTo?.message}</p>} */}
											</div>
										</div>
									</div>
								</div>
							</div>

							<div className="row">
								<div className="col-lg-12">
									<div className="form-group mb-3">
										<label className="col-form-label">
											Itinerary Description
											<span className="text-danger ps-1">*</span>
										</label>
										<div className="">
											<MyJoditEditor
												control={control}
												name={`itineraries.${index}.description`}
											/>
											{/* {errors && <p className="text-danger m-0">{errors.itineraryDes?.message}</p>} */}
										</div>
									</div>
								</div>
							</div>
							<div className="mt-5">
								<PackageImageTable
									name={`itineraries.${index}.itineraryContents`}
									control={control}
									setValue={setValue}
									watch={watch}
									packageContent={{}}
								/>
							</div>
						</section>
					)
				})}
			<div className="d-flex justify-content-end">
				<button
					className="btn btn-primary"
					type="button"
					onClick={() => append({ itineraryContents: [{}] })}>
					Add Itinerary
				</button>
			</div>
		</div>
	)
}

export default ItineraryItem
