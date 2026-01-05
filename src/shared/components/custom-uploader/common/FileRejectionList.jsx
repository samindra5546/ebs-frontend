import { Fragment } from 'react';
import { bytesToMb } from './utils';

/**
 * FileRejectionList Component
 *
 * Displays a list of rejected files along with error messages.
 * Converts byte values in error messages to MB where applicable.
 *
 * @param {Array} fileRejections - Array of file rejection objects.
 * @returns {JSX.Element} - Rendered file rejection list.
 */
export function FileRejectionList({ fileRejections }) {
  return (
    <Fragment>
      {fileRejections &&
        Array.isArray(fileRejections) &&
        fileRejections.length > 0 && (
          <ul className="file-rejection-list">
            {fileRejections.map(({ file, errors }, index) => (
              <li className="file-rejection-list-item" key={index}>
                {file.path} - {bytesToMb(file.size)} MB
                <ul className="file-rejection-list">
                  {errors.map((error, idx) => {
                    // Format message with MB conversion
                    const formattedMessage = error.message.replace(
                      /(\d+)(\s?bytes)/i,
                      (_, byteSize) => `${bytesToMb(Number(byteSize))} MB`
                    );

                    return (
                      <li key={idx} className="file-rejection-list-item">
                        {formattedMessage}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        )}
    </Fragment>
  );
}

