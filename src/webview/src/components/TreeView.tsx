import { useState, useEffect } from 'react';
import { SvgNode } from '../../../shared/types';

interface TreeViewProps {
  tree: SvgNode;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

function TreeView({ tree, selectedNodeId, onSelectNode }: TreeViewProps) {
  return (
    <div className="tree-view" style={{ marginBottom: '16px' }}>
      <div style={{ fontSize: '11px', fontWeight: 600, marginBottom: '8px', textTransform: 'uppercase', color: 'var(--vscode-descriptionForeground)' }}>
        Structure
      </div>
      <TreeNode
        node={tree}
        level={0}
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
      />
    </div>
  );
}

interface TreeNodeProps {
  node: SvgNode;
  level: number;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

function TreeNode({ node, level, selectedNodeId, onSelectNode }: TreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasChildren = node.children.length > 0;
  const isSelected = node.id === selectedNodeId;

  // Auto-expand first 2 levels on mount
  useEffect(() => {
    if (level < 2) {
      setIsExpanded(true);
    }
  }, [level]);

  const indent = level * 16;

  return (
    <>
      <div
        className={`tree-node ${isSelected ? 'selected' : ''}`}
        style={{ paddingLeft: `${indent + 8}px` }}
        onClick={() => onSelectNode(node.id)}
      >
        <div className="tree-node-content">
          <span className="tree-toggle" onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}>
            {hasChildren ? (isExpanded ? '▼' : '▶') : ' '}
          </span>
          <span className="tree-type">&lt;{node.type}&gt;</span>
          {node.attributes.id && (
            <span className="tree-id">#{node.attributes.id}</span>
          )}
        </div>
      </div>
      {hasChildren && isExpanded && (
        <>
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              level={level + 1}
              selectedNodeId={selectedNodeId}
              onSelectNode={onSelectNode}
            />
          ))}
        </>
      )}
    </>
  );
}

export default TreeView;
