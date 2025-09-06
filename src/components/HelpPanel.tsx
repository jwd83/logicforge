import React, { useState } from 'react';

const HelpPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        data-help-button
        className="fixed bottom-4 right-4 w-12 h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center text-xl shadow-lg z-50"
        title="Help"
      >
        ?
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 max-w-2xl max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">LogicForge Help</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        <div className="space-y-4 text-gray-300">
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">Getting Started</h3>
            <ul className="list-disc list-inside space-y-1">
              <li>Drag components from the left palette to the canvas</li>
              <li>Click on output pins, then input pins to create wires</li>
              <li>Select components to edit properties in the right panel</li>
              <li>Press Space to start/stop simulation</li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-white mb-2">Keyboard Shortcuts</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><kbd className="bg-gray-700 px-2 py-1 rounded">Space</kbd> Toggle simulation</div>
              <div><kbd className="bg-gray-700 px-2 py-1 rounded">Enter</kbd> Step simulation</div>
              <div><kbd className="bg-gray-700 px-2 py-1 rounded">Delete</kbd> Delete selected</div>
              <div><kbd className="bg-gray-700 px-2 py-1 rounded">Escape</kbd> Clear selection</div>
              <div><kbd className="bg-gray-700 px-2 py-1 rounded">Ctrl+S</kbd> Save circuit</div>
              <div><kbd className="bg-gray-700 px-2 py-1 rounded">Ctrl+O</kbd> Import circuit</div>
              <div><kbd className="bg-gray-700 px-2 py-1 rounded">Ctrl+E</kbd> Export circuit</div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-white mb-2">Component Types</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><strong>NAND/AND/OR/NOT/XOR:</strong> Logic gates</div>
              <div><strong>Input:</strong> User-controlled switch</div>
              <div><strong>Output:</strong> LED display</div>
              <div><strong>Constant:</strong> Fixed value (0/1)</div>
              <div><strong>Clock:</strong> Oscillating signal</div>
              <div><strong>Register:</strong> N-bit storage</div>
              <div><strong>Memory:</strong> RAM block</div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-white mb-2">Tips</h3>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>Use step mode to debug complex circuits</li>
              <li>Constants and Inputs can be toggled during simulation</li>
              <li>Wires show signal state with color (green=high, red=low)</li>
              <li>Components snap to grid for clean layouts</li>
              <li>Hold Ctrl/Cmd to multi-select components</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpPanel;
