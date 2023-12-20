import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import React from 'react';
import { RxDragHandleHorizontal } from 'react-icons/rx';

const DraggableItem = ({ i, location }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver
  } = useSortable({
    id: location?.sortOrder,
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
        {++i}
      </td>

      <td {...attributes} {...listeners}>
        {/* <div> */}
        <input
          defaultChecked={false}
          className="form-check-input align-bottom"
          role="switch"
          type="checkbox"
          onChange={(e) => {
            if (e?.currentTarget?.checked) {
              console.log(location);
            }
          }}
        />
        {/* </div> */}
      </td>

      <td {...attributes} {...listeners}>
        {location?.locationName}
      </td>

      <td className="text-center" {...attributes} {...listeners}>
        <RxDragHandleHorizontal className="d-block mx-auto fs-2" />
      </td>
    </tr>
  );
};

export default DraggableItem;
