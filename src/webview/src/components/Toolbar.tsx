interface ToolbarProps {
  onOptimize: () => void;
  onConvertToJSX: () => void;
}

function Toolbar({ onOptimize, onConvertToJSX }: ToolbarProps) {
  return (
    <div className="toolbar">
      <button className="toolbar-button" onClick={onOptimize}>
        ⚡ Optimize SVG
      </button>
      <button className="toolbar-button" onClick={onConvertToJSX}>
        📋 Copy as JSX
      </button>
    </div>
  );
}

export default Toolbar;
