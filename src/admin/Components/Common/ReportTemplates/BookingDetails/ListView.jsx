import React from 'react';

const ListView = ({ title, list }) => {
    return (
        <div className='my-4 px-4'>
            <p style={{ backgroundColor: "#703e97", borderRadius: "10px" }} className='text-white px-4 py-1 '>{title}</p>
            <div>
                {
                    list.map((listItem, index) => (
                        <p key={index} style={{ lineHeight: 1, marginBottom: "5px" }}>
                            <span className='fs-5'>{`> `}</span>
                            <span className='px-2' style={{ lineHeight: 0 }}>{listItem}</span>
                        </p>
                    ))
                }
            </div>
        </div>
    );
};
export default ListView