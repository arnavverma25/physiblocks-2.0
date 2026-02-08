import React from 'react';
import { BlockData } from '../types';

interface BlockProps {
  block: BlockData;
  index?: number; // Optional index if it's in the equation
  isOverlay?: boolean;
}

export const Block: React.FC<BlockProps> = ({ block, index, isOverlay = false }) => {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    if (!block.isDraggable) {
      e.preventDefault();
      return;
    }
    
    // Pass both the block data and its current index (if any)
    const dragData = {
      block,
      sourceIndex: index !== undefined ? index : -1
    };
    
    e.dataTransfer.setData('application/json', JSON.stringify(dragData));
    e.dataTransfer.effectAllowed = 'move';
    
    // Set a transparent drag image or styling could be handled here
    // but default behavior is usually sufficient for simple drag/drop
  };

  const isVariable = block.category === 'variable';
  const bgColor = isVariable ? '#E0A8F1' : '#FFBD59';
  const borderColor = isVariable ? '#C577DE' : '#F0A040';

  const hasSlot = block.id !== 'xt' && block.id !== 'yt';
  const hasTab = true;

  return (
    <div
      draggable={block.isDraggable}
      onDragStart={handleDragStart}
      className={`
        relative flex items-center justify-center h-16 min-w-[100px] px-8
        font-math text-2xl font-bold select-none
        transition-all duration-200
        ${block.isDraggable ? 'cursor-grab active:cursor-grabbing hover:brightness-105 active:scale-95' : 'opacity-60 grayscale-[0.2]'}
        ${isOverlay ? 'shadow-2xl z-50' : 'drop-shadow-sm'}
        group
      `}
      style={{
        color: '#000000',
        marginRight: '8px',
      }}
    >
      <div className="absolute inset-0 z-0">
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" className="overflow-visible">
          <defs>
            <mask id={`mask-${block.id}-${index}`}>
              <rect x="0" y="0" width="100" height="100" fill="white" rx="15" />
              {hasSlot && (
                <circle cx="0" cy="50" r="15" fill="black" />
              )}
            </mask>
          </defs>
          
          <rect 
            x="0" y="0" width="100" height="100" 
            fill={bgColor} 
            stroke={borderColor} 
            strokeWidth="4" 
            rx="15"
            mask={`url(#mask-${block.id}-${index})`}
          />

          {hasTab && (
            <g>
              <circle cx="100" cy="50" r="15" fill={bgColor} />
              <path 
                d="M 100,35 A 15,15 0 1 1 100,65" 
                fill="none" 
                stroke={borderColor} 
                strokeWidth="4" 
              />
              <line x1="100" y1="37" x2="100" y2="63" stroke={bgColor} strokeWidth="6" />
            </g>
          )}

          {hasSlot && (
            <path 
              d="M 0,35 A 15,15 0 0 1 0,65" 
              fill="none" 
              stroke={borderColor} 
              strokeWidth="4" 
            />
          )}
        </svg>
      </div>

      <span className="relative z-10 drop-shadow-sm pointer-events-none">
        {block.label}
      </span>
    </div>
  );
};
