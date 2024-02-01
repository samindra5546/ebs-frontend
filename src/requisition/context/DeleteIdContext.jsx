import React, { createContext, useState } from 'react';

// Create a context
const DeleteIdContext = createContext("");

// Create a provider component
const DeleteIdProvider = ({ children }) => {
  const [deletedIds, setDeletedIds] = useState([""]);

  const storeDeletedIds = (newDeletId) => {
    setDeletedIds((prevState) => {
      if (prevState?.includes(newDeletId)) {
        return [...prevState]
      } else {
        return [...prevState, newDeletId]
      }
    })
  };

  return (
    <DeleteIdContext.Provider value={{ deletedIds, storeDeletedIds }}>
      {children}
    </DeleteIdContext.Provider>
  );
};

export { DeleteIdProvider, DeleteIdContext };
