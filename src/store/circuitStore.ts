import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { Component, Wire, Circuit, SimulationState, Position, ComponentType, Pin } from '../types';
import { SimulationEngine } from '../simulation/SimulationEngine';

interface CircuitStore {
  // Circuit data
  currentCircuit: Circuit;
  circuits: Circuit[];
  
  // UI state
  selectedComponents: string[];
  selectedWires: string[];
  isDragging: boolean;
  dragStart: Position | null;
  isDrawingWire: boolean;
  wireStart: { componentId: string; pinId: string } | null;
  
  // Simulation
  simulation: SimulationState;
  simulationEngine: SimulationEngine | null;
  
  // Actions
  addComponent: (type: ComponentType, position: Position, data?: any) => void;
  removeComponent: (id: string) => void;
  updateComponentPosition: (id: string, position: Position) => void;
  updateComponentName: (id: string, name: string) => void;
  
  addWire: (fromComponentId: string, fromPinId: string, toComponentId: string, toPinId: string) => void;
  removeWire: (id: string) => void;
  
  selectComponent: (id: string) => void;
  selectWire: (id: string) => void;
  clearSelection: () => void;
  
  startWireDrawing: (componentId: string, pinId: string) => void;
  endWireDrawing: (componentId: string, pinId: string) => void;
  cancelWireDrawing: () => void;
  
  startSimulation: () => void;
  stopSimulation: () => void;
  stepSimulation: () => void;
  toggleClock: () => void;
  
  saveCircuit: (name: string) => void;
  loadCircuit: (id: string) => void;
  exportCircuit: () => void;
  importCircuit: (file: File) => void;
  createCustomComponent: (name: string, selectedComponents: string[], externalPins: Pin[]) => void;
}

const createEmptyCircuit = (): Circuit => ({
  id: uuidv4(),
  name: 'Untitled Circuit',
  components: [],
  wires: [],
  isGrouped: false,
});

