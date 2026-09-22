import React from 'react';
import { Button, Spinner } from 'react-bootstrap';
import CommonTooltip from './CommonTooltip';

const LoadingButton = ({
  isLoading,
  onClick,
  children,
  disable,
  text,
  placement,
  showChildrenWhileLoading = false
}) => {
  const loader = (
    <>
      <Spinner
        as="span"
        animation="border"
        size="sm"
        role="status"
        aria-hidden="true"
        className={showChildrenWhileLoading ? 'me-2' : ''}
      />
      <span className="visually-hidden">Loading...</span>
    </>
  );

  const content = isLoading ? (
    <>
      {loader}
      {showChildrenWhileLoading && children}
    </>
  ) : (
    children
  );

  return (
    <>
      {text ? (
        <CommonTooltip text={text} placement={placement}>
          <Button
            variant={disable ? 'danger' : 'primary'}
            disabled={isLoading ? isLoading : disable}
            onClick={onClick}
            className="btn btn-success d-inine-flex text-center p-2">
            {content}
          </Button>
        </CommonTooltip>
      ) : (
        <Button
          variant={disable ? 'danger' : 'primary'}
          disabled={isLoading ? isLoading : disable}
          onClick={onClick}
          className="btn btn-success d-inine-flex text-center"
          style={{ marginTop: '5px' }}>
          {content}
        </Button>
      )}
    </>
  );
};

export default LoadingButton;
