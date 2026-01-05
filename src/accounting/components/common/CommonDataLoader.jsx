import React from 'react';
import { SearchLoader, AnimatedSearchLoader } from '../../assets';

const CommonDataLoader = ({ isSearching = false }) => {
  return (
    <div
      style={{
        width: '100%',
        height: 'auto',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
      {
        <img
          src={isSearching ? AnimatedSearchLoader : SearchLoader}
          alt="Loading..."
        />
      }
    </div>
  );
};

export default CommonDataLoader;

