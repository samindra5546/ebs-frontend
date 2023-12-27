import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import React from 'react';
import { RxDragHandleHorizontal } from 'react-icons/rx';

export const DraggableItem = ({
  i,
  item,
  checkedItems = [],
  setCheckedItems = () => {}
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
    id: item?.sortOrder
    // transition: {
    //   duration: 150, // milliseconds
    //   easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
    // }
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

      <td {...attributes}>
        <div>
          <input
            defaultChecked={false}
            checked={
              checkedItems?.findIndex((itemId) => itemId === item?.id) !== -1
            }
            className="form-check-input align-bottom"
            type="checkbox"
            onChange={(e) => {
              if (e?.currentTarget?.checked === true) {
                setCheckedItems((prev) => [...prev, item?.id]);
              } else {
                setCheckedItems((prev) =>
                  prev?.filter((itemId) => itemId !== item?.id)
                );
              }
              console.log(checkedItems);
            }}
          />
        </div>
      </td>

      <td {...attributes} {...listeners}>
        {item?.name}
      </td>

      <td className="text-center" {...attributes} {...listeners}>
        <RxDragHandleHorizontal className="d-block mx-auto fs-2" />
      </td>
    </tr>
  );
};
