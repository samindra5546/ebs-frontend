import React from 'react';

const ListView = ({ data, title }) => {
  return (
    <div className="my-4 px-4">
      <p
        style={{ backgroundColor: '#703e97', borderRadius: '10px' }}
        className="text-white px-4 py-1 ">
        {title}
      </p>
      {data}
    </div>
  );
};

export default ListView;

