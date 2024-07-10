import { useEffect, useState } from 'react';

const useIsSearching = (searchParams) => {
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (Object.keys(searchParams).some((item) => searchParams[item])) {
      setIsSearching(true);
    } else {
      setIsSearching(false);
    }
  }, [isSearching, searchParams]);

  return isSearching;
};

export default useIsSearching;
