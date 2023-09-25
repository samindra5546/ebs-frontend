import React from 'react';
import { Button, Spinner } from 'react-bootstrap';

const LoadingButton = ({ isLoading, onClick, children ,disable }) => {
  return (
    <Button variant={disable ? "danger" : "primary"}  disabled={isLoading ? isLoading : disable} onClick={onClick} 
    className="btn btn-primary d-inine-flex text-center p-2"
    >
      {isLoading ? (
        <>
          <Spinner
            as="span"
            animation="border"
            size="sm"
            role="status"
            aria-hidden="true"
          />
          <span className="visually-hidden">Loading...</span>
        </>
      ) : (
        children
      )}
    </Button>
  );
};

export default LoadingButton;
