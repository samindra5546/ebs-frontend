import Tree from "rc-tree";
import React, { useState } from "react";
import { Dropdown } from "react-bootstrap";

const ReactTreeView = ({ data = [] }) => {
  const [menuId, setMenuId] = useState(false);
  const [pageX, setPageX] = useState(0);
  const [pageY, setPageY] = useState(0);

  // const [treeData, setTreeData] = useState([
  //   {
  //     key: "0-0",
  //     title: "Root",
  //     isLeaf: false,
  //     children: [
  //       {
  //         key: "0-0-1",
  //         title: "Suppliers",
  //         children: [
  //           { key: "0-0-0-1", title: "Supplier" },
  //           {
  //             key: "0-0-0-3",
  //             title: "Organization",
  //             isLeaf: false,
  //             children: [{ key: "0-0-0-3-1", title: "Organization" }],
  //           },
  //         ],
  //       },
  //       {
  //         key: "0-0-2",
  //         title: "Promotional",
  //         children: [{ key: "0-0-0-2", title: "Campaign" }],
  //       },
  //       {
  //         key: "0-0-3",
  //         title: "Configuration",
  //         children: [
  //           {
  //             key: "0-0-1-0",
  //             title: "Role",
  //           },
  //         ],
  //       },
  //     ],
  //   },
  // ]);

  const handleContextMenu = ({ event, node }) => {
    setPageX(event.clientX);
    setPageY(event.clientY);
    setMenuId(node?.key);
  };

  const convertToTreeNode = (data) => {
    return data?.map((item) => {
      const node = {
        key: item.menuId,
        title: item.menuText,
        isLeaf: item?.isLeaf,
      };
      if (item?.children?.length > 0) {
        node.children = convertToTreeNode(item.children);
        node.icon = <i className="fa-solid fa-folder-tree"></i>;
      } else {
        node.icon = <i className="fa-solid fa-arrow-right"></i>;
      }
      return node;
    });
  };

  const treeData = convertToTreeNode(data);

  return (
    <div className="tree-view">
      <Tree
        // className="myCls"
        showLine={true}
        selectable={true}
        // defaultExpandedKeys={[treeData[0]?.key]}
        expandAction="click"
        treeData={treeData}
        onRightClick={handleContextMenu}
        selectedKeys={[menuId]}
      />
      <Dropdown
        show={!!menuId}
        onToggle={() => setMenuId(false)}
        placement="bottom-end"
        className={`tree-view__menu`}
      >
        <Dropdown.Menu
          as="ul"
          style={{
            top: pageY,
            left: pageX,
            //
          }}
        >
          <Dropdown.Item as="li" href="#/action-1">
            Add
          </Dropdown.Item>
          <Dropdown.Item as="li" href="#/action-1">
            Edit
          </Dropdown.Item>
          <Dropdown.Item as="li" href="#/action-1">
            Delete
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
    </div>
  );
};

export default ReactTreeView;
