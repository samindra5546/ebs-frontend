import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { RxDragHandleHorizontal } from 'react-icons/rx';
import { useNavigate } from 'react-router-dom';
import {
  DeleteAction,
  EditAction
} from '../../../shared/components/table/CustomTableActions';

export const SortableCountry = ({ country, refetch, serialNo = null }) => {
  const navigate = useNavigate();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver
  } = useSortable({
    id: country.countryOrder,
    transition: {
      duration: 150, // milliseconds
      easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    transition,
    color: isOver ? 'blue' : undefined
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      // {...attributes}
      // {...listeners}
      className="">
      {serialNo ? <td className="text-center fw-bolder">{serialNo}</td> : null}
      <td className="text-center" {...attributes} {...listeners}>
        <RxDragHandleHorizontal className="d-block mx-auto fs-2" />
      </td>
      <td {...attributes} {...listeners}>
        {country.visaCountryName}
      </td>
      <td {...attributes} {...listeners}>
        {country.visaCountryCode}
      </td>
      <td {...attributes} {...listeners}>
        {country.isActive ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        )}
      </td>
      <td>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/visa-country-list/create', {
                state: {
                  countryOrder: country?.countryOrder,
                  isActive: country?.isActive,
                  visaCountryName: country?.visaCountryName,
                  visaCountryCode: country?.visaCountryCode,
                  visaCountryId: country?.visaCountryId
                }
              });
            }}
          />

          <DeleteAction
            title="Visa Country"
            apiEndpoint={`/visaCountries`}
            id={country.visaCountryId}
            refetch={refetch}
          />
        </div>
      </td>
    </tr>
  );
};

