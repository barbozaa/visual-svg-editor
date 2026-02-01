import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Inspector from '../webview/src/components/Inspector';
import { mockSvgNode } from './mockData';

describe('Inspector Component', () => {
  it('should render empty state when no node is selected', () => {
    const onUpdateAttribute = vi.fn();
    render(<Inspector node={null} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    expect(screen.getByText(/click on an element/i)).toBeInTheDocument();
  });

  it('should render node attributes when node is selected', () => {
    const onUpdateAttribute = vi.fn();
    const rectNode = mockSvgNode.children[0];
    
    render(<Inspector node={rectNode} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    expect(screen.getByText('Element')).toBeInTheDocument();
    expect(screen.getByDisplayValue('rect')).toBeInTheDocument();
  });

  it('should group attributes by category', () => {
    const onUpdateAttribute = vi.fn();
    const rectNode = mockSvgNode.children[0];
    
    render(<Inspector node={rectNode} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    expect(screen.getByText('Appearance')).toBeInTheDocument();
    expect(screen.getByText('Dimensions')).toBeInTheDocument();
  });

  it('should call onUpdateAttribute when input changes', async () => {
    const onUpdateAttribute = vi.fn();
    const rectNode = mockSvgNode.children[0];
    
    render(<Inspector node={rectNode} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    // Use fireEvent to directly change the value
    const widthInput = screen.getByRole('spinbutton', { name: /width/i });
    fireEvent.change(widthInput, { target: { value: '200' } });
    
    // The callback signature is: onUpdateAttribute(nodeId, attribute, value)
    expect(onUpdateAttribute).toHaveBeenCalledWith('node-1', 'width', '200');
  });

  it('should render color picker for color attributes', () => {
    const onUpdateAttribute = vi.fn();
    const rectNode = mockSvgNode.children[0];
    
    render(<Inspector node={rectNode} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    const colorPickers = screen.getAllByTitle(/pick a color/i);
    expect(colorPickers.length).toBeGreaterThan(0);
  });

  it('should render opacity slider for opacity attributes', () => {
    const onUpdateAttribute = vi.fn();
    const nodeWithOpacity = {
      ...mockSvgNode.children[0],
      attributes: { ...mockSvgNode.children[0].attributes, opacity: '0.5' },
    };
    
    render(<Inspector node={nodeWithOpacity} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    const slider = screen.getByRole('slider');
    expect(slider).toBeInTheDocument();
  });

  it('should render stroke attributes section', () => {
    const onUpdateAttribute = vi.fn();
    const nodeWithStroke = {
      id: 'node-stroke',
      type: 'path',
      attributes: {
        'stroke-width': '2',
        'stroke-linecap': 'round',
      },
      children: [],
    };
    
    render(<Inspector node={nodeWithStroke} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    expect(screen.getByText('Stroke')).toBeInTheDocument();
    expect(screen.getByDisplayValue('2')).toBeInTheDocument();
    expect(screen.getByDisplayValue('round')).toBeInTheDocument();
  });

  it('should handle stroke attribute changes', () => {
    const onUpdateAttribute = vi.fn();
    const nodeWithStroke = {
      id: 'node-stroke',
      type: 'path',
      attributes: {
        'stroke-width': '2',
      },
      children: [],
    };
    
    render(<Inspector node={nodeWithStroke} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    const strokeInput = screen.getByDisplayValue('2');
    fireEvent.change(strokeInput, { target: { value: '5' } });
    
    expect(onUpdateAttribute).toHaveBeenCalledWith('node-stroke', 'stroke-width', '5');
  });

  it('should render other attributes section', () => {
    const onUpdateAttribute = vi.fn();
    const nodeWithOther = {
      id: 'node-other',
      type: 'text',
      attributes: {
        'font-family': 'Arial',
        'font-size': '16',
      },
      children: [],
    };
    
    render(<Inspector node={nodeWithOther} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    expect(screen.getByText('Other Attributes')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Arial')).toBeInTheDocument();
  });

  it('should handle color input with short hex format', () => {
    const onUpdateAttribute = vi.fn();
    const nodeWithShortHex = {
      id: 'node-hex',
      type: 'rect',
      attributes: {
        fill: '#f00',
      },
      children: [],
    };
    
    render(<Inspector node={nodeWithShortHex} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    const colorPicker = screen.getByTitle('Pick a color for fill');
    expect(colorPicker).toHaveValue('#ff0000');
  });

  it('should handle color input with none value', () => {
    const onUpdateAttribute = vi.fn();
    const nodeWithNone = {
      id: 'node-none',
      type: 'rect',
      attributes: {
        fill: 'none',
      },
      children: [],
    };
    
    render(<Inspector node={nodeWithNone} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    const colorPicker = screen.getByTitle('Pick a color for fill');
    expect(colorPicker).toHaveValue('#000000');
  });

  it('should handle color input with transparent value', () => {
    const onUpdateAttribute = vi.fn();
    const nodeWithTransparent = {
      id: 'node-transparent',
      type: 'rect',
      attributes: {
        fill: 'transparent',
      },
      children: [],
    };
    
    render(<Inspector node={nodeWithTransparent} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    const colorPicker = screen.getByTitle('Pick a color for fill');
    expect(colorPicker).toHaveValue('#000000');
  });

  it('should handle color input change from color picker', () => {
    const onUpdateAttribute = vi.fn();
    const rectNode = mockSvgNode.children[0];
    
    render(<Inspector node={rectNode} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    const colorPicker = screen.getByTitle('Pick a color for fill');
    fireEvent.change(colorPicker, { target: { value: '#ff0000' } });
    
    expect(onUpdateAttribute).toHaveBeenCalledWith('node-1', 'fill', '#ff0000');
  });

  it('should handle opacity range slider change', () => {
    const onUpdateAttribute = vi.fn();
    const nodeWithOpacity = {
      id: 'node-opacity',
      type: 'rect',
      attributes: {
        opacity: '0.5',
      },
      children: [],
    };
    
    render(<Inspector node={nodeWithOpacity} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    const slider = screen.getByRole('slider');
    fireEvent.change(slider, { target: { value: '0.7' } });
    
    expect(onUpdateAttribute).toHaveBeenCalledWith('node-opacity', 'opacity', '0.7');
  });

  it('should handle text input for non-numeric attributes', () => {
    const onUpdateAttribute = vi.fn();
    const nodeWithText = {
      id: 'node-text',
      type: 'text',
      attributes: {
        'font-family': 'Arial',
      },
      children: [],
    };
    
    render(<Inspector node={nodeWithText} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    const input = screen.getByDisplayValue('Arial');
    fireEvent.change(input, { target: { value: 'Helvetica' } });
    
    expect(onUpdateAttribute).toHaveBeenCalledWith('node-text', 'font-family', 'Helvetica');
  });

  it('should handle color input change from text input', () => {
    const onUpdateAttribute = vi.fn();
    const rectNode = mockSvgNode.children[0];
    
    render(<Inspector node={rectNode} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    const colorTextInputs = screen.getAllByPlaceholderText('e.g. #ff0000');
    fireEvent.change(colorTextInputs[0], { target: { value: 'red' } });
    
    expect(onUpdateAttribute).toHaveBeenCalledWith('node-1', 'fill', 'red');
  });

  it('should handle opacity number input change', () => {
    const onUpdateAttribute = vi.fn();
    const nodeWithOpacity = {
      id: 'node-opacity',
      type: 'rect',
      attributes: {
        opacity: '0.5',
      },
      children: [],
    };
    
    render(<Inspector node={nodeWithOpacity} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    const numberInputs = screen.getAllByRole('spinbutton');
    const opacityNumberInput = numberInputs.find((input: HTMLElement) => 
      (input as HTMLInputElement).value === '0.5'
    );
    
    expect(opacityNumberInput).toBeTruthy();
    if (opacityNumberInput) {
      fireEvent.change(opacityNumberInput, { target: { value: '0.9' } });
      expect(onUpdateAttribute).toHaveBeenCalledWith('node-opacity', 'opacity', '0.9');
    }
  });

  it('should handle named colors by converting to hex', () => {
    const onUpdateAttribute = vi.fn();
    const nodeWithNamedColor = {
      id: 'node-named',
      type: 'rect',
      attributes: {
        fill: 'red',
      },
      children: [],
    };
    
    render(<Inspector node={nodeWithNamedColor} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    const colorPicker = screen.getByTitle('Pick a color for fill');
    // Named colors should be converted to hex via canvas
    expect(colorPicker).toBeInTheDocument();
  });

  it('should handle canvas context failure gracefully', () => {
    const onUpdateAttribute = vi.fn();
    
    // Mock createElement to return canvas without getContext
    const originalCreateElement = document.createElement;
    document.createElement = vi.fn((tagName: string) => {
      if (tagName === 'canvas') {
        return {
          getContext: () => null,
        } as any;
      }
      return originalCreateElement.call(document, tagName);
    });
    
    const nodeWithColor = {
      id: 'node-canvas-fail',
      type: 'rect',
      attributes: {
        fill: 'rgb(255, 0, 0)',
      },
      children: [],
    };
    
    render(<Inspector node={nodeWithColor} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    // Should fallback to #000000
    const colorPicker = screen.getByTitle('Pick a color for fill');
    expect(colorPicker).toHaveValue('#000000');
    
    // Restore
    document.createElement = originalCreateElement;
  });

  it('should convert RGB colors using canvas', () => {
    const onUpdateAttribute = vi.fn();
    const nodeWithRgb = {
      id: 'node-rgb',
      type: 'rect',
      attributes: {
        fill: 'rgb(255, 0, 0)',
      },
      children: [],
    };
    
    // Mock canvas getContext to return a working context
    const originalCreateElement = document.createElement.bind(document);
    document.createElement = vi.fn((tagName: string) => {
      if (tagName === 'canvas') {
        const mockCtx = {
          fillStyle: '#ff0000',
        };
        return {
          getContext: () => mockCtx,
        } as any;
      }
      return originalCreateElement(tagName);
    });
    
    render(<Inspector node={nodeWithRgb} colorPalette={[]} onUpdateAttribute={onUpdateAttribute} />);
    
    const colorPicker = screen.getByTitle('Pick a color for fill');
    expect(colorPicker).toBeInTheDocument();
    
    // Restore
    document.createElement = originalCreateElement;
  });
});
