import React from 'react';

export const TourSmallCounter = ({
  nonInputVariables,
  setNonInputVariables,
  itemToModify,
  // formWatch,
  // travelerSchemaName,
  // append,
  // remove,
  onButtonClick
}) => {
  const handleAdd = () => {
    // append({}, { shouldFocus: false });
    setNonInputVariables &&
      setNonInputVariables((prev) => ({
        ...prev,
        [itemToModify]: prev?.[itemToModify] + 1
      }));
    onButtonClick && onButtonClick('add');
  };

  const handleRemove = () => {
    // const indexToRemove = formWatch?.[travelerSchemaName]?.length - 1;
    // indexToRemove >= 0 && remove(indexToRemove);
    setNonInputVariables &&
      setNonInputVariables((prev) => ({
        ...prev,
        [itemToModify]: prev?.[itemToModify] - 1
      }));
    onButtonClick && onButtonClick('remove');
  };

  return (
    <div className="d-flex gap-3">
      <div>
        <button
          type="button"
          className={`btn btn-primary shadow btn-xs sharp btn-circle ${
            nonInputVariables?.[itemToModify] <= 0 && 'disabled'
          }`}
          onClick={handleRemove}>
          <i className="fa-solid fa-minus" />
        </button>
      </div>
      <div
        className="user-select-none"
        style={{ width: '1.6rem', textAlign: 'center' }}>
        {nonInputVariables?.[itemToModify] > 0 &&
        nonInputVariables?.[itemToModify] < 10
          ? `0${nonInputVariables?.[itemToModify]}`
          : nonInputVariables?.[itemToModify]}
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
