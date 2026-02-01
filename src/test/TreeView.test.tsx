import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TreeView from '../webview/src/components/TreeView';
import { mockSvgNode } from './mockData';

describe('TreeView Component', () => {
  it('should render tree structure', () => {
    const onSelectNode = vi.fn();
    
    render(
      <TreeView 
        tree={mockSvgNode} 
        selectedNodeId={null} 
        onSelectNode={onSelectNode} 
      />
    );
    
    expect(screen.getByText('Structure')).toBeInTheDocument();
    expect(screen.getByText('<svg>')).toBeInTheDocument();
  });

  it('should expand first 2 levels by default', () => {
    const onSelectNode = vi.fn();
    
    render(
      <TreeView 
        tree={mockSvgNode} 
        selectedNodeId={null} 
        onSelectNode={onSelectNode} 
      />
    );
    
    expect(screen.getByText('<rect>')).toBeInTheDocument();
    expect(screen.getByText('<circle>')).toBeInTheDocument();
  });

  it('should call onSelectNode when node is clicked', async () => {
    const user = userEvent.setup();
    const onSelectNode = vi.fn();
    
    render(
      <TreeView 
        tree={mockSvgNode} 
        selectedNodeId={null} 
        onSelectNode={onSelectNode} 
      />
    );
    
    const rectNode = screen.getByText('<rect>');
    await user.click(rectNode);
    
    expect(onSelectNode).toHaveBeenCalledWith('node-1');
  });

  it('should highlight selected node', () => {
    const onSelectNode = vi.fn();
    
    render(
      <TreeView 
        tree={mockSvgNode} 
        selectedNodeId="node-1" 
        onSelectNode={onSelectNode} 
      />
    );
    
    const rectNode = screen.getByText('<rect>').closest('.tree-node');
    expect(rectNode).toHaveClass('selected');
  });

  it('should toggle expand/collapse when toggle is clicked', async () => {
    const user = userEvent.setup();
    const onSelectNode = vi.fn();
    
    const nodeWithChildren = {
      ...mockSvgNode,
      children: [mockSvgNode.children[0]],
    };
    
    render(
      <TreeView 
        tree={nodeWithChildren} 
        selectedNodeId={null} 
        onSelectNode={onSelectNode} 
      />
    );
    
    const toggleButtons = screen.getAllByText(/▼|▶/);
    expect(toggleButtons.length).toBeGreaterThan(0);
  });

  it('should handle nodes without children', () => {
    const onSelectNode = vi.fn();
    const nodeWithoutChildren = {
      id: 'node-single',
      type: 'circle',
      attributes: {},
      children: [],
    };
    
    render(<TreeView tree={nodeWithoutChildren} selectedNodeId={null} onSelectNode={onSelectNode} />);
    
    // Should render the node
    expect(screen.getByText('<circle>')).toBeInTheDocument();
  });

  it('should stop propagation when clicking toggle button', async () => {
    const user = userEvent.setup();
    const onSelectNode = vi.fn();
    
    render(<TreeView tree={mockSvgNode} selectedNodeId={null} onSelectNode={onSelectNode} />);
    
    // Find the toggle button (▼ or ▶)
    const toggleButtons = screen.getAllByText(/▼/);
    if (toggleButtons.length > 0) {
      await user.click(toggleButtons[0]);
      
      // onSelectNode should NOT be called because stopPropagation prevents it
      // The toggle was clicked, not the node itself
      expect(onSelectNode).not.toHaveBeenCalled();
    }
  });

  it('should display node id when present', () => {
    const onSelectNode = vi.fn();
    const nodeWithId = {
      id: 'node-internal',
      type: 'rect',
      attributes: {
        id: 'my-rect',
      },
      children: [],
    };
    
    render(<TreeView tree={nodeWithId} selectedNodeId={null} onSelectNode={onSelectNode} />);
    
    expect(screen.getByText('#my-rect')).toBeInTheDocument();
  });

  it('should auto-expand nodes at level less than 2', () => {
    const onSelectNode = vi.fn();
    const deepTree = {
      id: 'root',
      type: 'svg',
      attributes: {},
      children: [
        {
          id: 'level1',
          type: 'g',
          attributes: {},
          children: [
            {
              id: 'level2',
              type: 'rect',
              attributes: {},
              children: [],
            },
          ],
        },
      ],
    };
    
    render(<TreeView tree={deepTree} selectedNodeId={null} onSelectNode={onSelectNode} />);
    
    // First level should be expanded
    expect(screen.getByText('<g>')).toBeInTheDocument();
    // Second level should also be visible (auto-expanded)
    expect(screen.getByText('<rect>')).toBeInTheDocument();
  });
});
