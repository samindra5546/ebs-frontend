import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import {useVisaDelete} from "../../visa-api/visaQueryClient";
import {deleteConfirmation} from "../../visa-utils/swal";

export const EditAction = ({ onCLick }) => {
    return (
        <div className="d-flex gap-1 justify-content-center " onClick={onCLick}>
            <OverlayTrigger
                placement="top"
                overlay={
                    <Tooltip placement="top" className="in" id="tooltip-top">
                        Edit
                    </Tooltip>
                }>
                <button className="btn btn-primary shadow btn-xs sharp me-1">
                    <i className="fas fa-pencil-alt"></i>
                </button>
            </OverlayTrigger>
        </div>
    );
};
export const ResponseAction = ({ onCLick }) => {
    return (
        <div className="d-flex gap-1 justify-content-center " onClick={onCLick}>
            <OverlayTrigger
                placement="top"
                overlay={
                    <Tooltip placement="top" className="in" id="tooltip-top">
                        Response
                    </Tooltip>
                }>
                <button className="btn btn-primary shadow btn-xs sharp me-1">
                    <i className="fa-solid fa-reply"></i>{' '}
                </button>
            </OverlayTrigger>
        </div>
    );
};

export const MailAction = ({ onCLick }) => {
    return (
        <div className="d-flex gap-1 justify-content-center " onClick={onCLick}>
            <OverlayTrigger
                placement="top"
                overlay={
                    <Tooltip placement="top" className="in" id="tooltip-top">
                        Mail
                    </Tooltip>
                }>
                <button
                    onClick={onCLick}
                    className="btn btn-info shadow btn-xs sharp me-1">
                    <i className="fas fa-envelope"></i>
                </button>
            </OverlayTrigger>
        </div>
    );
};
export const BookingAction = ({ onCLick }) => {
    return (
        <div className="d-flex gap-1 justify-content-center " onClick={onCLick}>
            <OverlayTrigger
                placement="top"
                overlay={
                    <Tooltip placement="top" className="in" id="tooltip-top">
                        Visa Booking
                    </Tooltip>
                }>
                <button className="btn btn-success shadow btn-xs sharp me-1">
                    <i className="fa-solid fa-ticket"></i>{' '}
                </button>
            </OverlayTrigger>
        </div>
    );
};
export const DeclineAction = ({ onCLick }) => {
    return (
        <div className="d-flex gap-1 justify-content-center" onClick={onCLick}>
            <OverlayTrigger
                placement="top"
                overlay={
                    <Tooltip placement="top" className="in" id="tooltip-top">
                        Decline
                    </Tooltip>
                }>
                <button className="btn btn-danger shadow btn-xs sharp">
                    <i className="fa-solid fa-phone-slash"></i>
                </button>
            </OverlayTrigger>
        </div>
    );
};



export const DeleteAction = ({ apiEndpoint, refetch, title, id }) => {
    const { mutate: deleteMutate, isLoading: deleteLoading } = useVisaDelete(
        apiEndpoint,
        {
            onSuccess: () => {
                Swal.fire('Deleted!', `${title} Deleted Successfully`, 'success');
                !!refetch && refetch();
            },
            onError: (response) => {
                Swal.fire('Error', response.response.data.message, 'error');
            }
        }
    );

    const deleteHandler = (id) => {
        if (id) {
            deleteConfirmation().then((result) => {
                if (result.isConfirmed) {
                    deleteMutate(id);
                }
            });
        }
    };

    return (
        <div
            className="d-flex gap-1 justify-content-center "
            onClick={() => deleteHandler(id)}>
            <OverlayTrigger
                placement="top"
                overlay={
                    <Tooltip placement="top" className="in" id="tooltip-top">
                        Delete
                    </Tooltip>
                }>
                <button className="btn btn-danger shadow btn-xs sharp">
                    <i className="fa fa-trash"></i>
                </button>
            </OverlayTrigger>
        </div>
    );
};

export const ActiveInactive = ({ props, active, inactive }) => {
    //if active inactive passed it will show them or defaults to 'Active'/'Inactive'
    return (
        <>
            {props.getValue() ? (
                <div className="d-flex align-items-center justify-content-center">
                    <i className="fa fa-circle text-success me-1"></i>{' '}
                    {!!active ? active : 'Active'}
                </div>
            ) : (
                <div className="d-flex align-items-center justify-content-center">
                    <i className="fa fa-circle text-danger me-1"></i>{' '}
                    {!!inactive ? inactive : 'Inactive'}
                </div>
            )}
        </>
    );
};

export const CustomCell = ({ props }) => {
    return (
        <>
            <div
                className="d-inline-block text-truncate"
                style={{ maxWidth: '150px' }}>
                {props.getValue()}
            </div>
        </>
    );
};

export const CreateOrBackToList = ({ path, title, refetch }) => {
    const navigate = useNavigate();

    return (
        <div className="d-flex justify-content-end mb-4">
            <button
                className="btn btn-secondary"
                style={
                    !!path && path.includes('/list')
                        ? { backgroundColor: '#EAE0FF', color: 'black' }
                        : { backgroundColor: '#362465', color: 'white' }
                }
                onClick={() => {
                    navigate(path);
                    refetch && refetch();
                }}>
                {title}
            </button>
        </div>
    );
};

const SimpleTableHeader = ({ title = 'Header' }) => {
    return <span> {title}</span>;
};

