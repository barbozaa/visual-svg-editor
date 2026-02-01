import { SvgNode } from '../../../shared/types';

interface InspectorProps {
  node: SvgNode | null;
  colorPalette: string[];
  onUpdateAttribute: (nodeId: string, attribute: string, value: string) => void;
}

function Inspector({ node, onUpdateAttribute }: InspectorProps) {
  if (!node) {
    return (
      <div className="inspector-empty">
        Click on an element in the preview to inspect it
      </div>
    );
  }

  const handleChange = (attribute: string, value: string) => {
    onUpdateAttribute(node.id, attribute, value);
  };

  const attributeEntries = Object.entries(node.attributes);
  
  // Group attributes by category
  const styleAttrs = attributeEntries.filter(([key]) =>
    ['fill', 'stroke', 'opacity', 'fill-opacity', 'stroke-opacity'].includes(key)
  );
  
  const dimensionAttrs = attributeEntries.filter(([key]) =>
    ['width', 'height', 'x', 'y', 'cx', 'cy', 'r', 'rx', 'ry', 'viewBox'].includes(key)
  );
  
  const strokeAttrs = attributeEntries.filter(([key]) =>
    ['stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray'].includes(key)
  );
  
  const otherAttrs = attributeEntries.filter(
    ([key]) =>
      !styleAttrs.some(([k]) => k === key) &&
      !dimensionAttrs.some(([k]) => k === key) &&
      !strokeAttrs.some(([k]) => k === key)
  );

  return (
    <div className="inspector">
      <div className="inspector-section">
        <div className="inspector-section-title">Element</div>
        <div className="attribute-row">
          <span className="attribute-label">Type</span>
          <input
            className="attribute-input"
            value={node.type}
            disabled
            style={{ opacity: 0.6 }}
          />
        </div>
      </div>

      {styleAttrs.length > 0 && (
        <div className="inspector-section">
          <div className="inspector-section-title">Appearance</div>
          {styleAttrs.map(([key, value]) => (
            <AttributeInput
              key={key}
              label={key}
              value={value}
              onChange={(newValue) => handleChange(key, newValue)}
            />
          ))}
        </div>
      )}

      {dimensionAttrs.length > 0 && (
        <div className="inspector-section">
          <div className="inspector-section-title">Dimensions</div>
          {dimensionAttrs.map(([key, value]) => (
            <AttributeInput
              key={key}
              label={key}
              value={value}
              onChange={(newValue) => handleChange(key, newValue)}
            />
          ))}
        </div>
      )}

      {strokeAttrs.length > 0 && (
        <div className="inspector-section">
          <div className="inspector-section-title">Stroke</div>
          {strokeAttrs.map(([key, value]) => (
            <AttributeInput
              key={key}
              label={key}
              value={value}
              onChange={(newValue) => handleChange(key, newValue)}
            />
          ))}
        </div>
      )}

      {otherAttrs.length > 0 && (
        <div className="inspector-section">
          <div className="inspector-section-title">Other Attributes</div>
          {otherAttrs.map(([key, value]) => (
            <AttributeInput
              key={key}
              label={key}
              value={value}
              onChange={(newValue) => handleChange(key, newValue)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface AttributeInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function AttributeInput({ label, value, onChange }: AttributeInputProps) {
  const isColor = label.toLowerCase().includes('color') || ['fill', 'stroke'].includes(label);
  const isOpacity = label.includes('opacity');
  const isNumber = !isNaN(parseFloat(value)) && !isColor;

  // Convertir color a hex para el input type="color"
  const getHexColor = (color: string): string => {
    if (!color || color === 'none' || color === 'transparent') return '#000000';
    
    // Si ya es hex, retornarlo
    if (/^#([0-9A-F]{3}){1,2}$/i.test(color)) {
      // Expandir formato corto #fff a #ffffff
      if (color.length === 4) {
        return '#' + color[1] + color[1] + color[2] + color[2] + color[3] + color[3];
      }
      return color;
    }
    
    // Convertir usando canvas
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) return '#000000';
    ctx.fillStyle = color;
    return ctx.fillStyle;
  };

  if (isColor) {
    return (
      <div className="attribute-row">
        <span className="attribute-label">{label}</span>
        <div className="color-input-wrapper">
          <input
            type="color"
            className="color-picker"
            value={getHexColor(value)}
            onChange={(e) => onChange(e.target.value)}
            title={`Pick a color for ${label}`}
          />
          <input
            className="attribute-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="e.g. #ff0000"
          />
        </div>
      </div>
    );
  }

  if (isOpacity) {
    return (
      <div className="attribute-row">
        <span className="attribute-label">{label}</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ flex: 1 }}
        />
        <input
          className="attribute-input"
          type="number"
          min="0"
          max="1"
          step="0.01"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ width: '60px' }}
        />
      </div>
    );
  }

  if (isNumber) {
    return (
      <div className="attribute-row">
        <span className="attribute-label">{label}</span>
        <input
          className="attribute-input"
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
        />
      </div>
    );
  }

  return (
    <div className="attribute-row">
      <span className="attribute-label">{label}</span>
      <input
        className="attribute-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default Inspector;
