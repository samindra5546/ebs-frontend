import React from 'react';

export const TourSmallCounter = ({
  formWatch,
  travelerSchemaName,
  append,
  remove,
  onChange
}) => {
  const handleAdd = () => {
    append({}, { shouldFocus: false });
    onChange && onChange();
  };

  const handleRemove = () => {
    const indexToRemove = formWatch?.[travelerSchemaName]?.length - 1;
    indexToRemove >= 0 && remove(indexToRemove);
  };

  return (
    <div className="d-flex gap-3">
      <div>
        <button
          type="button"
          className={`btn btn-primary shadow btn-xs sharp btn-circle ${
            formWatch?.[travelerSchemaName]?.length <= 0 && 'disabled'
          }`}
          onClick={handleRemove}>
          <i className="fa-solid fa-minus" />
        </button>
      </div>
      <div className="user-select-none">
        {formWatch?.[travelerSchemaName]?.length > 0 &&
        formWatch?.[travelerSchemaName]?.length < 10
          ? `0${formWatch?.[travelerSchemaName]?.length}`
          : formWatch?.[travelerSchemaName]?.length}
      </div>
      <div>
        <button
          type="button"
          className={`btn btn-primary shadow btn-xs sharp btn-circle`}
          onClick={handleAdd}>
          <i className="fa-solid fa-plus" />
        </button>
      </div>
    </div>
  );
};
