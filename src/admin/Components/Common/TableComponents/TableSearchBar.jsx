import React from "react";
import { AiOutlineCloseCircle } from "react-icons/ai";

const TableSearchBar = ({
  searchRef = null,
  searchParam = "",
  setSearchParam = () => {},
  setPage = () => {},
}) => {
  //search handler
  const searchHandler = () => {
    setPage(1);
    setSearchParam(searchRef.current.value);
  };

  const handleKeyDown = (event) => {
    if (event.keyCode === 13) {
      // Enter key code is 13
      searchHandler();
    }
  };

  const searchClearHandler = () => {
    setPage(1);
    setSearchParam("");
    searchRef.current.value = "";
  };

  return (
    <div className="col-lg-4 d-flex gap-2 justify-content-end">
      <div className="search-input">
        <input
          type="text"
          className="form-control"
          id="val-search"
          name="val-search"
          placeholder="Search"
          ref={searchRef}
          onKeyDown={handleKeyDown}
        />
        {Boolean(searchParam) && (
          <AiOutlineCloseCircle
            className="search-close"
            onClick={() => searchClearHandler()}
          />
        )}
      </div>
      <button className="btn btn-primary" onClick={() => searchHandler()}>
        Search
      </button>
    </div>
  );
};

export default TableSearchBar;
