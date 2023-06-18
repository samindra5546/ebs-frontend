import React, { Fragment, useState } from "react";
import Tree, { TreeNode } from "rc-tree";
import Tooltip from "rc-tooltip";
import "rc-tree/assets/index.css";
import "rc-tooltip/assets/bootstrap_white.css";
import { Dropdown, DropdownButton } from "react-bootstrap";

const ReactTreeView = () => {
  const [menuId, setMenuId] = useState(false);
  const [pageX, setPageX] = useState(0);
  const [pageY, setPageY] = useState(0);
  const handleToggle = () => {
    setMenuId(!menuId);
  };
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

  const handleContextMenu = (event) => {
    console.log(event);
    setPageX(event.pageX);
    setPageY(event.pageY);
    setMenuId(true);
  };

  const onContextM = (info) => {
    console.log(info.event);
    return (
      <Tooltip
        placement="left"
        prefixCls="rc-tree-contextmenu"
        defaultVisible
        trigger={["contextMenu"]}
        overlay={<span>title</span>}
      >
        <span />
      </Tooltip>
    );
  };
  return (
    <div className="position-relative">
      <Tree
        className="myCls"
        showLine={true}
        selectable={false}
        defaultExpandAll={false}
        expandAction="click"
        treeData={treeData}
        icon={<i class="fa-solid fa-turn-down"></i>}
        onRightClick={handleContextMenu}
        onClick={(item) => console.log(item.target)}
        onContextMenu={handleContextMenu}
      />
      <Dropdown show={menuId} onToggle={handleToggle} placement="auto">
        <Dropdown.Menu
          style={{
            position: "absolute",
            top: `${pageY - 400}px`,
            left: `${pageX - 400}px`,
            backgroundColor: "#fff",
            border: "1px solid #ccc",
            boxShadow: "0px 0px 10px #ccc",
            zIndex: "9999",
          }}
        >
          <Dropdown.Item href="#/action-1">Action</Dropdown.Item>
          <Dropdown.Item href="#/action-2">Another action</Dropdown.Item>
          <Dropdown.Item href="#/action-3">Something else</Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
    </div>
  );
};

export default ReactTreeView;
