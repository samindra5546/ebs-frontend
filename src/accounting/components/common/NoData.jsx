import React from 'react';
import { SearchLoader } from '../../assets';
import { Spinner } from 'react-bootstrap';

const NoData = ({ isLoading = false }) => {
  return (
    <div className="p-5 w-100 d-flex justify-content-center align-items-center ">
      {isLoading ? (
        <Spinner animation="border" role="status" variant="primary">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      ) : (
        <img
          className="img-fluid w-100 h-100"
          src={SearchLoader}
          alt="No Data Found !"
        />
      )}
    </div>
  );
};

export default NoData;

