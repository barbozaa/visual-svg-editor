/**
 * Core domain model for SVG nodes
 * Decouples the UI from the parser output for better performance and flexibility
 */

export interface SvgNode {
  /** Unique identifier for this node */
  id: string;
  
  /** SVG element type (svg, path, rect, circle, g, etc.) */
  type: string;
  
  /** All attributes as key-value pairs */
  attributes: Record<string, string>;
  
  /** Child nodes */
  children: SvgNode[];
  
  /** Optional text content for text nodes */
  textContent?: string;
}

/**
 * Messages sent from extension to webview
 */
export type ExtensionMessage =
  | { type: 'init'; svgTree: SvgNode; rawSvg: string }
  | { type: 'update'; svgTree: SvgNode; rawSvg: string }
  | { type: 'optimizeComplete'; svgTree: SvgNode; rawSvg: string; savings: number };

/**
 * Messages sent from webview to extension
 */
export type WebviewMessage =
  | { type: 'ready' }
  | { type: 'updateAttribute'; nodeId: string; attribute: string; value: string }
  | { type: 'deleteNode'; nodeId: string }
  | { type: 'optimize' }
  | { type: 'convertToJSX' }
  | { type: 'updateSource'; rawSvg: string };

/**
 * UI state for the webview
 */
export interface EditorState {
  svgTree: SvgNode | null;
  rawSvg: string;
  selectedNodeId: string | null;
  activeTab: 'inspector' | 'source';
  colorPalette: string[];
}
