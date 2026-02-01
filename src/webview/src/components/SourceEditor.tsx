import { useState, useEffect, useRef } from 'react';

interface SourceEditorProps {
  rawSvg: string;
  onUpdateSource: (rawSvg: string) => void;
}

function SourceEditor({ rawSvg, onUpdateSource }: SourceEditorProps) {
  const [localValue, setLocalValue] = useState(rawSvg);
  const [hasChanges, setHasChanges] = useState(false);
  const highlightRef = useRef<HTMLPreElement>(null);

  const handleChange = (value: string) => {
    setLocalValue(value);
    setHasChanges(value !== rawSvg);
  };

  const handleApply = () => {
    onUpdateSource(localValue);
    setHasChanges(false);
  };

  const handleRevert = () => {
    setLocalValue(rawSvg);
    setHasChanges(false);
  };

  // Sync with external changes
  useEffect(() => {
    if (rawSvg !== localValue && !hasChanges) {
      setLocalValue(rawSvg);
    }
  }, [rawSvg, localValue, hasChanges]);

  // Update syntax highlighting
  useEffect(() => {
    if (highlightRef.current) {
      highlightSyntax(highlightRef.current, localValue);
    }
  }, [localValue]);

  const highlightSyntax = (element: HTMLElement, text: string) => {
    // Escape HTML first to prevent XSS
    const escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    
    // Apply syntax highlighting on escaped text
    const highlighted = escaped
      .replace(/(&lt;\/?)(\w+)/g, '$1<span class="xml-tag">$2</span>')
      .replace(/(\w+)(?==)/g, '<span class="xml-attr">$1</span>')
      .replace(/=(&quot;)([^&]*?)(&quot;)/g, '=<span class="xml-value">$1$2$3</span>');
    
    element.innerHTML = highlighted;
  };

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (highlightRef.current) {
      highlightRef.current.scrollTop = e.currentTarget.scrollTop;
      highlightRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '8px' }}>
      {hasChanges && (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="toolbar-button" onClick={handleApply}>
            Apply Changes
          </button>
          <button className="toolbar-button" onClick={handleRevert}>
            Revert
          </button>
        </div>
      )}
      <div className="code-editor-wrapper">
        <pre className="syntax-highlight" ref={highlightRef} aria-hidden="true" />
        <textarea
          className="source-editor"
          value={localValue}
          onChange={(e) => handleChange(e.target.value)}
          onScroll={handleScroll}
          spellCheck={false}
          placeholder="SVG source code..."
        />
      </div>
    </div>
  );
}

export default SourceEditor;
