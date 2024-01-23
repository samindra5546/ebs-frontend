import { Fragment, useMemo } from 'react';
import Dropzone from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { sizeOfFile } from '../utils/helperUtils';
import FormLabel from '../components/FormLabel';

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
                  accept={{
                    'image/jpeg': [],
                    'image/png': [],
                    'image/webp': [],
                    'image/svg': ['.svg']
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
                            className="btn btn-primary dropzone__selector__btn">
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

