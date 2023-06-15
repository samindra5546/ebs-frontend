import React, { useState } from "react";
import Tree, { TreeNode } from "rc-tree";
import "rc-tree/assets/index.css";

const ReactTreeView = () => {
  const [treeData, setTreeData] = useState([
    {
      key: "0-0",
      title: "Root",
      isLeaf: false,
      children: [
        {
          key: "0-0-1",
          title: "Suppliers",
          children: [
            { key: "0-0-0-1", title: "Supplier" },
            {
              key: "0-0-0-3",
              title: "Organization",
              isLeaf: false,
              children: [{ key: "0-0-0-3-1", title: "Organization" }],
            },
          ],
        },
        {
          key: "0-0-2",
          title: "Promotional",
          children: [{ key: "0-0-0-2", title: "Campaign" }],
        },
        {
          key: "0-0-3",
          title: "Configuration",
          children: [
            {
              key: "0-0-1-0",
              title: "Role",
            },
          ],
        },
      ],
    },
  ]);
  return (
    <Tree
      className="myCls"
      showLine={true}
      selectable={false}
      defaultExpandAll={false}
      treeData={treeData}
      //   selectedKeys={}
      //   showIcon={true}
      icon={<i class="fa-solid fa-turn-down"></i>}
      onRightClick={(item) => console.log(item.node)}
      onSelect={() => console.log("select")}
      onActiveChange={(key) => console.log("Active:", key)}
      onClick={(item) => console.log(item)}
    />
  );
};

export default ReactTreeView;
