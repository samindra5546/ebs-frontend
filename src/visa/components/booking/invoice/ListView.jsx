import React from 'react';

export const HTMLContent = ({ html }) => {
  return (
    <div
      className="dynamic-content-body"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

const ListView = ({ htmlContent, title }) => {
  return (
    <div className="my-4 px-4">
      <p
        style={{ backgroundColor: '#703e97', borderRadius: '10px' }}
        className="text-white px-4 py-1 ">
        {title}
      </p>
      <HTMLContent html={htmlContent} />
    </div>
  );
};

export default ListView;

