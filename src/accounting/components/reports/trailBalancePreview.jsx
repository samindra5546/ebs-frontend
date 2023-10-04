import React from "react";
import { useLocation } from "react-router-dom";

const TrailBalancePreview = () => {
  const location = useLocation();
  // Access search parameters from the location object
  const searchParams = new URLSearchParams(location.search);
  const queryParams = {};
  for (const [key, value] of searchParams.entries()) {
    queryParams[key] = value;
  }

  console.log(searchParams, "0000000000000000000");
  return <div>trailBalancePreview</div>;
};

export default TrailBalancePreview;
