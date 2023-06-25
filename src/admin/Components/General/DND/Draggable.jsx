import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const Draggable = ({ person }) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: person.id,
    });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  return (
    <div
      style={style}
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className="p-3 border border-2 border-dark rounded-3 m-2"
    >
      <h5 className="fs-5">{person.name}</h5>
    </div>
  );
};

export default Draggable;
