import React, { useState } from "react";
import ReactDOM from "react-dom";
import Tooltip from "rc-tooltip";
// import "./contextmenu.less";
// import "../../assets/index.less";
import Tree, { TreeNode } from "rc-tree";

const contains = (root, n) => {
  let node = n;
  while (node) {
    if (node === root) {
      return true;
    }
    node = node.parentNode;
  }
  return false;
};

const Demo = () => {
  const [selectedKeys, setSelectedKeys] = useState(["0-1", "0-1-1"]);

  const getContainer = () => {
    if (!this.cmContainer) {
      this.cmContainer = document.createElement("div");
      document.body.appendChild(this.cmContainer);
    }
    return this.cmContainer;
  };

  const renderCm = (info) => {
    if (this.toolTip) {
      ReactDOM.unmountComponentAtNode(this.cmContainer);
      this.toolTip = null;
    }
    this.toolTip = (
      <Tooltip
        trigger="click"
        placement="bottomRight"
        prefixCls="rc-tree-contextmenu"
        defaultVisible
        overlay={<h4>{info.node.props.title}</h4>}
      >
        <span />
      </Tooltip>
    );

    const container = this.getContainer();
    Object.assign(this.cmContainer.style, {
      position: "absolute",
      left: `${info.event.pageX}px`,
      top: `${info.event.pageY}px`,
    });

    ReactDOM.render(this.toolTip, container);
  };

  return (
    <div>
      <h2>right click contextmenu</h2>
      <Tree
        onRightClick={(info) => {
          console.log("right click", info);
          setSelectedKeys([info.node.props.eventKey]);
          renderCm(info);
        }}
        onSelect={(selectedKeys) => {
          setSelectedKeys(selectedKeys);
        }}
        selectedKeys={selectedKeys}
        multiple
        defaultExpandAll
        showLine
        showIcon={false}
      >
        <TreeNode title="parent 1" key="0-1">
          <TreeNode title="parent 1-0" key="0-1-1">
            <TreeNode title="leaf0" key="l0" isLeaf />
            <TreeNode title="leaf1" key="l1" isLeaf />
            <TreeNode title="leaf2" key="l2" isLeaf />
          </TreeNode>
          <TreeNode title="parent 1-1" key="1-1">
            <TreeNode title="leaf" key="l11" isLeaf />
          </TreeNode>
        </TreeNode>
      </Tree>
      <h2>hover popup contextmenu</h2>
      <Tree
        onMouseEnter={(info) => {
          console.log("enter", info);
          renderCm(info);
        }}
        onMouseLeave={(info) => {
          console.log("leave", info);
        }}
        onSelect={(selectedKeys) => {
          setSelectedKeys(selectedKeys);
        }}
        multiple
        defaultExpandAll
        showLine
      >
        <TreeNode title="parent 1" key="0-1">
          <TreeNode title="parent 1-0" key="0-1-1">
            <TreeNode title="leaf" key="100" isLeaf />
            <TreeNode title="leaf" key="101" />
          </TreeNode>
          <TreeNode title="parent 1-1" key="11">
            <TreeNode title="leaf" key="110" />
          </TreeNode>
        </TreeNode>
      </Tree>
    </div>
  );
};

export default Demo;
