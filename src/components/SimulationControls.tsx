import React from 'react';
import { useCircuitStore } from '../store/circuitStore';

const SimulationControls: React.FC = () => {
  const { 
    simulation, 
    startSimulation, 
    stopSimulation, 
    stepSimulation, 
    toggleClock 
  } = useCircuitStore();

  return (
    <div className="flex items-center space-x-2">
      {!simulation.isRunning ? (
        <button
          onClick={startSimulation}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors flex items-center space-x-2"
        >
          <span>▶️</span>
          <span>Start</span>
        </button>
      ) : (
        <button
          onClick={stopSimulation}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors flex items-center space-x-2"
        >
          <span>⏹️</span>
          <span>Stop</span>
        </button>
      )}
      
      <button
        onClick={stepSimulation}
        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors flex items-center space-x-2"
        disabled={simulation.isRunning}
      >
        <span>⏭️</span>
        <span>Step</span>
      </button>
      
      <button
        onClick={toggleClock}
        className={`px-4 py-2 rounded-md transition-colors flex items-center space-x-2 ${
          simulation.clockValue 
            ? 'bg-yellow-600 hover:bg-yellow-700' 
            : 'bg-gray-600 hover:bg-gray-700'
        } text-white`}
      >
        <span>🕐</span>
        <span>Clock</span>
      </button>
      
      <div className="text-sm text-gray-400 ml-4">
        Step: {simulation.currentStep}
      </div>
    </div>
  );
};

export default SimulationControls;
