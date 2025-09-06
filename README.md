# LogicForge

A web-based logic circuit editor inspired by Turing Complete. Build, simulate, and test digital logic circuits in your browser.

## Features

### Core Components
- **Logic Gates**: NAND, AND, OR, NOT, XOR
- **I/O Components**: Input switches, Output LEDs, Constants
- **Clock**: Oscillating signal generator
- **Memory**: Registers and RAM blocks
- **Custom Components**: Group circuits into reusable parts

### Editor Features
- **Drag & Drop**: Add components from the palette
- **Wire Drawing**: Connect components by clicking pins
- **Grid System**: Snap-to-grid for clean layouts
- **Selection**: Multi-select with Ctrl/Cmd+click
- **Properties Panel**: Edit component properties and values

### Simulation
- **Real-time Simulation**: Watch signals propagate through your circuit
- **Step Mode**: Debug circuits step by step
- **Clock Control**: Manual clock toggling
- **Input Controls**: Toggle input values during simulation

### File Management
- **Save/Load**: Save circuits to browser storage
- **Export/Import**: Export circuits as JSON files
- **Keyboard Shortcuts**: Quick access to common operations

## Getting Started

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm start
   ```

### Basic Usage

1. **Add Components**: Drag components from the left palette to the canvas
2. **Connect Wires**: Click on output pins and then input pins to create connections
3. **Set Values**: Select INPUT or CONSTANT components to set their values in the properties panel
4. **Run Simulation**: Click the Start button or press Space to begin simulation
5. **Step Through**: Use the Step button or Enter key to debug step by step

### Keyboard Shortcuts

- `Space`: Toggle simulation
- `Enter`: Step simulation (in step mode)
- `Delete/Backspace`: Delete selected components/wires
- `Escape`: Clear selection
- `Ctrl+S`: Save circuit
- `Ctrl+O`: Import circuit
- `Ctrl+E`: Export circuit

### Component Types

#### Logic Gates
- **NAND**: Not AND gate
- **AND**: Logical AND
- **OR**: Logical OR
- **NOT**: Logical NOT (inverter)
- **XOR**: Exclusive OR

#### I/O Components
- **Input**: User-controlled switch (toggle in properties panel)
- **Output**: LED display (shows signal state)
- **Constant**: Fixed value (0 or 1, set in properties panel)
- **Clock**: Oscillating signal (toggle with clock button)

#### Memory Components
- **Register**: N-bit storage element with load control
- **Memory**: RAM block with address, data, and load/store controls

### Building Circuits

1. **Start Simple**: Begin with basic gates and simple connections
2. **Use Constants**: Set fixed values with Constant components
3. **Add Inputs**: Use Input components for user control
4. **Monitor Outputs**: Use Output components to see results
5. **Test Thoroughly**: Use step mode to verify circuit behavior

### Advanced Features

#### Custom Components
1. Select multiple components
2. Group them into a custom component
3. Define external input/output pins
4. Save to the parts library
5. Use like any other component

#### Memory Usage
- **Registers**: Store single values, load on clock edge
- **Memory**: Addressable storage, useful for larger data

## Technical Details

- **Framework**: React with TypeScript
- **State Management**: Zustand
- **Styling**: TailwindCSS
- **Canvas**: HTML5 Canvas for rendering
- **Simulation**: Custom engine with signal propagation

## Browser Compatibility

- Chrome/Chromium (recommended)
- Firefox
- Safari
- Edge

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Acknowledgments

Inspired by the excellent game "Turing Complete" which teaches computer science through logic circuit building.
