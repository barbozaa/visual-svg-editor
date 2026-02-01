import { parse, INode } from 'svgson';
import { SvgNode } from '../shared/types';

let nodeCounter = 0;

/**
 * Generate a unique ID for a node
 */
function generateId(): string {
  return `node-${nodeCounter++}`;
}

/**
 * Convert svgson INode to our domain model
 */
function convertNode(node: INode): SvgNode {
  return {
    id: generateId(),
    type: node.name,
    attributes: node.attributes,
    children: node.children.map(convertNode),
    textContent: node.type === 'text' ? node.value : undefined,
  };
}

/**
 * Parse SVG string into our domain model
 */
export async function parseSvg(svgContent: string): Promise<SvgNode> {
  nodeCounter = 0; // Reset counter for consistent IDs
  const parsed = await parse(svgContent, {
    transformNode: (node) => node, // Pass-through, we'll transform later
  });
  return convertNode(parsed);
}

/**
 * Convert our domain model back to SVG string
 */
export function stringifySvg(node: SvgNode, indent = 0): string {
  const indentStr = '  '.repeat(indent);
  
  // Handle text nodes
  if (node.textContent !== undefined) {
    return node.textContent;
  }
  
  // Build opening tag
  const attrs = Object.entries(node.attributes)
    .map(([key, value]) => `${key}="${escapeXml(value)}"`)
    .join(' ');
  
  const openTag = attrs 
    ? `${indentStr}<${node.type} ${attrs}>`
    : `${indentStr}<${node.type}>`;
  
  // Self-closing tags
  if (node.children.length === 0 && !node.textContent) {
    return attrs
      ? `${indentStr}<${node.type} ${attrs}/>`
      : `${indentStr}<${node.type}/>`;
  }
  
  // Recursively stringify children
  const childrenStr = node.children
    .map(child => stringifySvg(child, indent + 1))
    .join('\n');
  
  const closeTag = `${indentStr}</${node.type}>`;
  
  return `${openTag}\n${childrenStr}\n${closeTag}`;
}

/**
 * Find a node by ID in the tree
 */
export function findNodeById(tree: SvgNode, id: string): SvgNode | null {
  if (tree.id === id) {
    return tree;
  }
  
  for (const child of tree.children) {
    const found = findNodeById(child, id);
    if (found) {
      return found;
    }
  }
  
  return null;
}

/**
 * Update a node's attribute
 */
export function updateNodeAttribute(
  tree: SvgNode,
  nodeId: string,
  attribute: string,
  value: string
): SvgNode {
  if (tree.id === nodeId) {
    return {
      ...tree,
      attributes: {
        ...tree.attributes,
        [attribute]: value,
      },
    };
  }
  
  return {
    ...tree,
    children: tree.children.map(child =>
      updateNodeAttribute(child, nodeId, attribute, value)
    ),
  };
}

/**
 * Delete a node by ID
 */
export function deleteNode(tree: SvgNode, nodeId: string): SvgNode {
  return {
    ...tree,
    children: tree.children
      .filter(child => child.id !== nodeId)
      .map(child => deleteNode(child, nodeId)),
  };
}

/**
 * Extract all colors from the SVG tree
 */
export function extractColors(tree: SvgNode): string[] {
  const colors = new Set<string>();
  
  function traverse(node: SvgNode) {
    // Check common color attributes
    ['fill', 'stroke', 'stop-color', 'color'].forEach(attr => {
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

/**
 * Escape XML special characters
 */
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
