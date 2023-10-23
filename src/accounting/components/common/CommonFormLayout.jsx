import React from "react";
import { Fragment } from "react";
import { AiOutlineClose } from "react-icons/ai";

const CommonFormLayout = ({ children, title, closebtn, reset}) => {
  return (
    <Fragment>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex">
              <h4 className="card-title">{title}</h4>
              <div className="">
                <div className="d-inline-flex text-center gap-2">
                  <button
                    type="button"
                    className="btn btn-danger d-inine-flex text-center p-2"
                    onClick={() => {
                      closebtn(); 
                      reset ? reset(): "";
                    }}
                  >
                    <AiOutlineClose className="p-1" size={25} color="#f0f0f0" />
                    Close
                  </button>
                </div>
              </div>
            </div>
            <div className="">
              <div className="">{children}</div>
              
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default CommonFormLayout;
