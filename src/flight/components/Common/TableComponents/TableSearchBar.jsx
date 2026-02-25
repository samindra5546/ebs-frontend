import React, { useRef } from 'react';
import { AiOutlineCloseCircle } from 'react-icons/ai';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';

const TableSearchBar = ({ placeholderText = 'Search' }) => {
  const searchRef = useRef(null);
  const { searchParam, setSearch } = useUrlPagination();

  //search handler
  const searchHandler = () => {
    setSearch(searchRef?.current?.value ?? '');
  };

  const handleKeyDown = (event) => {
    if (event.keyCode === 13) {
      // Enter key code is 13
      searchHandler();
    }
  };

  const searchClearHandler = () => {
    setSearch('');
    searchRef.current.value = '';
  };

  return (
    <div className="d-flex gap-2 justify-content-end">
      <div className={`search-input ${searchParam ? 'has-close' : ''}`}>
        <input
          type="text"
          className="form-control"
          id="val-search"
          name="val-search"
          placeholder={placeholderText}
          defaultValue={searchParam}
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
      <button
        id="table-search-btn"
        className="btn btn-success px-3"
        onClick={() => searchHandler()}>
        Search
      </button>
    </div>
  );
};

export default TableSearchBar;
