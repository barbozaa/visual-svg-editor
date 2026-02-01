import { useState, useEffect, useCallback, useMemo } from 'react';
import { EditorState, ExtensionMessage, WebviewMessage, SvgNode } from '../../shared/types';
import Inspector from './components/Inspector';
import Preview from './components/Preview';
import SourceEditor from './components/SourceEditor';
import TreeView from './components/TreeView';
import Toolbar from './components/Toolbar';

// VS Code API
declare const acquireVsCodeApi: () => {
  postMessage: (message: WebviewMessage) => void;
  getState: () => EditorState | undefined;
  setState: (state: EditorState) => void;
};

const vscode = acquireVsCodeApi();

// Helper functions - defined before component to be accessible
function findNode(tree: SvgNode, id: string): SvgNode | null {
  if (tree.id === id) return tree;
  for (const child of tree.children) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

function extractColors(tree: SvgNode): string[] {
  const colors = new Set<string>();

  function traverse(node: SvgNode) {
    ['fill', 'stroke', 'stop-color', 'color'].forEach((attr) => {
      const value = node.attributes[attr];
      if (value && value !== 'none' && value !== 'transparent') {
        colors.add(value);
      }
    });
    node.children.forEach(traverse);
  }

  traverse(tree);
  return Array.from(colors);
}

function App() {
  const [state, setState] = useState<EditorState>({
    svgTree: null,
    rawSvg: '',
    selectedNodeId: null,
    activeTab: 'inspector',
    colorPalette: [],
  });
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    // Notify extension that webview is ready
    vscode.postMessage({ type: 'ready' });

    // Listen for messages from extension
    const handleMessage = (event: MessageEvent<ExtensionMessage>) => {
      const message = event.data;

      switch (message.type) {
        case 'init':
        case 'update':
          setState((prev) => ({
            ...prev,
            svgTree: message.svgTree,
            rawSvg: message.rawSvg,
            colorPalette: extractColors(message.svgTree),
          }));
          break;

        case 'optimizeComplete':
          setState((prev) => ({
            ...prev,
            svgTree: message.svgTree,
            rawSvg: message.rawSvg,
            colorPalette: extractColors(message.svgTree),
          }));
          break;
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleSelectNode = useCallback((nodeId: string | null) => {
    setState((prev) => ({ ...prev, selectedNodeId: nodeId }));
  }, []);

  const handleUpdateAttribute = useCallback((nodeId: string, attribute: string, value: string) => {
    vscode.postMessage({
      type: 'updateAttribute',
      nodeId,
      attribute,
      value,
    });
  }, []);

  const handleUpdateSource = useCallback((rawSvg: string) => {
    vscode.postMessage({
      type: 'updateSource',
      rawSvg,
    });
  }, []);

  const handleOptimize = useCallback(() => {
    vscode.postMessage({ type: 'optimize' });
  }, []);

  const handleConvertToJSX = useCallback(() => {
    vscode.postMessage({ type: 'convertToJSX' });
  }, []);

  const handleTabChange = useCallback((tab: 'inspector' | 'source') => {
    setState((prev) => ({ ...prev, activeTab: tab }));
  }, []);

  const handleMouseDown = useCallback(() => {
    setIsResizing(true);
  }, []);


  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const newWidth = e.clientX;
      // Min: 200px, Max: 800px (matches CSS variables)
      if (newWidth >= 200 && newWidth <= 800) {
        setSidebarWidth(newWidth);
      }
    };

    const handleUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleUp);
      return () => {
        window.removeEventListener('mousemove', handleMove);
        window.removeEventListener('mouseup', handleUp);
      };
    }
  }, [isResizing]);

  const selectedNode = useMemo(
    () => state.svgTree && state.selectedNodeId ? findNode(state.svgTree, state.selectedNodeId) : null,
    [state.svgTree, state.selectedNodeId]
  );

  if (!state.svgTree) {
    return <div className="loading">Loading SVG...</div>;
  }

  return (
    <div className="editor-container">
      {/* Left Sidebar */}
      <div className="sidebar" style={{ width: `${sidebarWidth}px` }}>
        <div className="tabs">
          <button
            className={`tab ${state.activeTab === 'inspector' ? 'active' : ''}`}
            onClick={() => handleTabChange('inspector')}
          >
            Inspector
          </button>
          <button
            className={`tab ${state.activeTab === 'source' ? 'active' : ''}`}
            onClick={() => handleTabChange('source')}
          >
            Source
          </button>
        </div>

        <div className="tab-content">
          {state.activeTab === 'inspector' ? (
            <>
              <TreeView
                tree={state.svgTree}
                selectedNodeId={state.selectedNodeId}
                onSelectNode={handleSelectNode}
              />
              <Inspector
                node={selectedNode}
                colorPalette={state.colorPalette}
                onUpdateAttribute={handleUpdateAttribute}
              />
            </>
          ) : (
            <SourceEditor
              rawSvg={state.rawSvg}
              onUpdateSource={handleUpdateSource}
            />
          )}
        </div>
      </div>

      {/* Resizer */}
      <div
        className={`resizer ${isResizing ? 'resizing' : ''}`}
        onMouseDown={handleMouseDown}
      />

      {/* Right Preview Panel */}
      <div className="preview-panel">
        <Toolbar
          onOptimize={handleOptimize}
          onConvertToJSX={handleConvertToJSX}
        />
        <Preview
          rawSvg={state.rawSvg}
          svgTree={state.svgTree}
          selectedNodeId={state.selectedNodeId}
          onSelectNode={handleSelectNode}
        />
      </div>
    </div>
  );
}

export default App;
