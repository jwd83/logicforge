import React from 'react';
import { useCircuitStore } from '../store/circuitStore';
import { ComponentType } from '../types';

const COMPONENT_TYPES: { type: ComponentType; name: string; description: string }[] = [
  { type: 'NAND', name: 'NAND Gate', description: 'Not AND gate' },
  { type: 'AND', name: 'AND Gate', description: 'Logical AND' },
  { type: 'OR', name: 'OR Gate', description: 'Logical OR' },
  { type: 'NOT', name: 'NOT Gate', description: 'Logical NOT' },
  { type: 'XOR', name: 'XOR Gate', description: 'Exclusive OR' },
  { type: 'CONSTANT', name: 'Constant', description: 'Constant value (0/1)' },
  { type: 'CLOCK', name: 'Clock', description: 'Oscillating signal' },
  { type: 'INPUT', name: 'Input', description: 'User input switch' },
  { type: 'OUTPUT', name: 'Output', description: 'LED display' },
  { type: 'REGISTER', name: 'Register', description: 'N-bit storage' },
  { type: 'MEMORY', name: 'Memory', description: 'RAM block' },
];

const ComponentPalette: React.FC = () => {
  const { addComponent } = useCircuitStore();

  const handleClick = (componentType: ComponentType) => {
    // Add component at center of canvas
    addComponent(componentType, { x: 400, y: 300 });
  };

  return (
    <div className="flex-1 overflow-y-auto p-2">
      <div className="space-y-2">
        {COMPONENT_TYPES.map(({ type, name, description }) => (
          <div
            key={type}
            onClick={() => handleClick(type)}
            className="p-3 rounded-lg border-2 border-gray-600 cursor-pointer hover:border-blue-400 hover:bg-gray-700 transition-colors duration-200"
          >
            <div className="text-sm font-medium text-white">{name}</div>
            <div className="text-xs text-gray-400 mt-1">{description}</div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 p-3 border-t border-gray-600">
        <h3 className="text-sm font-medium text-white mb-2">Custom Parts</h3>
        <div className="text-xs text-gray-400">
          No custom parts yet. Create them by grouping components.
        </div>
      </div>
    </div>
  );
};

export default ComponentPalette;
