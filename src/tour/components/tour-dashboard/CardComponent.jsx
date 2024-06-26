import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export const CardComponent = ({
  name,
  tourCount,
  hajjCount,
  tourLink,
  hajjLink
}) => {
  const navigate = useNavigate();

  return (
    <div className="card p-4" style={{ borderRadius: '30px' }}>
      <h3>{name}</h3>
      <div className="row">
        <div className="col-5 mt-2">
          <div
            onClick={() =>
              navigate(`${tourLink.url}`, {
                state: {
                  isHajj: false
                }
              })
            }
            style={
              !tourLink.isActive
                ? { cursor: 'not-allowed' }
                : { cursor: 'pointer' }
            }>
            <h4 className="mb-0">Tour</h4>
            <h3 className="p-0">
              <u>{tourCount}</u>
            </h3>
          </div>
        </div>

        {hajjLink.isActive && (
          <>
            <div className="col-2">
              <hr width="2" style={{ height: '50px' }} />
            </div>

            <div className="col-5 mt-2">
              <div
                onClick={() =>
                  navigate(`${hajjLink.url}`, {
                    state: {
                      isHajj: true
                    }
                  })
                }
                // to={hajjLink.isActive ? hajjLink.url : '#'}
                style={
                  !hajjLink.isActive
                    ? { cursor: 'not-allowed' }
                    : { cursor: 'pointer' }
                }>
                <h4 className="mb-0">Hajj/Umrah</h4>
                <h3 className="p-0">
                  <u>{hajjCount}</u>
                </h3>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
