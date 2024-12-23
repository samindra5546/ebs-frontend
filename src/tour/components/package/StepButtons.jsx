import React from 'react';
import { Button } from 'react-bootstrap';

/**
 *
 * @param {Object} params
 * @param {Function} params.handleStepForward   // callback that handles the forward step action. also works as a flag to show/hide the button.
 * @param {Function} params.handleStepBackward   // callback that handles the backward step action. also works as a flag to show/hide the button.
 * @param {Function} params.mutationButtonOnClick   // callback that handles the click event of the save/update button
 * @param {'save' | 'update'} params.mutationType   // flag that indicates the loading state of the api mutation call
 * @param {Boolean} params.isMutationLoading   // flag that indicates the loading state of the api mutation call
 * @param {Boolean} params.isStepForwardButtonDisabled   // flag that indicates the loading state of the api mutation call
 * @returns
 */
const StepButtons = ({
  handleStepForward,
  handleStepBackward,
  mutationButtonOnClick,
  mutationType,
  isMutationLoading,
  isStepForwardButtonDisabled = false
}) => (
  // <div className="d-flex gap-3 float-end">
  <div className="d-flex justify-content-end align-items-center gap-2 mt-4">
    {handleStepBackward && (
      <Button
        type="button"
        onClick={handleStepBackward}
        variant="outline-secondary"
        className="d-flex justify-content-between align-items-center gap-3 px-4">
        <i className="fa-solid fa-angle-left" /> Previous
      </Button>
    )}

    {mutationType && (
      <Button
        type="submit"
        variant="primary"
        className="px-5"
        disabled={isMutationLoading}
        {...(mutationButtonOnClick ? { onClick: mutationButtonOnClick } : {})}>
        {mutationType === 'save' ? 'Save' : 'Update'}
      </Button>
    )}

    {handleStepForward && (
      <Button
        type="button"
        onClick={handleStepForward}
        disabled={isStepForwardButtonDisabled}
        variant="outline-secondary"
        className="d-flex justify-content-between align-items-center gap-3 px-4">
        Continue <i className="fa-solid fa-angle-right" />
      </Button>
    )}
  </div>
);

export default StepButtons;

