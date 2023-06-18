import Tree from "rc-tree";
import React, { useState } from "react";
import { Dropdown } from "react-bootstrap";

const ReactTreeView = ({ data = [], contextActions = [] }) => {
  const [menuId, setMenuId] = useState(false);
  const [pageX, setPageX] = useState(0);
  const [pageY, setPageY] = useState(0);

  const handleContextMenu = ({ event, node }) => {
    setPageX(event.clientX);
    setPageY(event.clientY);
    setMenuId(node?.key);
  };

  const convertToTreeNode = (data = []) => {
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

  const treeData = convertToTreeNode(data) ?? [];

  return (
    <div className="tree-view">
      <Tree
        // className="myCls"
        showLine={true}
        selectable={true}
        defaultExpandedKeys={[treeData[0]?.key]}
        expandAction="click"
        treeData={treeData}
        onRightClick={handleContextMenu}
        selectedKeys={[menuId]}
      />
      {!!contextActions?.length && (
        <Dropdown
          show={!!menuId}
          onToggle={() => setMenuId(false)}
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
            {contextActions?.map((item) => {
              return (
                <Dropdown.Item
                  as="li"
                  href="#/action-1"
                  key={item?.title}
                  onClick={() => item?.action(menuId)}
                >
                  {item?.title}
                </Dropdown.Item>
              );
            })}
          </Dropdown.Menu>
        </Dropdown>
      )}
    </div>
  );
};

export default ReactTreeView;
