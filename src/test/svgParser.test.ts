import { describe, it, expect } from 'vitest';
import { parseSvg, stringifySvg, updateNodeAttribute, findNodeById, deleteNode, extractColors } from '../extension/svgParser';

describe('SVG Parser', () => {
  const simpleSvg = '<svg><rect width="100" height="100" fill="#ff0000"/></svg>';

  describe('parseSvg', () => {
    it('should parse valid SVG string', async () => {
      const result = await parseSvg(simpleSvg);
      
      expect(result.type).toBe('svg');
      expect(result.children).toHaveLength(1);
      expect(result.children[0].type).toBe('rect');
    });

    it('should assign unique IDs to nodes', async () => {
      const result = await parseSvg(simpleSvg);
      
      expect(result.id).toBeDefined();
      expect(result.children[0].id).toBeDefined();
      expect(result.id).not.toBe(result.children[0].id);
    });

    it('should parse attributes correctly', async () => {
      const result = await parseSvg(simpleSvg);
      const rect = result.children[0];
      
      expect(rect.attributes.width).toBe('100');
      expect(rect.attributes.height).toBe('100');
      expect(rect.attributes.fill).toBe('#ff0000');
    });

    it('should handle text nodes with textContent', async () => {
      const svgWithText = '<svg><text>Hello World</text></svg>';
      const result = await parseSvg(svgWithText);
      
      // svgson creates a child text node inside the <text> element
      expect(result.children[0].type).toBe('text');
      expect(result.children[0].children).toHaveLength(1);
      expect(result.children[0].children[0].textContent).toBe('Hello World');
    });

    it('should handle non-text nodes without textContent', async () => {
      const result = await parseSvg(simpleSvg);
      
      expect(result.children[0].type).toBe('rect');
      expect(result.children[0].textContent).toBeUndefined();
    });
  });

  describe('stringifySvg', () => {
    it('should convert node back to SVG string', async () => {
      const node = await parseSvg(simpleSvg);
      const result = stringifySvg(node);
      
      expect(result).toContain('<svg>');
      expect(result).toContain('<rect');
      expect(result).toContain('width="100"');
      expect(result).toContain('</svg>');
    });

    it('should handle self-closing tags', async () => {
      const node = await parseSvg(simpleSvg);
      const result = stringifySvg(node);
      
      expect(result).toContain('/>');
    });

    it('should properly indent nested elements', async () => {
      const nestedSvg = '<svg><g><rect/></g></svg>';
      const node = await parseSvg(nestedSvg);
      const result = stringifySvg(node);
      
      expect(result).toContain('  <g>');
      expect(result).toContain('    <rect');
    });

    it('should handle text nodes', async () => {
      const node = await parseSvg(simpleSvg);
      const textNode = { ...node.children[0], textContent: 'Hello World' };
      const result = stringifySvg(textNode);
      
      expect(result).toBe('Hello World');
    });
  });

  describe('updateNodeAttribute', () => {
    it('should update attribute of specified node', async () => {
      const node = await parseSvg(simpleSvg);
      const rectId = node.children[0].id;
      
      const updated = updateNodeAttribute(node, rectId, 'fill', '#00ff00');
      const rect = updated.children[0];
      
      expect(rect.attributes.fill).toBe('#00ff00');
    });

    it('should not modify original node', async () => {
      const node = await parseSvg(simpleSvg);
      const rectId = node.children[0].id;
      const originalFill = node.children[0].attributes.fill;
      
      updateNodeAttribute(node, rectId, 'fill', '#00ff00');
      
      expect(node.children[0].attributes.fill).toBe(originalFill);
    });

    it('should add new attribute if it does not exist', async () => {
      const node = await parseSvg(simpleSvg);
      const rectId = node.children[0].id;
      
      const updated = updateNodeAttribute(node, rectId, 'stroke', '#000000');
      const rect = updated.children[0];
      
      expect(rect.attributes.stroke).toBe('#000000');
    });
  });

  describe('findNodeById', () => {
    it('should find node by ID', async () => {
      const node = await parseSvg(simpleSvg);
      const rectId = node.children[0].id;
      
      const found = findNodeById(node, rectId);
      
      expect(found).toBeDefined();
      expect(found?.type).toBe('rect');
    });

    it('should return null if node not found', async () => {
      const node = await parseSvg(simpleSvg);
      
      const found = findNodeById(node, 'non-existent-id');
      
      expect(found).toBeNull();
    });


  describe('deleteNode', () => {
    it('should delete node by ID', async () => {
      const node = await parseSvg(simpleSvg);
      const rectId = node.children[0].id;
      
      const result = deleteNode(node, rectId);
      
      expect(findNodeById(result, rectId)).toBeNull();
      expect(result.children).toHaveLength(0);
    });

    it('should delete nested node by ID', async () => {
      const nestedSvg = '<svg><g id="group1"><rect id="rect1"/></g></svg>';
      const node = await parseSvg(nestedSvg);
      const rectId = node.children[0].children[0].id;
      
      const result = deleteNode(node, rectId);
      
      expect(findNodeById(result, rectId)).toBeNull();
    });
  });

  describe('extractColors', () => {
    it('should extract all colors from SVG', async () => {
      const svg = '<svg><rect fill="#3498db" stroke="#2c3e50"/></svg>';
      const node = await parseSvg(svg);
      const colors = extractColors(node);
      
      expect(colors).toContain('#3498db');
      expect(colors).toContain('#2c3e50');
    });

    it('should ignore none and transparent colors', async () => {
      const svg = '<svg><rect fill="none" stroke="transparent"/></svg>';
      const node = await parseSvg(svg);
      const colors = extractColors(node);
      
      expect(colors).toHaveLength(0);
    });

    it('should extract colors from all color attributes', async () => {
      const svg = '<svg><rect fill="#ff0000" stroke="#00ff00" stop-color="#0000ff" color="#ffff00"/></svg>';
      const node = await parseSvg(svg);
      const colors = extractColors(node);
      
      expect(colors).toContain('#ff0000');
      expect(colors).toContain('#00ff00');
      expect(colors).toContain('#0000ff');
      expect(colors).toContain('#ffff00');
    });

    it('should traverse nested elements', async () => {
      const svg = '<svg><g><rect fill="#ff0000"/><circle fill="#00ff00"/></g></svg>';
      const node = await parseSvg(svg);
      const colors = extractColors(node);
      
      expect(colors).toContain('#ff0000');
      expect(colors).toContain('#00ff00');
    });
  });
    it('should find root node', async () => {
      const node = await parseSvg(simpleSvg);
      
      const found = findNodeById(node, node.id);
      
      expect(found).toBe(node);
    });
  });
});
