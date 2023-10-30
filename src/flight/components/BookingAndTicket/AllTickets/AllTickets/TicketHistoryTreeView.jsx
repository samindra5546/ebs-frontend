import Tree from "rc-tree";
import React, { useState } from "react";
import { Dropdown } from "react-bootstrap";

const convertToTreeNode = (data = [], parentKey = 0) => {
  console.log(data);
  return data?.map((item, idx) => {
    const key = `${parentKey}-${item.parentId}-${item.bookingId}`;
    const node = {
      key,
      title: item.bookingInfo,
      isLeaf: item.bookingHistoryChild.length > 0 ? false : true,
    };

    if (item.bookingHistoryChild.length > 0) {
      node.children = convertToTreeNode(item.bookingHistoryChild);
      node.icon = <i className="fa-solid fa-folder-tree"></i>;
    } else {
      node.icon = <i className="fa-solid fa-arrow-right"></i>;
    }
    return node;
  });
};

const TicketHistoryTreeView = ({ treeData = {}, contextActions = [] }) => {
  const [pageX, setPageX] = useState(0);
  const [pageY, setPageY] = useState(0);
  const [menuNode, setMenuNode] = useState({});

  const treeDataNodes = convertToTreeNode(treeData?.bookingHistoryChild);
  console.log(treeDataNodes);

  const handleContextMenu = ({ event, node }) => {
    setPageX(event.clientX);
    setPageY(event.clientY);
    setMenuNode(node);
  };

  const rootNode = [
    {
      key: "0",
      title: treeData?.bookingInfo,
      isLeaf: false,
      expanded: true,
      children: treeDataNodes,
      icon: <i className="fa-solid fa-folder-tree"></i>,
    },
  ];

  return (
    <div className="tree-view">
      <Tree
        showLine={true}
        selectable={true}
        // defaultExpandedKeys={["0"]}
        defaultExpandAll={true}
        expandAction="click"
        treeData={rootNode}
        // onRightClick={handleContextMenu}
        selectedKeys={[menuNode?.key]}
      />

      {/* {!!contextActions?.length && (
        <Dropdown
          show={!!menuNode?.key}
          onToggle={() => setMenuNode({})}
          placement="bottom-end"
          className="tree-view__menu"
        >
          <Dropdown.Menu
            as="ul"
            style={{
              top: pageY,
              left: pageX,
              //
            }}
          >
            {contextActions?.map(
              ({ title = "", action = () => null, hideCheck = () => null }) => {
                return (
                  <Dropdown.Item
                    as="li"
                    key={title}
                    onClick={() => action(menuNode)}
                    className={`${hideCheck(menuNode) ? "d-none" : ""}`}
                  >
                    {title}
                  </Dropdown.Item>
                );
              },
            )}
          </Dropdown.Menu>
        </Dropdown>
      )} */}
    </div>
  );
};

export default TicketHistoryTreeView;
