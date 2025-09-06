import React, { useEffect } from 'react';
import { useCircuitStore } from './store/circuitStore';
import Canvas from './components/Canvas';
import ComponentPalette from './components/ComponentPalette';
import PropertiesPanel from './components/PropertiesPanel';
import SimulationControls from './components/SimulationControls';
import FileMenu from './components/FileMenu';
import HelpPanel from './components/HelpPanel';
import StatusBar from './components/StatusBar';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

function App() {
  const { currentCircuit, simulation, stepSimulation } = useCircuitStore();

  // Enable keyboard shortcuts
  useKeyboardShortcuts();

  // Simulation loop
  useEffect(() => {
    if (simulation.isRunning && !simulation.stepMode) {
      const interval = setInterval(() => {
        stepSimulation();
      }, 100); // 10 FPS simulation

      return () => clearInterval(interval);
    }
  }, [simulation.isRunning, simulation.stepMode, stepSimulation]);

  return (
    <div className="h-screen w-screen bg-circuit-bg flex">
      {/* Component Palette */}
      <div className="w-64 bg-component-bg border-r border-gray-600 flex flex-col">
        <div className="p-4 border-b border-gray-600">
          <h2 className="text-lg font-semibold text-white">Components</h2>
        </div>
        <ComponentPalette />
      </div>

      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="h-12 bg-component-bg border-b border-gray-600 flex items-center px-4">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold text-white">LogicForge</h1>
            <span className="text-gray-400">- {currentCircuit.name}</span>
          </div>
          <div className="flex items-center space-x-4 ml-auto">
            <FileMenu />
            <SimulationControls />
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 relative">
          <Canvas />
        </div>
      </div>

      {/* Properties Panel */}
      <div className="w-80 bg-component-bg border-l border-gray-600">
        <PropertiesPanel />
      </div>

      {/* Help Panel */}
      <HelpPanel />
      
      {/* Status Bar */}
      <StatusBar />
    </div>
  );
}

export default App;
