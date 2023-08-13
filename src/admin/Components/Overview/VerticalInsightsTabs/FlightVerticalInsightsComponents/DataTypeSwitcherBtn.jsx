import React, { useState } from "react";
import { Button, ButtonGroup } from "react-bootstrap";

const DataTypeSwitcherBtn = () => {
  const [active, setActive] = useState(1);

  return (
    <ButtonGroup className="data-type-switch-btn">
      <Button
        className={active === 1 ? "active" : ""}
        onClick={() => setActive(1)}
      >
        Ticket
      </Button>
      <Button
        className={active === 2 ? "active" : ""}
        onClick={() => setActive(2)}
      >
        GMV
      </Button>
    </ButtonGroup>
  );
};

export default DataTypeSwitcherBtn;
