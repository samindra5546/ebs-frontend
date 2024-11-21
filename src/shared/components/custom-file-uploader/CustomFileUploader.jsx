import { MultipleFileUploader } from './MultipleFileUploader';
import { SingleFileUploader } from './SingleFileUploader';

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

const CustomFileUploader = {
  Single: SingleFileUploader,
  Multiple: MultipleFileUploader
};

export default CustomFileUploader;

