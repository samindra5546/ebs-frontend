import React from 'react';
import { Button } from 'react-bootstrap';

const CustomSubmitComponent = ({
  onReset,
  loading,
  updateMood,
  updateHandler
}) => {
  console.log({ updateMood });
  return (
    <div className="d-flex justify-content-end gap-2">
      <Button
        variant="secondary"
        disabled={loading}
        type="submit"
        className="px-5">
        {updateMood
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
        onClick={updateHandler}
        type="reset"
        className="px-5">
        Reset
      </Button>
    </div>
  );
};

export default CustomSubmitComponent;
