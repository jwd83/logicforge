import { Component, Wire, Circuit } from '../types';

export class SimulationEngine {
  private circuit: Circuit;
  private components: Map<string, Component>;
  private wires: Map<string, Wire>;
  private componentConnections!: Map<string, { inputs: Wire[]; outputs: Wire[] }>;

  constructor(circuit: Circuit) {
    this.circuit = circuit;
    this.components = new Map(circuit.components.map(c => [c.id, c]));
    this.wires = new Map(circuit.wires.map(w => [w.id, w]));
    this.buildConnectionMap();
  }

  private buildConnectionMap() {
    this.componentConnections = new Map();
    
    this.components.forEach((component, componentId) => {
      const inputs = this.circuit.wires.filter(w => w.toComponentId === componentId);
      const outputs = this.circuit.wires.filter(w => w.fromComponentId === componentId);
      
      this.componentConnections.set(componentId, { inputs, outputs });
    });
  }

  public step(): void {
    // Reset all component pin values
    this.components.forEach(component => {
      component.pins.forEach(pin => {
        pin.value = false;
      });
    });

    // Process components in topological order
    const processed = new Set<string>();
    const toProcess = Array.from(this.components.keys());

    while (toProcess.length > 0) {
      const componentId = toProcess.shift()!;
      if (processed.has(componentId)) continue;

      const component = this.components.get(componentId)!;
      const connections = this.componentConnections.get(componentId)!;

      // Check if all input dependencies are processed
      const inputDependencies = connections.inputs
        .map(wire => this.components.get(wire.fromComponentId))
        .filter(comp => comp && !processed.has(comp!.id));

      if (inputDependencies.length > 0) {
        toProcess.push(componentId); // Put back for later processing
        continue;
      }

      // Process this component
      this.processComponent(component);
      processed.add(componentId);
    }

    // Update wire values
    this.updateWireValues();
  }

  private processComponent(component: Component): void {
    const connections = this.componentConnections.get(component.id)!;
    
    // Get input values from connected wires
    const inputValues = connections.inputs.map(wire => {
      const fromComponent = this.components.get(wire.fromComponentId);
      const fromPin = fromComponent?.pins.find(p => p.id === wire.fromPinId);
      return fromPin?.value || false;
    });

    // Apply component logic
    const outputValues = this.applyComponentLogic(component, inputValues);

    // Update output pins
    component.pins.forEach((pin, index) => {
      if (!pin.isInput) {
        pin.value = outputValues[index] || false;
      }
    });
  }

  private applyComponentLogic(component: Component, inputValues: boolean[]): boolean[] {
    switch (component.type) {
      case 'NAND':
        return [!inputValues[0] || !inputValues[1]];
      
      case 'AND':
        return [inputValues[0] && inputValues[1]];
      
      case 'OR':
        return [inputValues[0] || inputValues[1]];
      
      case 'NOT':
        return [!inputValues[0]];
      
      case 'XOR':
        return [inputValues[0] !== inputValues[1]];
      
      case 'CONSTANT':
        return [component.data?.value || false];
      
      case 'CLOCK':
        // Clock value is managed externally
        return [component.data?.value || false];
      
      case 'INPUT':
        return [component.data?.value || false];
      
      case 'OUTPUT':
        return [inputValues[0]];
      
      case 'REGISTER':
        // Simple register: output current value, update on load
        const load = inputValues[0];
        const data = inputValues[1];
        if (load) {
          component.data = { ...component.data, value: data ? 1 : 0 };
        }
        return [component.data?.value === 1];
      
      case 'MEMORY':
        // Simple memory: address, data, load
        const addr = inputValues[0] ? 1 : 0; // Simplified to 1-bit address
        const memData = inputValues[1];
        const memLoad = inputValues[2];
        
        if (!component.data) {
          component.data = { memory: new Map(), size: 256, width: 8 };
        }
        
        if (memLoad) {
          component.data.memory.set(addr, memData ? 1 : 0);
        }
        
        const memValue = component.data.memory.get(addr) || 0;
        return [memValue === 1];
      
      default:
        return [false];
    }
  }

  private updateWireValues(): void {
    this.wires.forEach(wire => {
      const fromComponent = this.components.get(wire.fromComponentId);
      const fromPin = fromComponent?.pins.find(p => p.id === wire.fromPinId);
      wire.value = fromPin?.value || false;
    });
  }

  public setInputValue(componentId: string, value: boolean): void {
    const component = this.components.get(componentId);
    if (component && component.type === 'INPUT') {
      component.data = { ...component.data, value };
    }
  }

  public setConstantValue(componentId: string, value: boolean): void {
    const component = this.components.get(componentId);
    if (component && component.type === 'CONSTANT') {
      component.data = { ...component.data, value };
    }
  }

  public setClockValue(value: boolean): void {
    this.components.forEach(component => {
      if (component.type === 'CLOCK') {
        component.data = { ...component.data, value };
      }
    });
  }

  public getOutputValue(componentId: string): boolean {
    const component = this.components.get(componentId);
    if (component && component.type === 'OUTPUT') {
      const outputPin = component.pins.find(p => !p.isInput);
      return outputPin?.value || false;
    }
    return false;
  }
}
