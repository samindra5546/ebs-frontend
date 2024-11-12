import React from 'react';
import { useNavigate } from 'react-router-dom';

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
 * @param {boolean} [props.isLoading=false] - Specifies whether the component is in a loading state.
 * @param {boolean} [props.isCancelButton=true] - Specifies whether the component will have cancel button or not.
 * @param {boolean} [props.isUpdateMood=false] - Specifies whether the component is in update mode.
 * @param {boolean} [props.disableButton=false] - Specifies whether the component will be disabled or not.
 * @param {Function} [props.onReset=()=>{}] - Callback function invoked when the reset button is clicked.
 * @param {boolean} [props.isSubmitOnly=false] - Specifies whether only the submit button is displayed, hiding the reset and cancel button.
 * @returns {JSX.Element} - React component representing the CustomSubmit component.
 */

const CustomSubmit = ({
  path = '',
  isLoading = false,
  isUpdateMood = false,
  onSubmit = () => {},
  onReset = () => {},
  onUpdate = () => {},
  isSubmitOnly = false,
  isCancelButton = true,
  disableButton = false,
  submitClassName = ''
}) => {
  const navigate = useNavigate();
  return (
    <div className="d-flex justify-content-end gap-1">
      <button
        type="submit"
        className={`btn btn-primary ${submitClassName ? submitClassName : ''}`}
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
        <button
          type="button"
          onClick={() => navigate(path)}
          className="btn btn-info">
          Cancel
        </button>
      )}
    </div>
  );
};

export default CustomSubmit;
