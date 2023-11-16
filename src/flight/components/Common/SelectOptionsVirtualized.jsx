import React from "react";
import { FixedSizeList as List } from "react-window";

const height = 35;

// This is a custom component that renders a virtualized list of options.
const SelectOptionsVirtualized = ({ options, children, getValue }) => {
  const [value] = getValue();
  const initialOffset = options.indexOf(value) * height;

  return (
    <List
      height={200}
      itemCount={children.length}
      itemSize={height}
      initialScrollOffset={initialOffset}
    >
      {({ index, style }) => <div style={style}>{children[index]}</div>}
    </List>
  );
};

export default SelectOptionsVirtualized;
