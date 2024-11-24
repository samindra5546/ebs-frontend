import { Fragment } from 'react';

export default function FileRejectionList({ fileRejections }) {
  return (
    <Fragment>
      {fileRejections &&
        Array.isArray(fileRejections) &&
        !!fileRejections?.length && (
          <ul className="file-rejection-list">
            {fileRejections.map(({ file, errors }, index) => (
              <li className="file-rejection-list-item" key={index}>
                {file.path} - {file.size} bytes
                <ul className="file-rejection-list">
                  {errors.map((e, idx) => (
                    <li key={idx} className="file-rejection-list-item">
                      {e.message}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
    </Fragment>
  );
}

