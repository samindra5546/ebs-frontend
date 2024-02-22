import React from 'react';
import { Button } from 'react-bootstrap';

/**
 * CustomSubmit component.
 *
 * @component
 * @example
 * // Example usage:
 * <CustomSubmit
 *  loading
 *  updateMood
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
  loading = false,
  updateMood = false,
  onReset = () => {},
  isSubmitOnly = false
}) => {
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
      {!isSubmitOnly && (
        <Button
          style={{
            backgroundColor: '#FFFFFF',
            color: '#362465',
            border: '1px solid #777777'
          }}
          variant="secondary"
          onClick={onReset}
          type="button"
          className="px-5">
          Reset
        </Button>
      )}
    </div>
  );
};

export default CustomSubmit;

