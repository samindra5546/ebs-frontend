import PropTypes from 'prop-types';
import { Fragment, useMemo } from 'react';
import Dropzone from 'react-dropzone';
import { Controller } from 'react-hook-form';
import FormLabel from '../components/FormLabel';
import { sizeOfFile } from '../utils/helperUtils';

/**
 * CustomFileUpload Component - A customizable file upload component using Dropzone.
 *
 * @component
 * @example
 * // Example usage:
 * <CustomFileUpload
 *   control={controlInstance}
 *   name="image"
 *   hideLabel={false}
 *   label="Upload Image"
 *   inlineLabel={true}
 *   height={200}
 *   btnText="Choose image"
 *   selectorContent="Click or drag an image file here"
 *   maxWidth="auto"
 *   aspectRatioInfo="16/9"
 *   isRequired={false}
 *   isDisableIndex={false}
 *   trigger={handleTrigger}
 *   position="4/8"
 *   separator="between"
 * />
 *
 * @param {Object} props - The properties of the CustomFileUpload component.
 * @param {import('react-hook-form').Control} props.control - React Hook Form control instance.
 * @param {string} props.name - The name of the input field.
 * @param {boolean} [props.hideLabel=false] - Whether to hide the label.
 * @param {string} [props.label=''] - The label for the input field.
 * @param {boolean} [props.inlineLabel=true] - Whether the label should be displayed inline.
 * @param {number} [props.height=200] - Height of the file dropzone area.
 * @param {string} [props.btnText='Choose image'] - Text for the upload button.
 * @param {string|React.ReactNode} [props.selectorContent] - Content to be displayed in the dropzone when no file is selected.
 * @param {string} [props.maxWidth='auto'] - Maximum width of the file dropzone area.
 * @param {string} [props.aspectRatioInfo] - Aspect ratio of the file dropzone area.
 * @param {boolean} [props.isRequired=false] - Whether the input is required.
 * @param {boolean} [props.isDisableIndex=false] - Whether to disable the index.
 * @param {Function} [props.trigger=() => {}] - Trigger function to be called on file changes.
 * @param {Separator}   [props.separator='between'] - Separator between label and field.
 *
 * - The separator value for justifying content.
 *
 * - Possible values are: 'start', 'center', 'end', 'between', or 'around'.
 *
 * Example:
 * ```js
 * separator="start"
 * // This means justify-content-start
 * ```
 * @param {string}   [props.position='4/8'] - Position of the component (columns).
 *
 * - The position prop specifies the number of columns for label and input field,
 *   formatted as 'label-columns/input-columns'.
 *
 * - Default value is '4/8', meaning 4 columns for the label and 8 columns for the input field.
 *
 * Example:
 * ```js
 * position="3/9"
 * // This means 3 columns for the label and 9 columns for the input field.
 * ```
 *
 * @returns {JSX.Element} - React component representing the CustomFileUpload.
 */

const CustomFileUpload = ({
  control,
  name,
  hideLabel,
  label = '',
  inlineLabel = true,
  height = 200,
  btnText = 'Choose image',
  selectorContent,
  maxWidth = 'auto',
  aspectRatioInfo,
  isRequired = false,
  isDisableIndex = false,
  trigger = () => {},
  position = '4/8', // 4 columns for label & 8 columns for field
  separator = 'between'
}) => {
  const selectorConditions = {};
  if (isDisableIndex) {
    selectorConditions.style = { zIndex: 0 };
  }

  const positionValue = useMemo(() => {
    const arr = position?.split('/');
    if (arr.length != 2) {
      arr[1] = 12 - Number(arr[0]);
    }
    return arr;
  }, [position]);
  return (
    <div className={`row justify-content-${separator}`}>
      {!hideLabel && (
        <div
          className={inlineLabel ? `col-lg-${positionValue[0]}` : 'col-lg-12'}>
          <FormLabel title={label} id={name} required={isRequired} />
        </div>
      )}
      <div
        className={
          inlineLabel && !hideLabel ? `col-lg-${positionValue[1]}` : 'col-lg-12'
        }>
        <Controller
          control={control}
          name={name}
          render={({ field: { onChange, value }, fieldState: { error } }) => {
            return (
              <Fragment>
                <Dropzone
                  onDrop={(files) => {
                    onChange(files[0]);
                    trigger(name);
                  }}
                  noClick
                  // Project-wide allowlist: svg/webp removed - an SVG is XML
                  // that can carry <script>, so serving a user-uploaded one
                  // back from our own domain is a stored-XSS vector.
                  // See src/constants/allowedFileTypes.js.
                  accept={{
                    'image/jpeg': ['.jpeg', '.jpg'],
                    'image/png': ['.png']
                  }}>
                  {({ getRootProps, getInputProps, open }) => (
                    <div
                      {...getRootProps({
                        className: 'dropzone col-lg-10',
                        style: {
                          aspectRatio: aspectRatioInfo,
                          width: '100%',
                          maxWidth,
                          height
                        }
                      })}>
                      <input {...getInputProps()} />
                      {!value ? (
                        <div
                          className="dropzone__selector px-5 text-center"
                          {...selectorConditions}>
                          {selectorContent &&
                          typeof selectorContent === 'string' ? (
                            <p className="text-primary">{selectorContent}</p>
                          ) : (
                            selectorContent
                          )}
                          <button
                            type="button"
                            onClick={open}
                            className="btn btn-success dropzone__selector__btn">
                            {btnText}
                          </button>
                        </div>
                      ) : (
                        <div className="dropzone__preview">
                          <img
                            src={
                              typeof value === 'string'
                                ? value
                                : URL.createObjectURL(value)
                            }
                            alt={name}
                            style={{
                              aspectRatio: aspectRatioInfo
                            }}
                          />
                          <button
                            className="dropzone__preview__remove"
                            onClick={() => {
                              onChange(null);
                              trigger(name);
                            }}>
                            <i className="material-icons">close</i>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </Dropzone>
                {!!value && typeof value !== 'string' && (
                  <p className="m-0 fs-12">
                    {value?.name} ({sizeOfFile(value?.size)})
                  </p>
                )}
                {!!error && <p className="text-danger m-0">{error?.message}</p>}
              </Fragment>
            );
          }}
        />
      </div>
    </div>
  );
};

export default CustomFileUpload;

// prettier-ignore
CustomFileUpload.propTypes = {
  control        : PropTypes.object.isRequired, // or PropTypes.instanceOf(Control)
  name           : PropTypes.string.isRequired,
  hideLabel      : PropTypes.bool,
  label          : PropTypes.string,
  inlineLabel    : PropTypes.bool,
  height         : PropTypes.number,
  btnText        : PropTypes.string,
  selectorContent: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
  maxWidth       : PropTypes.string,
  aspectRatioInfo: PropTypes.string,
  isRequired     : PropTypes.bool,
  isDisableIndex : PropTypes.bool,
  trigger        : PropTypes.func,
  position       : PropTypes.string,
  separator      : PropTypes.oneOf(['start', 'center', 'end', 'between', 'around']),
};

