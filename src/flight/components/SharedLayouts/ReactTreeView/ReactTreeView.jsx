import Tree from 'rc-tree';
import React, { useEffect, useState } from 'react';
import { Dropdown, Modal } from 'react-bootstrap';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';

const ReactTreeView = ({ treeData = [], contextActions = [] }) => {
  const [pageX, setPageX] = useState(0);
  const [pageY, setPageY] = useState(0);
  const [menuNode, setMenuNode] = useState({});
  const [height, setHeight] = useState(window.innerHeight);
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  useEffect(() => {
    const handleResize = () => {
      setHeight(window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleContextMenu = ({ event, node }) => {
    const { clientX, clientY } = event || {};
    const sortedHeight = height - clientY;

    const visibleActionList = contextActions?.filter(
      (ac) => ac?.hideCheck(node) === false
    );

    switch (visibleActionList?.length) {
      case 1:
        sortedHeight > 35 ? setPageY(clientY) : setPageY(clientY - 38);
        break;
      case 2:
        sortedHeight > 75 ? setPageY(clientY) : setPageY(clientY - 78);
        break;
      case 3:
        sortedHeight > 100 ? setPageY(clientY) : setPageY(clientY - 102);
        break;
      default:
        setPageY(clientY - 105);
        break;
    }

    setPageX(clientX);
    setMenuNode(node);
    handleShow();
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

      <Modal
        show={show}
        onHide={handleClose}
        animation={false}
        backdropClassName="opacity-10">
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
              }}>
              {contextActions?.map(
                ({
                  title = '',
                  action = () => null,
                  hideCheck = () => null,
                  permissionCode
                }) => {
                  return (
                    <PermissionWrapper
                      componentCode={permissionCode}
                      key={title}>
                      <Dropdown.Item
                        as="li"
                        key={title}
                        onClick={() => {
                          action(menuNode);
                          handleClose();
                        }}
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
      </Modal>
    </div>
  );
};

export default ReactTreeView;
