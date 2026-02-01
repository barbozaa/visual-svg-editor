/**
 * Convert SVG to React JSX
 * Transforms attribute names to camelCase and handles React-specific conversions
 */
export function convertToJSX(svgContent: string): string {
  let jsx = svgContent;
  
  // Common attribute conversions
  const attributeMap: Record<string, string> = {
    'class': 'className',
    'fill-opacity': 'fillOpacity',
    'stroke-opacity': 'strokeOpacity',
    'stroke-width': 'strokeWidth',
    'stroke-linecap': 'strokeLinecap',
    'stroke-linejoin': 'strokeLinejoin',
    'stroke-dasharray': 'strokeDasharray',
    'stroke-dashoffset': 'strokeDashoffset',
    'fill-rule': 'fillRule',
    'clip-rule': 'clipRule',
    'clip-path': 'clipPath',
    'font-family': 'fontFamily',
    'font-size': 'fontSize',
    'font-weight': 'fontWeight',
    'text-anchor': 'textAnchor',
    'dominant-baseline': 'dominantBaseline',
    'stop-color': 'stopColor',
    'stop-opacity': 'stopOpacity',
    'xmlns:xlink': 'xmlnsXlink',
    'xlink:href': 'xlinkHref',
  };
  
  // Replace attributes
  Object.entries(attributeMap).forEach(([svgAttr, reactAttr]) => {
    const regex = new RegExp(`\\b${svgAttr}=`, 'g');
    jsx = jsx.replace(regex, `${reactAttr}=`);
  });
  
  // Handle style attributes - convert to objects
  jsx = jsx.replace(/style="([^"]*)"/g, (_match, styles) => {
    const styleObj = styles
      .split(';')
      .filter((s: string) => s.trim())
      .map((s: string) => {
        const [key, value] = s.split(':').map((p: string) => p.trim());
        const camelKey = key.replace(/-([a-z])/g, (g: string) => g[1].toUpperCase());
        return `${camelKey}: '${value}'`;
      })
      .join(', ');
    return `style={{${styleObj}}}`;
  });
  
  return jsx;
}
