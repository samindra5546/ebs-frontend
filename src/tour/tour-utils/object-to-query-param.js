const objToQueryParam = (queryParam = {}) => {
  return Object.keys(queryParam)
    .map(
      (key) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(queryParam[key])}`
    )
    .join('&');
};

export default objToQueryParam;

