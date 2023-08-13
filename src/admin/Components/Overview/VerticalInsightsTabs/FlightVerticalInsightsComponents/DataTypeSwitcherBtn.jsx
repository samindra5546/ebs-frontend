import React from "react";
import { Button, ButtonGroup } from "react-bootstrap";

const DataTypeSwitcherBtn = () => {
  return (
    <ButtonGroup className="trip-type-chart-data-switch">
      <Button className="active">Ticket</Button>
      <Button>GMV</Button>
    </ButtonGroup>
  );
};

export default DataTypeSwitcherBtn;
