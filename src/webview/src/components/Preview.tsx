import { useEffect, useRef, useCallback } from 'react';
import DOMPurify from 'dompurify';
import { SvgNode } from '../../../shared/types';

interface PreviewProps {
  rawSvg: string;
  svgTree: SvgNode;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
}

function Preview({ rawSvg, svgTree, selectedNodeId, onSelectNode }: PreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Memoized click handler to prevent recreating on every render
  const handleClick = useCallback((event: Event) => {
    event.stopPropagation();
    const target = event.target as SVGElement;
    const nodeId = target.getAttribute('data-node-id');
    
    if (nodeId) {
      onSelectNode(nodeId);
    } else {
      onSelectNode(null);
    }
  }, [onSelectNode]);

  // Render SVG content
  useEffect(() => {
    if (!containerRef.current) return;

    // Sanitize SVG before rendering
    const sanitized = DOMPurify.sanitize(rawSvg, {
      USE_PROFILES: { svg: true, svgFilters: true },
    });

    // Inject the SVG
    containerRef.current.innerHTML = sanitized;

    // Add data-node-id attributes for click-to-select
    const svgElement = containerRef.current.querySelector('svg');
    if (svgElement) {
      addNodeIds(svgElement, svgTree);
      
      // Add click handler
      svgElement.addEventListener('click', handleClick);
      
      return () => {
        svgElement.removeEventListener('click', handleClick);
      };
    }
  }, [rawSvg, svgTree, handleClick]);

  // Update selection styling when selectedNodeId changes
  useEffect(() => {
    if (!containerRef.current) return;
    
    // Remove previous selection
    const prevSelected = containerRef.current.querySelectorAll('.selected');
    prevSelected.forEach((el) => el.classList.remove('selected'));
    
    // Add selection to current node
    if (selectedNodeId) {
      const element = containerRef.current.querySelector(`[data-node-id="${selectedNodeId}"]`);
      if (element) {
        element.classList.add('selected');
      }
    }
  }, [selectedNodeId]);

  return (
    <div className="preview-container">
      <div ref={containerRef} className="preview-svg"></div>
    </div>
  );
}

/**
 * Recursively add data-node-id attributes to SVG elements
 */
function addNodeIds(element: Element, node: SvgNode) {
  element.setAttribute('data-node-id', node.id);
  
  // Match children
  const childElements = Array.from(element.children);
  node.children.forEach((childNode, index) => {
    if (childElements[index]) {
      addNodeIds(childElements[index], childNode);
    }
  });
}

export default Preview;
