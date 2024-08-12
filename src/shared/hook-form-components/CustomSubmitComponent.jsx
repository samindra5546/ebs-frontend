import React from 'react';
import { Button } from 'react-bootstrap';

/**
 * CustomSubmit component.
 *
 * @component
 * @example
 * // Example usage:
 * <CustomSubmit
 *  isLoading
 *  isUpdateMood
 *  isSubmitOnly
 *  onReset={handleReset}
 * />
 *
 * @param {object} props - The properties passed to the CustomSubmit component.
 * @param {boolean} [props.loading=false] - Specifies whether the component is in a loading state.
 * @param {boolean} [props.updateMood=false] - Specifies whether the component is in update mode.
 * @param {Function} [props.onReset=()=>{}] - Callback function invoked when the reset button is clicked.
 * @param {boolean} [props.isSubmitOnly=false] - Specifies whether only the submit button is displayed, hiding the reset button.
 * @returns {JSX.Element} - React component representing the CustomSubmit component.
 */

const CustomSubmit = ({
  isLoading = false,
  isUpdateMood = false,
  onSubmit = () => {},
  onReset = () => {},
  onUpdate = () => {},
  isSubmitOnly = false,
  isCancelButton = true,
  disableButton = false
}) => {
  return (
    <div className="d-flex justify-content-end gap-1">
      <button
        type="submit"
        className="btn btn-primary"
        disabled={isLoading || disableButton}
        onClick={onSubmit}>
        {isLoading
          ? isUpdateMood
            ? `Updating...`
            : `Saving...`
          : isUpdateMood
            ? `Update`
            : `Save`}
      </button>
      {!isSubmitOnly && (
        <button className="btn btn-danger " onClick={onReset} type="button">
          Reset
        </button>
      )}

      {!isSubmitOnly && isCancelButton && isUpdateMood && (
        <button type="button" onClick={onUpdate} className="btn btn-info">
          Cancel
        </button>
      )}
    </div>
  );
};

export default CustomSubmit;
