import React from 'react';
import { useCircuitStore } from '../store/circuitStore';

const PropertiesPanel: React.FC = () => {
  const { 
    currentCircuit, 
    selectedComponents, 
    selectedWires,
    updateComponentName,
    removeComponent,
    removeWire,
    simulationEngine
  } = useCircuitStore();

  const selectedComponent = selectedComponents.length === 1 
    ? currentCircuit.components.find(c => c.id === selectedComponents[0])
    : null;

  const selectedWire = selectedWires.length === 1
    ? currentCircuit.wires.find(w => w.id === selectedWires[0])
    : null;

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (selectedComponent) {
      updateComponentName(selectedComponent.id, e.target.value);
    }
  };

  const handleDeleteComponent = () => {
    if (selectedComponent) {
      removeComponent(selectedComponent.id);
    }
  };

  const handleDeleteWire = () => {
    if (selectedWire) {
      removeWire(selectedWire.id);
    }
  };

  const handleInputToggle = (value: boolean) => {
    if (selectedComponent && simulationEngine) {
      if (selectedComponent.type === 'INPUT') {
        simulationEngine.setInputValue(selectedComponent.id, value);
      } else if (selectedComponent.type === 'CONSTANT') {
        simulationEngine.setConstantValue(selectedComponent.id, value);
      }
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-600">
        <h2 className="text-lg font-semibold text-white">Properties</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        {selectedComponent ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Component Name
              </label>
              <input
                type="text"
                value={selectedComponent.name}
                onChange={handleNameChange}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Type
              </label>
              <div className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white">
                {selectedComponent.type}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Position
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">X</label>
                  <div className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white text-sm">
                    {Math.round(selectedComponent.position.x)}
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Y</label>
                  <div className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white text-sm">
                    {Math.round(selectedComponent.position.y)}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Input controls for INPUT and CONSTANT components */}
            {(selectedComponent.type === 'INPUT' || selectedComponent.type === 'CONSTANT') && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Value
                </label>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleInputToggle(false)}
                    className={`flex-1 px-3 py-2 rounded-md transition-colors ${
                      !selectedComponent.data?.value 
                        ? 'bg-red-600 text-white' 
                        : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                    }`}
                  >
                    LOW (0)
                  </button>
                  <button
                    onClick={() => handleInputToggle(true)}
                    className={`flex-1 px-3 py-2 rounded-md transition-colors ${
                      selectedComponent.data?.value 
                        ? 'bg-green-600 text-white' 
                        : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                    }`}
                  >
                    HIGH (1)
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Pins
              </label>
              <div className="space-y-2">
                {selectedComponent.pins.map(pin => (
                  <div key={pin.id} className="flex items-center justify-between p-2 bg-gray-700 rounded">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${pin.value ? 'bg-green-500' : 'bg-red-500'}`} />
                      <span className="text-sm text-white">{pin.name}</span>
                      <span className="text-xs text-gray-400">
                        {pin.isInput ? 'IN' : 'OUT'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400">
                      {pin.value ? 'HIGH' : 'LOW'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="pt-4 border-t border-gray-600">
              <button
                onClick={handleDeleteComponent}
                className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors"
              >
                Delete Component
              </button>
            </div>
          </div>
        ) : selectedWire ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Wire
              </label>
              <div className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white">
                {selectedWire.fromComponentId.slice(0, 8)} → {selectedWire.toComponentId.slice(0, 8)}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Value
              </label>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${selectedWire.value ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-white">{selectedWire.value ? 'HIGH' : 'LOW'}</span>
              </div>
            </div>
            
            <div className="pt-4 border-t border-gray-600">
              <button
                onClick={handleDeleteWire}
                className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors"
              >
                Delete Wire
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-400 py-8">
            <div className="text-4xl mb-4">⚡</div>
            <p>Select a component or wire to view properties</p>
          </div>
        )}
      </div>
      
      <div className="p-4 border-t border-gray-600">
        <div className="text-xs text-gray-400 space-y-1">
          <div>Components: {currentCircuit.components.length}</div>
          <div>Wires: {currentCircuit.wires.length}</div>
          <div>Selected: {selectedComponents.length + selectedWires.length}</div>
        </div>
      </div>
    </div>
  );
};

export default PropertiesPanel;
