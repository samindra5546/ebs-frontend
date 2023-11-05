import React from "react";
import { Pagination } from "react-bootstrap";

const CustomPagination = ({ page, setPage, previous, next, pagination }) => {
  return (
    <Pagination size="sm" className="m-0">
      <Pagination.Prev
        disabled={!previous}
        className=""
        onClick={() => setPage((prev) => prev - 1)}
      />

      {new Array(pagination).fill(null)?.map((_, index) => (
        <Pagination.Item
          active={index + 1 === page}
          key={index + 1}
          onClick={() => setPage(index + 1)}
        >
          {index + 1}
        </Pagination.Item>
      ))}

      <Pagination.Next
        disabled={!next}
        onClick={() => setPage((prev) => prev + 1)}
      />
    </Pagination>
  );
};

export default CustomPagination;
