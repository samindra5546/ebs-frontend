import React from 'react';
import { Button } from 'react-bootstrap';

const CustomSubmitComponent = ({
  onSave,
  onReset,
  loading,
  state,
  rowId,
  currentValue
}) => {
  const handleSaveOrUpdate = () => {
    onSave();
  };
  return (
    <div className="d-flex justify-content-end gap-2">
      <Button
        variant="secondary"
        disabled={loading}
        type="submit"
        className="px-5"
        onClick={handleSaveOrUpdate}>
        {state || rowId
          ? loading
            ? 'Updating'
            : 'Update'
          : loading
            ? 'Saving'
            : 'Save'}
      </Button>

      <Button
        style={{
          backgroundColor: '#FFFFFF',
          color: '#362465',
          border: '1px solid #777777',
          fontWeight: 'bold'
        }}
        variant="secondary"
        type="button"
        onClick={onReset}
        className="px-5">
        Reset
      </Button>
    </div>
  );
};

export default CustomSubmitComponent;
