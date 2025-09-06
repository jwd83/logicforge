import React from 'react';
import { useCircuitStore } from '../store/circuitStore';

const StatusBar: React.FC = () => {
  const { currentCircuit, simulation, selectedComponents, selectedWires } = useCircuitStore();

  return (
    <div className="h-6 bg-gray-800 border-t border-gray-600 flex items-center px-4 text-xs text-gray-400">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${simulation.isRunning ? 'bg-green-500' : 'bg-gray-500'}`} />
          <span>{simulation.isRunning ? 'Simulating' : 'Stopped'}</span>
        </div>
        
        <div>Step: {simulation.currentStep}</div>
        
        <div>Components: {currentCircuit.components.length}</div>
        
        <div>Wires: {currentCircuit.wires.length}</div>
        
        <div>Selected: {selectedComponents.length + selectedWires.length}</div>
      </div>
      
      <div className="ml-auto flex items-center space-x-2">
        <span>Press ? for help</span>
      </div>
    </div>
  );
};

export default StatusBar;
