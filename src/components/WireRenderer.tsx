import { Wire, Component, Position } from '../types';

class WireRenderer {
  static render(
    ctx: CanvasRenderingContext2D,
    wire: Wire,
    components: Component[],
    worldToScreen: (pos: Position) => Position
  ) {
    const fromComponent = components.find(c => c.id === wire.fromComponentId);
    const toComponent = components.find(c => c.id === wire.toComponentId);
    
    if (!fromComponent || !toComponent) return;
    
    const fromPin = fromComponent.pins.find(p => p.id === wire.fromPinId);
    const toPin = toComponent.pins.find(p => p.id === wire.toPinId);
    
    if (!fromPin || !toPin) return;
    
    const fromPos = worldToScreen({
      x: fromComponent.position.x + fromPin.position.x,
      y: fromComponent.position.y + fromPin.position.y,
    });
    
    const toPos = worldToScreen({
      x: toComponent.position.x + toPin.position.x,
      y: toComponent.position.y + toPin.position.y,
    });
    
    // Wire color based on value
    ctx.strokeStyle = wire.value ? '#00ff00' : '#ff0000';
    ctx.lineWidth = 2;
    
    // Draw wire with bezier curve for better appearance
    ctx.beginPath();
    ctx.moveTo(fromPos.x, fromPos.y);
    
    const controlPoint1 = {
      x: fromPos.x + (toPos.x - fromPos.x) * 0.5,
      y: fromPos.y,
    };
    const controlPoint2 = {
      x: fromPos.x + (toPos.x - fromPos.x) * 0.5,
      y: toPos.y,
    };
    
    ctx.bezierCurveTo(
      controlPoint1.x, controlPoint1.y,
      controlPoint2.x, controlPoint2.y,
      toPos.x, toPos.y
    );
    
    ctx.stroke();
  }
}

export default WireRenderer;
