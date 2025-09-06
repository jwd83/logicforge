export interface Position {
  x: number;
  y: number;
}

export interface Pin {
  id: string;
  name: string;
  position: Position;
  isInput: boolean;
  value: boolean;
}

export interface Component {
  id: string;
  type: string;
  name: string;
  position: Position;
  pins: Pin[];
  width: number;
  height: number;
  data?: any; // For component-specific data (e.g., memory size, register width)
}

export interface Wire {
  id: string;
  fromComponentId: string;
  fromPinId: string;
  toComponentId: string;
  toPinId: string;
  value: boolean;
}

export interface Circuit {
  id: string;
  name: string;
  components: Component[];
  wires: Wire[];
  isGrouped: boolean;
  externalPins?: Pin[];
}

export interface SimulationState {
  isRunning: boolean;
  stepMode: boolean;
  currentStep: number;
  clockValue: boolean;
}

export type ComponentType = 
  | 'NAND' 
  | 'AND' 
  | 'OR' 
  | 'NOT' 
  | 'XOR' 
  | 'CONSTANT' 
  | 'CLOCK' 
  | 'INPUT' 
  | 'OUTPUT' 
  | 'REGISTER' 
  | 'MEMORY' 
  | 'CUSTOM';

export interface ComponentDefinition {
  type: ComponentType;
  name: string;
  width: number;
  height: number;
  inputPins: string[];
  outputPins: string[];
  logic?: (inputs: boolean[]) => boolean[];
  isCustom?: boolean;
  customCircuit?: Circuit;
}
