import React, { useRef } from 'react';
import { useCircuitStore } from '../store/circuitStore';

const FileMenu: React.FC = () => {
  const { 
    currentCircuit, 
    circuits, 
    saveCircuit, 
    loadCircuit, 
    exportCircuit, 
    importCircuit 
  } = useCircuitStore();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showSaveDialog, setShowSaveDialog] = React.useState(false);
  const [circuitName, setCircuitName] = React.useState(currentCircuit.name);

  const handleSave = () => {
    if (circuitName.trim()) {
      saveCircuit(circuitName.trim());
      setShowSaveDialog(false);
    }
  };

  const handleLoad = (circuitId: string) => {
    loadCircuit(circuitId);
    setCircuitName(currentCircuit.name);
  };

  const handleExport = () => {
    exportCircuit();
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importCircuit(file);
      setCircuitName(currentCircuit.name);
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <div className="relative">
        <button
          onClick={() => setShowSaveDialog(true)}
          data-save-button
          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors"
        >
          Save
        </button>
        
        {showSaveDialog && (
          <div className="absolute top-full left-0 mt-2 w-64 bg-gray-800 border border-gray-600 rounded-lg p-4 z-10">
            <h3 className="text-white font-medium mb-2">Save Circuit</h3>
            <input
              type="text"
              value={circuitName}
              onChange={(e) => setCircuitName(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm mb-3"
              placeholder="Circuit name"
              autoFocus
            />
            <div className="flex space-x-2">
              <button
                onClick={handleSave}
                className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm"
              >
                Save
              </button>
              <button
                onClick={() => setShowSaveDialog(false)}
                className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white rounded text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="relative">
        <button className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white rounded text-sm transition-colors">
          Load
        </button>
        <div className="absolute top-full left-0 mt-2 w-48 bg-gray-800 border border-gray-600 rounded-lg p-2 z-10">
          {circuits.length === 0 ? (
            <div className="text-gray-400 text-sm p-2">No saved circuits</div>
          ) : (
            <div className="space-y-1">
              {circuits.map(circuit => (
                <button
                  key={circuit.id}
                  onClick={() => handleLoad(circuit.id)}
                  className="w-full text-left px-2 py-1 text-white hover:bg-gray-700 rounded text-sm"
                >
                  {circuit.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <button
        onClick={handleExport}
        data-export-button
        className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm transition-colors"
      >
        Export
      </button>

      <button
        onClick={handleImport}
        className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-sm transition-colors"
      >
        Import
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
};

export default FileMenu;
