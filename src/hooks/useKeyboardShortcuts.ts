import { useEffect } from 'react';
import { useCircuitStore } from '../store/circuitStore';

export const useKeyboardShortcuts = () => {
  const {
    selectedComponents,
    selectedWires,
    removeComponent,
    removeWire,
    clearSelection,
    startSimulation,
    stopSimulation,
    stepSimulation,
    simulation,
  } = useCircuitStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in input fields
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key) {
        case 'Delete':
        case 'Backspace':
          // Delete selected components and wires
          selectedComponents.forEach(id => removeComponent(id));
          selectedWires.forEach(id => removeWire(id));
          clearSelection();
          break;

        case 'Escape':
          clearSelection();
          break;

        case ' ':
          // Space to toggle simulation
          e.preventDefault();
          if (simulation.isRunning) {
            stopSimulation();
          } else {
            startSimulation();
          }
          break;

        case 's':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            // Trigger save dialog (handled by FileMenu)
            const saveButton = document.querySelector('[data-save-button]') as HTMLButtonElement;
            saveButton?.click();
          }
          break;

        case 'o':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            // Trigger import dialog
            const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
            fileInput?.click();
          }
          break;

        case 'e':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            // Trigger export
            const exportButton = document.querySelector('[data-export-button]') as HTMLButtonElement;
            exportButton?.click();
          }
          break;

        case 'Enter':
          // Enter to step simulation
          if (simulation.stepMode) {
            stepSimulation();
          }
          break;

        case '?':
          // Show help panel
          const helpButton = document.querySelector('[data-help-button]') as HTMLButtonElement;
          helpButton?.click();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedComponents, selectedWires, simulation, removeComponent, removeWire, clearSelection, startSimulation, stopSimulation, stepSimulation]);
};
