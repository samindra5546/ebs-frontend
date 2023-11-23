import React, { useEffect, useState } from 'react';
import { Accordion } from 'react-bootstrap';

const FormContainerAccordion = ({ title, children, id }) => {
  const [activeKey, setActiveKey] = useState('');
  useEffect(() => {
    if (id) {
      setActiveKey('0');
    } else {
      setActiveKey(null);
    }
  }, [id]);

  return (
    <div className="card">
      <div className="card-body p-3">
        <Accordion>
          <Accordion.Item eventKey="0" className="m-0">
            <Accordion.Header>
              <h4 className="m-0 ">{title}</h4>
            </Accordion.Header>
            <Accordion.Body>{children}</Accordion.Body>
          </Accordion.Item>
        </Accordion>
      </div>
    </div>
  );
};

export default FormContainerAccordion;
