import React from 'react';

export const TourSmallCounter = ({
  nonInputVariables,
  setNonInputVariables = () => {},
  itemToModify,
  onButtonClick = () => {}
}) => {
  const handleAdd = () => {
    setNonInputVariables((prev) => ({
      ...prev,
      [itemToModify]: prev?.[itemToModify] + 1
    }));
    onButtonClick('add');
  };

  const handleRemove = () => {
    if (nonInputVariables?.[itemToModify] > 0) {
      setNonInputVariables((prev) => ({
        ...prev,
        [itemToModify]: prev?.[itemToModify] - 1
      }));
    }
    onButtonClick('remove');
  };

  return (
    <div>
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
      <div>
        {nonInputVariables?.[itemToModify] < 0 && (
          <p className="text-danger m-0">Minimum 0</p>
        )}
      </div>
    </div>
  );
};
