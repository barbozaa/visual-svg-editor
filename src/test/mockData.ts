import { SvgNode } from '../shared/types';

export const mockSvgNode: SvgNode = {
  id: 'node-0',
  type: 'svg',
  attributes: {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 0 200 200',
    width: '200',
    height: '200',
  },
  children: [
    {
      id: 'node-1',
      type: 'rect',
      attributes: {
        x: '10',
        y: '10',
        width: '180',
        height: '180',
        fill: '#3498db',
        stroke: '#2c3e50',
      },
      children: [],
    },
    {
      id: 'node-2',
      type: 'circle',
      attributes: {
        cx: '100',
        cy: '60',
        r: '30',
        fill: '#e74c3c',
      },
      children: [],
    },
  ],
};

export const mockRawSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <rect x="10" y="10" width="180" height="180" fill="#3498db" stroke="#2c3e50"/>
  <circle cx="100" cy="60" r="30" fill="#e74c3c"/>
</svg>`;
