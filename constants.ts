import { BlockData } from './types';

export const AVAILABLE_BLOCKS: BlockData[] = [
  { id: 'xt', label: 'x(t)=', value: 'x(t)=', category: 'variable', isDraggable: true },
  { id: 'yt', label: 'y(t)=', value: 'y(t)=', category: 'variable', isDraggable: false, tooltip: 'Available in Advanced Mode' },
  { id: 'v', label: 'v', value: 'v', category: 'physics', isDraggable: true },
  { id: 't', label: 't', value: 't', category: 'physics', isDraggable: true },
  { id: 'cos', label: 'cos(θ)', value: 'cos(θ)', category: 'math', isDraggable: true },
  { id: 'sin', label: 'sin(θ)', value: 'sin(θ)', category: 'math', isDraggable: false, tooltip: 'Available in Advanced Mode' },
  { id: 'g', label: 'g', value: 'g', category: 'physics', isDraggable: false, tooltip: 'Constant' },
];

export const REQUIRED_EQUATION = ['x(t)=', 'v', 'cos(θ)', 't'];

export const THEME = {
  purple: {
    bg: '#E0A8F1',
    border: '#C577DE',
    text: '#000000'
  },
  orange: {
    bg: '#FFBD59',
    border: '#F0A040',
    text: '#000000'
  }
};
