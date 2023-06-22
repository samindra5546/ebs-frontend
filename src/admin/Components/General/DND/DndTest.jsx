import React, { useState } from "react";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import Draggable from "./Draggable";
import { set } from "nprogress";

const DndTest = () => {
  const [people, setPeople] = useState([
    { id: 1, name: "John" },
    { id: 2, name: "Sarah" },
    { id: 3, name: "Paul" },
  ]);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!active.id !== over.id) {
      const oldIndex = people.findIndex((person) => person.id === active.id);
      const newIndex = people.findIndex((person) => person.id === over.id);
      return setPeople((people) => arrayMove(people, oldIndex, newIndex));
    }
  };
  return (
    <div>
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={people} strategy={verticalListSortingStrategy}>
          {people.map((person) => (
            <Draggable key={person.id} person={person} />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
};

export default DndTest;
