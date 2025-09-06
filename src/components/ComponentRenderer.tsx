import { Component, Position } from '../types';

class ComponentRenderer {
  static render(
    ctx: CanvasRenderingContext2D,
    component: Component,
    worldToScreen: (pos: Position) => Position,
    isSelected: boolean = false,
    isHovered: boolean = false,
    isDragHandleHovered: boolean = false
  ) {
    const screenPos = worldToScreen(component.position);
    
    // Draw component body with rounded corners
    ctx.fillStyle = isSelected ? '#4a5568' : isHovered ? '#3a3a3a' : '#2d2d2d';
    ctx.strokeStyle = isSelected ? '#60a5fa' : isHovered ? '#90cdf4' : '#4a5568';
    ctx.lineWidth = isSelected ? 2 : 1;
    
    // Draw rounded rectangle
    this.drawRoundedRect(ctx, screenPos.x, screenPos.y, component.width, component.height, 8);
    ctx.fill();
    ctx.stroke();
    
    // Draw drag handle in top left
    this.drawDragHandle(ctx, screenPos.x + 8, screenPos.y + 8, isDragHandleHovered);
    
    // Draw component icon based on type
    this.drawComponentIcon(ctx, component.type, screenPos.x + component.width / 2, screenPos.y + 20);
    
    // Draw component name
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(
      component.name,
      screenPos.x + component.width / 2,
      screenPos.y + component.height - 8
    );
    
    // Draw pins
    component.pins.forEach(pin => {
      this.renderPin(ctx, pin, screenPos);
    });
  }
  
  static renderPin(
    ctx: CanvasRenderingContext2D,
    pin: any,
    componentScreenPos: Position
  ) {
    const pinPos = {
      x: componentScreenPos.x + pin.position.x,
      y: componentScreenPos.y + pin.position.y,
    };
    
    // Pin circle with better visibility
    ctx.fillStyle = pin.value ? '#00ff00' : '#ff0000';
    ctx.beginPath();
    ctx.arc(pinPos.x, pinPos.y, 6, 0, 2 * Math.PI);
    ctx.fill();
    
    // Pin border
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Pin label with better positioning
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = pin.isInput ? 'right' : 'left';
    ctx.fillText(
      pin.name,
      pinPos.x + (pin.isInput ? -10 : 10),
      pinPos.y + 4
    );
  }

  static drawRoundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  static drawDragHandle(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    isHovered: boolean = false
  ) {
    // Draw background circle for drag handle
    ctx.fillStyle = isHovered ? '#60a5fa' : '#9ca3af';
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, 2 * Math.PI);
    ctx.fill();
    
    // Draw handle icon
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('⋮⋮', x, y + 2);
  }

  static drawComponentIcon(
    ctx: CanvasRenderingContext2D,
    type: string,
    x: number,
    y: number
  ) {
    ctx.fillStyle = '#60a5fa';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    
    let icon = '';
    switch (type) {
      case 'NAND':
        icon = '⊼';
        break;
      case 'AND':
        icon = '∧';
        break;
      case 'OR':
        icon = '∨';
        break;
      case 'NOT':
        icon = '¬';
        break;
      case 'XOR':
        icon = '⊕';
        break;
      case 'CONSTANT':
        icon = '0/1';
        break;
      case 'CLOCK':
        icon = '⏰';
        break;
      case 'INPUT':
        icon = '→';
        break;
      case 'OUTPUT':
        icon = '●';
        break;
      case 'REGISTER':
        icon = 'R';
        break;
      case 'MEMORY':
        icon = 'M';
        break;
      default:
        icon = '?';
    }
    
    ctx.fillText(icon, x, y);
  }
}

export default ComponentRenderer;
