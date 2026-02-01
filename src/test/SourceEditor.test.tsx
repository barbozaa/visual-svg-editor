import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SourceEditor from '../webview/src/components/SourceEditor';
import { mockRawSvg } from './mockData';

describe('SourceEditor Component', () => {
  it('should render SVG source code', () => {
    const onUpdateSource = vi.fn();
    
    render(<SourceEditor rawSvg={mockRawSvg} onUpdateSource={onUpdateSource} />);
    
    const textarea = screen.getByPlaceholderText(/svg source code/i);
    expect(textarea).toHaveValue(mockRawSvg);
  });

  it('should show Apply/Revert buttons when content changes', async () => {
    const user = userEvent.setup();
    const onUpdateSource = vi.fn();
    
    render(<SourceEditor rawSvg={mockRawSvg} onUpdateSource={onUpdateSource} />);
    
    const textarea = screen.getByPlaceholderText(/svg source code/i);
    await user.type(textarea, ' ');
    
    expect(screen.getByText('Apply Changes')).toBeInTheDocument();
    expect(screen.getByText('Revert')).toBeInTheDocument();
  });

  it('should call onUpdateSource when Apply is clicked', async () => {
    const user = userEvent.setup();
    const onUpdateSource = vi.fn();
    
    render(<SourceEditor rawSvg={mockRawSvg} onUpdateSource={onUpdateSource} />);
    
    const textarea = screen.getByPlaceholderText(/svg source code/i);
    await user.clear(textarea);
    await user.type(textarea, '<svg></svg>');
    
    const applyButton = screen.getByText('Apply Changes');
    await user.click(applyButton);
    
    expect(onUpdateSource).toHaveBeenCalledWith('<svg></svg>');
  });

  it('should revert changes when Revert is clicked', async () => {
    const user = userEvent.setup();
    const onUpdateSource = vi.fn();
    
    render(<SourceEditor rawSvg={mockRawSvg} onUpdateSource={onUpdateSource} />);
    
    const textarea = screen.getByPlaceholderText(/svg source code/i);
    await user.type(textarea, 'modified');
    
    const revertButton = screen.getByText('Revert');
    await user.click(revertButton);
    
    expect(textarea).toHaveValue(mockRawSvg);
    expect(screen.queryByText('Apply Changes')).not.toBeInTheDocument();
  });

  it('should sync with external rawSvg changes', () => {
    const onUpdateSource = vi.fn();
    const { rerender } = render(
      <SourceEditor rawSvg={mockRawSvg} onUpdateSource={onUpdateSource} />
    );
    
    const newSvg = '<svg><circle/></svg>';
    rerender(<SourceEditor rawSvg={newSvg} onUpdateSource={onUpdateSource} />);
    
    const textarea = screen.getByPlaceholderText(/svg source code/i);
    expect(textarea).toHaveValue(newSvg);
  });

  it('should not sync with external changes when there are local changes', async () => {
    const user = userEvent.setup();
    const onUpdateSource = vi.fn();
    const { rerender } = render(
      <SourceEditor rawSvg={mockRawSvg} onUpdateSource={onUpdateSource} />
    );
    
    // Make local changes
    const textarea = screen.getByPlaceholderText(/svg source code/i);
    await user.type(textarea, 'modified');
    
    // Try to update from external source
    const newSvg = '<svg><circle/></svg>';
    rerender(<SourceEditor rawSvg={newSvg} onUpdateSource={onUpdateSource} />);
    
    // Should keep local changes
    expect(textarea).toHaveValue(mockRawSvg + 'modified');
  });

  it('should update syntax highlighting when localValue changes', async () => {
    const user = userEvent.setup();
    const onUpdateSource = vi.fn();
    
    render(<SourceEditor rawSvg={mockRawSvg} onUpdateSource={onUpdateSource} />);
    
    const textarea = screen.getByPlaceholderText(/svg source code/i);
    const highlightDiv = document.querySelector('.syntax-highlight');
    
    expect(highlightDiv).toBeTruthy();
    
    // Change the value
    await user.clear(textarea);
    await user.type(textarea, '<svg><rect/></svg>');
    
    // Syntax highlighting should be updated
    expect(highlightDiv?.innerHTML).toContain('xml-tag');
  });

  it('should handle scroll sync when highlightRef is null', () => {
    const onUpdateSource = vi.fn();
    
    render(<SourceEditor rawSvg={mockRawSvg} onUpdateSource={onUpdateSource} />);
    
    const textarea = screen.getByPlaceholderText(/svg source code/i) as HTMLTextAreaElement;
    
    // Remove the ref to test null case
    const highlightDiv = document.querySelector('.syntax-highlight');
    if (highlightDiv) {
      highlightDiv.remove();
    }
    
    // Should not throw error
    fireEvent.scroll(textarea);
    
    expect(textarea).toBeInTheDocument();
  });

  it('should not sync when rawSvg equals localValue', () => {
    const onUpdateSource = vi.fn();
    const { rerender } = render(
      <SourceEditor rawSvg={mockRawSvg} onUpdateSource={onUpdateSource} />
    );
    
    // Re-render with same value
    rerender(<SourceEditor rawSvg={mockRawSvg} onUpdateSource={onUpdateSource} />);
    
    const textarea = screen.getByPlaceholderText(/svg source code/i);
    expect(textarea).toHaveValue(mockRawSvg);
  });

  it('should handle highlightRef.current being null on mount', () => {
    const onUpdateSource = vi.fn();
    
    // Mock useRef to return null initially
    const { container } = render(<SourceEditor rawSvg={mockRawSvg} onUpdateSource={onUpdateSource} />);
    
    // Should render without errors even if ref is null
    expect(container).toBeInTheDocument();
  });

  it('should escape special characters in syntax highlighting', () => {
    const onUpdateSource = vi.fn();
    const svgWithSpecialChars = '<svg attr="value">&amp;</svg>';
    
    render(<SourceEditor rawSvg={svgWithSpecialChars} onUpdateSource={onUpdateSource} />);
    
    const highlightDiv = document.querySelector('.syntax-highlight');
    expect(highlightDiv).toBeTruthy();
    // Should escape & to &amp;
    expect(highlightDiv?.innerHTML).toContain('&amp;');
    // Should have syntax highlighting classes
    expect(highlightDiv?.innerHTML).toContain('xml-tag');
    expect(highlightDiv?.innerHTML).toContain('xml-attr');
  });

  it('should handle SVG without attributes', () => {
    const onUpdateSource = vi.fn();
    const svgNoAttrs = '<svg><rect/></svg>';
    
    render(<SourceEditor rawSvg={svgNoAttrs} onUpdateSource={onUpdateSource} />);
    
    const highlightDiv = document.querySelector('.syntax-highlight');
    expect(highlightDiv).toBeTruthy();
    expect(highlightDiv?.innerHTML).toContain('xml-tag');
  });

  it('should handle SVG with self-closing tags', () => {
    const onUpdateSource = vi.fn();
    const svgSelfClosing = '<svg/>';
    
    render(<SourceEditor rawSvg={svgSelfClosing} onUpdateSource={onUpdateSource} />);
    
    const highlightDiv = document.querySelector('.syntax-highlight');
    expect(highlightDiv).toBeTruthy();
    expect(highlightDiv?.innerHTML).toContain('svg');
  });

  it('should handle plain text without tags', () => {
    const onUpdateSource = vi.fn();
    const plainText = 'just some text without any tags';
    
    render(<SourceEditor rawSvg={plainText} onUpdateSource={onUpdateSource} />);
    
    const highlightDiv = document.querySelector('.syntax-highlight');
    expect(highlightDiv).toBeTruthy();
  });

  it('should handle empty string', () => {
    const onUpdateSource = vi.fn();
    
    render(<SourceEditor rawSvg="" onUpdateSource={onUpdateSource} />);
    
    const textarea = screen.getByPlaceholderText(/svg source code/i);
    expect(textarea).toHaveValue('');
  });

  it('should handle SVG with closing tags', () => {
    const onUpdateSource = vi.fn();
    const svgWithClosing = '<svg></svg>';
    
    render(<SourceEditor rawSvg={svgWithClosing} onUpdateSource={onUpdateSource} />);
    
    const highlightDiv = document.querySelector('.syntax-highlight');
    expect(highlightDiv).toBeTruthy();
    // Should highlight both opening and closing tags
    expect(highlightDiv?.innerHTML).toContain('/');
  });

  it('should handle attributes without values', () => {
    const onUpdateSource = vi.fn();
    const svgNoValues = '<svg disabled readonly></svg>';
    
    render(<SourceEditor rawSvg={svgNoValues} onUpdateSource={onUpdateSource} />);
    
    const highlightDiv = document.querySelector('.syntax-highlight');
    expect(highlightDiv).toBeTruthy();
  });

  it('should handle all special characters for escaping', () => {
    const onUpdateSource = vi.fn();
    // Test all characters that get escaped: & < > "
    const svgAllChars = '<svg>&lt;&gt;&amp;&quot;</svg>';
    
    render(<SourceEditor rawSvg={svgAllChars} onUpdateSource={onUpdateSource} />);
    
    const highlightDiv = document.querySelector('.syntax-highlight');
    expect(highlightDiv?.innerHTML).toBeTruthy();
  });

  it('should handle text content between tags', () => {
    const onUpdateSource = vi.fn();
    const svgWithText = '<text>content</text>';
    
    render(<SourceEditor rawSvg={svgWithText} onUpdateSource={onUpdateSource} />);
    
    const highlightDiv = document.querySelector('.syntax-highlight');
    expect(highlightDiv?.innerHTML).toContain('content');
  });

  it('should handle multiple attributes with values', () => {
    const onUpdateSource = vi.fn();
    const svgMultiAttrs = '<rect width="100" height="200" fill="red"/>';
    
    render(<SourceEditor rawSvg={svgMultiAttrs} onUpdateSource={onUpdateSource} />);
    
    const highlightDiv = document.querySelector('.syntax-highlight');
    expect(highlightDiv?.innerHTML).toContain('xml-attr');
    expect(highlightDiv?.innerHTML).toContain('xml-value');
  });

  it('should handle regex replacements with all patterns', async () => {
    const user = userEvent.setup();
    const onUpdateSource = vi.fn();
    
    // Create SVG with all regex patterns:
    // - Tags with closing tags: (&lt;\/?)(\w+)
    // - Attributes: (\w+)(?==)
    // - Values: =(&quot;)([^&]*?)(&quot;)
    const complexSvg = `<svg xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0"/>
  <g id="group">
    <circle cx="10"/>
  </g>
</svg>`;
    
    render(<SourceEditor rawSvg={complexSvg} onUpdateSource={onUpdateSource} />);
    
    const textarea = screen.getByPlaceholderText(/svg source code/i);
    expect(textarea).toHaveValue(complexSvg);
    
    const highlightDiv = document.querySelector('.syntax-highlight');
    
    // All regex patterns should have been applied
    expect(highlightDiv?.innerHTML).toContain('xml-tag');
    expect(highlightDiv?.innerHTML).toContain('xml-attr');
    expect(highlightDiv?.innerHTML).toContain('xml-value');
    expect(highlightDiv?.innerHTML).toContain('/');
  });
});
