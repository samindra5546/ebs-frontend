import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import React from 'react';
import { RxDragHandleHorizontal } from 'react-icons/rx';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../../constants/PermissionComponentCode';

const TopAirlinesDraggableItem = ({
  i,
  topAirline,
  topAirlineUpdateHandler,
  topAirlineDeleteHandler,
  topAirlineId
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver
  } = useSortable({
    id: topAirline.id,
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
    <tr style={style} ref={setNodeRef}>
      <td className="text-center" {...attributes} {...listeners}>
        <PermissionWrapper
          componentCode={FlightComponentCode?.TopAirlineReorder}>
          <RxDragHandleHorizontal className="d-block mx-auto fs-2" />
        </PermissionWrapper>
      </td>

      <td className="text-center" {...attributes} {...listeners}>
        {++i}
      </td>

      <td {...attributes} {...listeners}>
        <div className="">
          <img
            src={topAirline?.imageUrl ?? 'https://via.placeholder.com/150x40'}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        </div>
      </td>
      
      <td {...attributes} {...listeners}>
        {topAirline?.airlineName}
      </td>

      <td {...attributes} {...listeners}>
        {topAirline?.isActive ? (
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
        <div className="d-flex gap-1 justify-content-center ">
          <PermissionWrapper componentCode={FlightComponentCode?.Update}>
            <button
              onClick={() => topAirlineUpdateHandler(topAirline?.id)}
              disabled={topAirlineId === topAirline?.id}
              className="btn btn-success shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>

          <PermissionWrapper componentCode={FlightComponentCode?.Delete}>
            <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                topAirlineDeleteHandler(topAirline?.id);
              }}>
              <i className="fa fa-trash"></i>
            </button>
          </PermissionWrapper>
        </div>
      </td>
    </tr>
  );
};

export default TopAirlinesDraggableItem;
