import { MultipleImageUploader } from './MultipleImageUploader';
import { SingleImageUploader } from './SingleImageUploader';

/**
 * TODO's:
 * 1. Improve drag-and-drop functionality for mobile devices.
 *    - HTML5 drag-and-drop is currently unreliable on mobile.
 *
 * 2. Fix validation logic:
 *    - maxFiles: Ensure proper limitation on the number of uploaded files.
 *    - maxSizeInMb: Correctly enforce the file size limit.
 *    - isRequired: Add support for mandatory file uploads.
 *
 * 3. General cleanup:
 *    - Refactor to reduce complexity and improve readability.
 *
 * 4. Image doesn't update/save properly
 *
 */

const CustomImageUploader = {
  Single: SingleImageUploader,
  Multiple: MultipleImageUploader
};

export default CustomImageUploader;

