import React from "react";
import { Button, ButtonGroup } from "react-bootstrap";

const DataTypeSwitcherBtn = ({ value = "", onChange = () => null }) => {
  return (
    <ButtonGroup className="data-type-switch-btn">
      <Button
        className={value === 1 ? "active" : ""}
        onClick={() => onChange(1)}
      >
        Ticket
      </Button>
      <Button
        className={value === 2 ? "active" : ""}
        onClick={() => onChange(2)}
      >
        GMV
      </Button>
    </ButtonGroup>
  );
};

export default DataTypeSwitcherBtn;
