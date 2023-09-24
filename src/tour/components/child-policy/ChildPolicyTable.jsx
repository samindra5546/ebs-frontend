import React, {useState} from "react";
import {Table} from "react-bootstrap";
import TableEmptyMessage from "../../../admin/Components/SharedLayouts/TableEmptyMessage";
import Loader from "../../../admin/Components/SharedLayouts/Loader";
import {useMutation} from "@tanstack/react-query";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import Swal from "sweetalert2";
import {handleOnErrorValidationMessage} from "../../../helper/validationMessageHandler";
import {deleteConfirmation} from "../../../helper/deleteConfirmation";

const ChildPolicyTable = ({
	allChildPolicy,
	page,
	size,
	cpUpdateHandler,
	allChildPolicyLoading,
	refetch,
	reset,
	setChildPolicyId: setChildPolicyIdFromParent,
}) => {
	const [childPolicyId, setChildPolicyId] = useState("");

	// service Delete mutation
	const { mutate: cpDeleteMutate, isLoading: cpDeleteLoading } =
		useMutation(
			() => globalAxiosInstance.delete(`/api/Service/Delete/${childPolicyId}`),
			{
				enabled: !!childPolicyId,
				onSuccess: (response) => {
					Swal.fire("Deleted!", `${response.data.message}`, "success");
					refetch();
					reset();
					setChildPolicyIdFromParent("");
				},
				onError: handleOnErrorValidationMessage,
			},
		);
	const cpDeleteHandler = (id) => {
		if (id) {
			deleteConfirmation().then((result) => {
				if (result.isConfirmed) {
					setChildPolicyId(id);
					cpDeleteMutate();
				}
			});
		}
	};

	return (
		<>
			<Table responsive className="primary-table-bordered table-bordered">
				<thead className="thead-primary">
					<tr>
						<th scope="col" className="text-center">
							SL
						</th>
						<th scope="col">
							Child Policy Title
						</th>
						<th scope="col">
							Child Policy Description
						</th>
						<th scope="col">
							Child Policy Type
						</th>
						<th scope="col">
							Max Age (Year)
						</th>
						<th scope="col">
							Fee Percentage
						</th>
						<th scope="col">
							Status
						</th>
						<th scope="col">
							Action
						</th>
					</tr>
				</thead>

				<tbody>
				{!allChildPolicy?.length ? (
					<TableEmptyMessage />
				) : (
					allChildPolicy?.map((item, idx) => {
						const { id, title, description, typeName, maxAge, feePercentage, isActive } = item;
						return (
							<tr key={idx}>
								<th className="text-center">
									{(page - 1) * size + (idx + 1)}
								</th>
								<td>{title}</td>
								<td>{description}</td>
								<td>{typeName}</td>
								<td>{maxAge}</td>
								<td>{feePercentage}%</td>
								<td>
									<i className={isActive ? 'fa fa-circle me-1 text-success' : `fa fa-circle me-1 text-danger`}></i>
									{isActive ? 'Active' : 'Inactive'}
								</td>
								<td>
									<div className="d-flex gap-1 justify-content-center">
										<button
											onClick={() => cpUpdateHandler(item)}
											className="btn btn-primary shadow btn-xs sharp me-1"
										>
											<i className="fas fa-pencil-alt"></i>
										</button>
										{Boolean(
											cpDeleteLoading && childPolicyId === id,
										) ? (
											<Loader cpDeleteLoading />
										) : (
											<button
												className="btn btn-danger shadow btn-xs sharp"
												onClick={() => {
													cpDeleteHandler(id);
												}}
											>
												<i className="fa fa-trash"></i>
											</button>
										)}
									</div>
								</td>
							</tr>
						);
					})
				)}
				</tbody>
			</Table>
		</>
	);
}

export default ChildPolicyTable;