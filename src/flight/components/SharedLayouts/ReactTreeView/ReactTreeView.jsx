import Tree from 'rc-tree';
import React, { useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';

const ReactTreeView = ({ treeData = [], contextActions = [] }) => {
  const [pageX, setPageX] = useState(0);
  const [pageY, setPageY] = useState(0);
  const [menuNode, setMenuNode] = useState({});

  const handleContextMenu = ({ event, node }) => {
    setPageX(event.clientX);
    setPageY(event.clientY);
    setMenuNode(node);
  };

  const rootNode = [
    {
      key: '0',
      title: 'Root',
      isLeaf: false,
      expanded: true,
      children: treeData,
      icon: <i className="fa-solid fa-folder-tree"></i>
    }
  ];

  return (
    <div className="tree-view">
      <Tree
        showLine={true}
        selectable={true}
        defaultExpandedKeys={['0']}
        expandAction="click"
        treeData={rootNode}
        onRightClick={handleContextMenu}
        selectedKeys={[menuNode?.key]}
      />

      {!!contextActions?.length && (
        <Dropdown
          show={!!menuNode?.key}
          onToggle={() => setMenuNode({})}
          placement="bottom-end"
          className="tree-view__menu">
          <Dropdown.Menu
            as="ul"
            style={{
              top: pageY,
              left: pageX
              //
            }}>
            {contextActions?.map(
              ({
                title = '',
                action = () => null,
                hideCheck = () => null,
                permissionCode
              }) => {
                return (
                  <PermissionWrapper componentCode={permissionCode} key={title}>
                    <Dropdown.Item
                      as="li"
                      onClick={() => action(menuNode)}
                      className={`${hideCheck(menuNode) ? 'd-none' : ''}`}>
                      {title}
                    </Dropdown.Item>
                  </PermissionWrapper>
                );
              }
            )}
          </Dropdown.Menu>
        </Dropdown>
      )}
    </div>
  );
};

export default ReactTreeView;