export const useCircuitStore = create<CircuitStore>((set, get) => ({
  currentCircuit: createEmptyCircuit(),
  circuits: [],
  
  selectedComponents: [],
  selectedWires: [],
  isDragging: false,
  dragStart: null,
  isDrawingWire: false,
  wireStart: null,
  
  simulation: {
    isRunning: false,
    stepMode: false,
    currentStep: 0,
    clockValue: false,
  },
  simulationEngine: null,
  
  addComponent: (type: ComponentType, position: Position, data?: any) => {
    const component = createComponent(type, position, data);
    set((state) => ({
      currentCircuit: {
        ...state.currentCircuit,
        components: [...state.currentCircuit.components, component],
      },
    }));
  },
  
  removeComponent: (id: string) => {
    set((state) => ({
      currentCircuit: {
        ...state.currentCircuit,
        components: state.currentCircuit.components.filter(c => c.id !== id),
        wires: state.currentCircuit.wires.filter(w => 
          w.fromComponentId !== id && w.toComponentId !== id
        ),
      },
      selectedComponents: state.selectedComponents.filter(c => c !== id),
    }));
  },
  
  updateComponentPosition: (id: string, position: Position) => {
    set((state) => ({
      currentCircuit: {
        ...state.currentCircuit,
        components: state.currentCircuit.components.map(c =>
          c.id === id ? { ...c, position } : c
        ),
      },
    }));
  },
  
  updateComponentName: (id: string, name: string) => {
    set((state) => ({
      currentCircuit: {
        ...state.currentCircuit,
        components: state.currentCircuit.components.map(c =>
          c.id === id ? { ...c, name } : c
        ),
      },
    }));
  },
  
  addWire: (fromComponentId: string, fromPinId: string, toComponentId: string, toPinId: string) => {
    const wire: Wire = {
      id: uuidv4(),
      fromComponentId,
      fromPinId,
      toComponentId,
      toPinId,
      value: false,
    };
    
    set((state) => ({
      currentCircuit: {
        ...state.currentCircuit,
        wires: [...state.currentCircuit.wires, wire],
      },
    }));
  },
  
  removeWire: (id: string) => {
    set((state) => ({
      currentCircuit: {
        ...state.currentCircuit,
        wires: state.currentCircuit.wires.filter(w => w.id !== id),
        selectedWires: state.selectedWires.filter(w => w !== id),
      },
    }));
  },
  
  selectComponent: (id: string) => {
    set((state) => ({
      selectedComponents: state.selectedComponents.includes(id)
        ? state.selectedComponents.filter(c => c !== id)
        : [...state.selectedComponents, id],
    }));
  },
  
  selectWire: (id: string) => {
    set((state) => ({
      selectedWires: state.selectedWires.includes(id)
        ? state.selectedWires.filter(w => w !== id)
        : [...state.selectedWires, id],
    }));
  },
  
  clearSelection: () => {
    set({ selectedComponents: [], selectedWires: [] });
  },
  
  startWireDrawing: (componentId: string, pinId: string) => {
    set({ isDrawingWire: true, wireStart: { componentId, pinId } });
  },
  
  endWireDrawing: (componentId: string, pinId: string) => {
    const { wireStart } = get();
    if (wireStart && wireStart.componentId !== componentId) {
      get().addWire(wireStart.componentId, wireStart.pinId, componentId, pinId);
    }
    set({ isDrawingWire: false, wireStart: null });
  },
  
  cancelWireDrawing: () => {
    set({ isDrawingWire: false, wireStart: null });
  },
  
  startSimulation: () => {
    set((state) => {
      const engine = new SimulationEngine(state.currentCircuit);
      return {
        simulation: { ...state.simulation, isRunning: true },
        simulationEngine: engine,
      };
    });
  },
  
  stopSimulation: () => {
    set((state) => ({
      simulation: { ...state.simulation, isRunning: false },
      simulationEngine: null,
    }));
  },
  
  stepSimulation: () => {
    set((state) => {
      if (state.simulationEngine) {
        state.simulationEngine.step();
      }
      return {
        simulation: { ...state.simulation, currentStep: state.simulation.currentStep + 1 },
      };
    });
  },
  
  toggleClock: () => {
    set((state) => {
      const newClockValue = !state.simulation.clockValue;
      if (state.simulationEngine) {
        state.simulationEngine.setClockValue(newClockValue);
      }
      return {
        simulation: { ...state.simulation, clockValue: newClockValue },
      };
    });
  },
  
  saveCircuit: (name: string) => {
    const { currentCircuit } = get();
    const circuit = { ...currentCircuit, name };
    set((state) => ({
      circuits: [...state.circuits, circuit],
      currentCircuit: circuit,
    }));
  },
  
  loadCircuit: (id: string) => {
    const { circuits } = get();
    const circuit = circuits.find(c => c.id === id);
    if (circuit) {
      set({ currentCircuit: circuit });
    }
  },

  exportCircuit: () => {
    const { currentCircuit } = get();
    const dataStr = JSON.stringify(currentCircuit, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentCircuit.name}.json`;
    link.click();
    URL.revokeObjectURL(url);
  },

  importCircuit: (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const circuit = JSON.parse(e.target?.result as string);
        set({ currentCircuit: circuit });
      } catch (error) {
        console.error('Failed to import circuit:', error);
        alert('Failed to import circuit. Please check the file format.');
      }
    };
    reader.readAsText(file);
  },
  
  createCustomComponent: (name: string, selectedComponents: string[], externalPins: Pin[]) => {
    // Implementation for creating custom components will be added later
    console.log('Creating custom component:', name, selectedComponents, externalPins);
  },
}));

// Helper function to create components
function createComponent(type: ComponentType, position: Position, data?: any): Component {
  const id = uuidv4();
  const baseComponent = {
    id,
    type,
    name: `${type}_${id.slice(0, 4)}`,
    position,
    pins: [] as Pin[],
    width: 80,
    height: 60,
    data,
  };

  switch (type) {
    case 'NAND':
      return {
        ...baseComponent,
        pins: [
          { id: uuidv4(), name: 'A', position: { x: 0, y: 20 }, isInput: true, value: false },
          { id: uuidv4(), name: 'B', position: { x: 0, y: 40 }, isInput: true, value: false },
          { id: uuidv4(), name: 'OUT', position: { x: 80, y: 30 }, isInput: false, value: false },
        ],
      };
    
    case 'AND':
      return {
        ...baseComponent,
        pins: [
          { id: uuidv4(), name: 'A', position: { x: 0, y: 20 }, isInput: true, value: false },
          { id: uuidv4(), name: 'B', position: { x: 0, y: 40 }, isInput: true, value: false },
          { id: uuidv4(), name: 'OUT', position: { x: 80, y: 30 }, isInput: false, value: false },
        ],
      };
    
    case 'OR':
      return {
        ...baseComponent,
        pins: [
          { id: uuidv4(), name: 'A', position: { x: 0, y: 20 }, isInput: true, value: false },
          { id: uuidv4(), name: 'B', position: { x: 0, y: 40 }, isInput: true, value: false },
          { id: uuidv4(), name: 'OUT', position: { x: 80, y: 30 }, isInput: false, value: false },
        ],
      };
    
    case 'NOT':
      return {
        ...baseComponent,
        pins: [
          { id: uuidv4(), name: 'IN', position: { x: 0, y: 30 }, isInput: true, value: false },
          { id: uuidv4(), name: 'OUT', position: { x: 80, y: 30 }, isInput: false, value: false },
        ],
      };
    
    case 'XOR':
      return {
        ...baseComponent,
        pins: [
          { id: uuidv4(), name: 'A', position: { x: 0, y: 20 }, isInput: true, value: false },
          { id: uuidv4(), name: 'B', position: { x: 0, y: 40 }, isInput: true, value: false },
          { id: uuidv4(), name: 'OUT', position: { x: 80, y: 30 }, isInput: false, value: false },
        ],
      };
    
    case 'CONSTANT':
      return {
        ...baseComponent,
        pins: [
          { id: uuidv4(), name: 'OUT', position: { x: 80, y: 30 }, isInput: false, value: data?.value || false },
        ],
        data: { value: data?.value || false },
      };
    
    case 'CLOCK':
      return {
        ...baseComponent,
        pins: [
          { id: uuidv4(), name: 'OUT', position: { x: 80, y: 30 }, isInput: false, value: false },
        ],
      };
    
    case 'INPUT':
      return {
        ...baseComponent,
        pins: [
          { id: uuidv4(), name: 'OUT', position: { x: 80, y: 30 }, isInput: false, value: false },
        ],
        data: { value: false },
      };
    
    case 'OUTPUT':
      return {
        ...baseComponent,
        pins: [
          { id: uuidv4(), name: 'IN', position: { x: 0, y: 30 }, isInput: true, value: false },
        ],
      };
    
    case 'REGISTER':
      const registerWidth = data?.width || 8;
      return {
        ...baseComponent,
        width: 100,
        height: 80,
        pins: [
          { id: uuidv4(), name: 'LOAD', position: { x: 0, y: 15 }, isInput: true, value: false },
          { id: uuidv4(), name: 'DATA', position: { x: 0, y: 40 }, isInput: true, value: false },
          { id: uuidv4(), name: 'OUT', position: { x: 100, y: 40 }, isInput: false, value: false },
        ],
        data: { width: registerWidth, value: 0 },
      };
    
    case 'MEMORY':
      return {
        ...baseComponent,
        width: 120,
        height: 100,
        pins: [
          { id: uuidv4(), name: 'ADDR', position: { x: 0, y: 20 }, isInput: true, value: false },
          { id: uuidv4(), name: 'DATA', position: { x: 0, y: 50 }, isInput: true, value: false },
          { id: uuidv4(), name: 'LOAD', position: { x: 0, y: 80 }, isInput: true, value: false },
          { id: uuidv4(), name: 'OUT', position: { x: 120, y: 50 }, isInput: false, value: false },
        ],
        data: { size: data?.size || 256, width: data?.width || 8 },
      };
    
    default:
      return baseComponent;
  }
}
