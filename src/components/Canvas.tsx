import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useCircuitStore } from '../store/circuitStore';
import { Position } from '../types';
import ComponentRenderer from './ComponentRenderer';
import WireRenderer from './WireRenderer';

const GRID_SIZE = 20;
const SNAP_TO_GRID = true;

const Canvas: React.FC = () => {
  // Track which components are being dragged
  const [draggedComponentIds, setDraggedComponentIds] = useState<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [viewOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<Position | null>(null);
  const [dragStartPositions, setDragStartPositions] = useState<{[id: string]: Position}>({});
  const [hoveredPin, setHoveredPin] = useState<{componentId: string, pinId: string} | null>(null);
  const [hoveredDragHandle, setHoveredDragHandle] = useState<string | null>(null);

  const {
    currentCircuit,
    selectedComponents,
    isDrawingWire,
    wireStart,
    startWireDrawing,
    endWireDrawing,
    cancelWireDrawing,
    selectComponent,
    clearSelection,
    updateComponentPosition,
    addComponent,
  } = useCircuitStore();

  // Initialize canvas size
  useEffect(() => {
    const updateSize = () => {
      if (canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        setCanvasSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Draw grid
  const drawGrid = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1;

    const startX = viewOffset.x % GRID_SIZE;
    const startY = viewOffset.y % GRID_SIZE;

    for (let x = startX; x < canvasSize.width; x += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvasSize.height);
      ctx.stroke();
    }

    for (let y = startY; y < canvasSize.height; y += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasSize.width, y);
      ctx.stroke();
    }
  }, [canvasSize, viewOffset]);

  // Snap position to grid
  const snapToGrid = useCallback((pos: Position): Position => {
    if (!SNAP_TO_GRID) return pos;
    return {
      x: Math.round(pos.x / GRID_SIZE) * GRID_SIZE,
      y: Math.round(pos.y / GRID_SIZE) * GRID_SIZE,
    };
  }, []);

  // Convert screen coordinates to world coordinates
  const screenToWorld = useCallback((screenPos: Position): Position => {
    return {
      x: screenPos.x - viewOffset.x,
      y: screenPos.y - viewOffset.y,
    };
  }, [viewOffset]);

  // Convert world coordinates to screen coordinates
  const worldToScreen = useCallback((worldPos: Position): Position => {
    return {
      x: worldPos.x + viewOffset.x,
      y: worldPos.y + viewOffset.y,
    };
  }, [viewOffset]);

  // Handle mouse down
  const handleMouseDown = (e: React.MouseEvent) => {
    // Prevent default drag behavior
    e.preventDefault();

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const screenPos = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    // Check if clicking on a pin first
    let clickedPin = null;
    let clickedComponent = null;

    for (const comp of currentCircuit.components) {
      const screenCompPos = worldToScreen(comp.position);
      for (const pin of comp.pins) {
        const pinScreenPos = {
          x: screenCompPos.x + pin.position.x,
          y: screenCompPos.y + pin.position.y,
        };
        const distance = Math.sqrt(
          Math.pow(screenPos.x - pinScreenPos.x, 2) +
          Math.pow(screenPos.y - pinScreenPos.y, 2)
        );
        if (distance <= 10) { // Pin click radius
          clickedPin = pin;
          clickedComponent = comp;
          break;
        }
      }
      if (clickedPin) break;
    }

    if (clickedPin && clickedComponent) {
      // Handle pin clicking for wire drawing
      if (isDrawingWire && wireStart) {
        // Only connect if it's a different pin and compatible
        if (wireStart.componentId !== clickedComponent.id) {
          const startPin = currentCircuit.components
            .find(c => c.id === wireStart.componentId)
            ?.pins.find(p => p.id === wireStart.pinId);

          if (startPin && startPin.isInput !== clickedPin.isInput) {
            endWireDrawing(clickedComponent.id, clickedPin.id);
          } else {
            cancelWireDrawing();
          }
        } else {
          cancelWireDrawing();
        }
      } else if (!clickedPin.isInput) {
        // Start wire drawing from output pin
        startWireDrawing(clickedComponent.id, clickedPin.id);
      }
    } else {
      // Check if clicking on a component body or drag handle
      const clickedComponent = currentCircuit.components.find(comp => {
        const screenCompPos = worldToScreen(comp.position);
        return (
          screenPos.x >= screenCompPos.x &&
          screenPos.x <= screenCompPos.x + comp.width &&
          screenPos.y >= screenCompPos.y &&
          screenPos.y <= screenCompPos.y + comp.height
        );
      });

      if (clickedComponent) {
        const screenCompPos = worldToScreen(clickedComponent.position);
        const dragHandleArea = {
          x: screenCompPos.x - 20, // 16px to the left, plus 4px padding
          y: screenCompPos.y + 4,
          width: 20,
          height: 20
        };

        const isDragHandle = (
          screenPos.x >= dragHandleArea.x &&
          screenPos.x <= dragHandleArea.x + dragHandleArea.width &&
          screenPos.y >= dragHandleArea.y &&
          screenPos.y <= dragHandleArea.y + dragHandleArea.height
        );

        if (isDragHandle) {
          clearSelection();
          selectComponent(clickedComponent.id);
          setIsDragging(true);
          setDragStart(screenPos);
          setDraggedComponentIds([clickedComponent.id]);
          // Store the original position(s) for accurate dragging
          setDragStartPositions({
            [clickedComponent.id]: { ...clickedComponent.position }
          });
        } else {
          clearSelection();
          selectComponent(clickedComponent.id);
        }
      } else {
        clearSelection();
        cancelWireDrawing();
      }
    }
  };

  // Handle mouse move
  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const screenPos = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    // Check for pin hover
    let foundPin = null;
    for (const comp of currentCircuit.components) {
      const screenCompPos = worldToScreen(comp.position);
      for (const pin of comp.pins) {
        const pinScreenPos = {
          x: screenCompPos.x + pin.position.x,
          y: screenCompPos.y + pin.position.y,
        };
        const distance = Math.sqrt(
          Math.pow(screenPos.x - pinScreenPos.x, 2) +
          Math.pow(screenPos.y - pinScreenPos.y, 2)
        );
        if (distance <= 12) { // Slightly larger hover radius
          foundPin = { componentId: comp.id, pinId: pin.id };
          break;
        }
      }
      if (foundPin) break;
    }
    setHoveredPin(foundPin);

    // Check for drag handle hover (match mouseDown area)
    let foundDragHandle = null;
    for (const comp of currentCircuit.components) {
      const screenCompPos = worldToScreen(comp.position);
      const dragHandleArea = {
        x: screenCompPos.x - 20, // match mouseDown
        y: screenCompPos.y + 4,
        width: 20,
        height: 20
      };
      if (
        screenPos.x >= dragHandleArea.x &&
        screenPos.x <= dragHandleArea.x + dragHandleArea.width &&
        screenPos.y >= dragHandleArea.y &&
        screenPos.y <= dragHandleArea.y + dragHandleArea.height
      ) {
        foundDragHandle = comp.id;
        break;
      }
    }
    setHoveredDragHandle(foundDragHandle);

    if (isDragging && draggedComponentIds.length > 0 && dragStart) {
      // Calculate delta from original dragStart
      const delta = {
        x: screenPos.x - dragStart.x,
        y: screenPos.y - dragStart.y,
      };
      // Move only the dragged components (no snap during drag)
      draggedComponentIds.forEach(componentId => {
        const startPos = dragStartPositions[componentId];
        if (startPos) {
          const newPos = {
            x: startPos.x + delta.x,
            y: startPos.y + delta.y,
          };
          updateComponentPosition(componentId, newPos);
        }
      });
    }
  };

  // Handle mouse up
  const handleMouseUp = () => {
    // Snap to grid on drop
    if (draggedComponentIds.length > 0) {
      draggedComponentIds.forEach(componentId => {
        const component = currentCircuit.components.find(c => c.id === componentId);
        if (component) {
          const snapped = snapToGrid(component.position);
          updateComponentPosition(componentId, snapped);
        }
      });
    }
  setIsDragging(false);
  setDragStart(null);
  setDraggedComponentIds([]);
  setDragStartPositions({});
  };

  // Handle double click to add component
  const handleDoubleClick = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const screenPos = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    const worldPos = snapToGrid(screenToWorld(screenPos));

    // Add a default component (NAND gate) on double click
    addComponent('NAND', worldPos);
  };


  // Render canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);

    // Draw grid
    drawGrid(ctx);

    // Draw components
    currentCircuit.components.forEach(component => {
      const isHovered = hoveredPin?.componentId === component.id;
      const isDragHandleHovered = hoveredDragHandle === component.id;
      // Highlight dragged component visually
      const isBeingDragged = draggedComponentIds.includes(component.id);
      ComponentRenderer.render(
        ctx,
        component,
        worldToScreen,
        selectedComponents.includes(component.id) || isBeingDragged,
        isHovered,
        isDragHandleHovered
      );
    });

    // Draw wires
    currentCircuit.wires.forEach(wire => {
      WireRenderer.render(ctx, wire, currentCircuit.components, worldToScreen);
    });

    // Draw wire being drawn
    if (isDrawingWire && wireStart) {
      const rect = canvas.getBoundingClientRect();
      const mousePos = {
        x: (window as any).lastMouseX - rect.left,
        y: (window as any).lastMouseY - rect.top,
      };

      const startComponent = currentCircuit.components.find(c => c.id === wireStart.componentId);
      if (startComponent) {
        const startPin = startComponent.pins.find(p => p.id === wireStart.pinId);
        if (startPin) {
          const startPos = worldToScreen({
            x: startComponent.position.x + startPin.position.x,
            y: startComponent.position.y + startPin.position.y,
          });

          // Draw preview wire with better visibility
          ctx.strokeStyle = '#60a5fa';
          ctx.lineWidth = 3;
          ctx.setLineDash([8, 4]);
          ctx.beginPath();
          ctx.moveTo(startPos.x, startPos.y);
          ctx.lineTo(mousePos.x, mousePos.y);
          ctx.stroke();
          ctx.setLineDash([]);

          // Draw target circle at mouse position
          ctx.fillStyle = '#60a5fa';
          ctx.beginPath();
          ctx.arc(mousePos.x, mousePos.y, 4, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
    }
  }, [currentCircuit, selectedComponents, isDrawingWire, wireStart, canvasSize, viewOffset, worldToScreen, drawGrid, hoveredPin, hoveredDragHandle, draggedComponentIds]);

  // Track mouse position for wire drawing
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      (window as any).lastMouseX = e.clientX;
      (window as any).lastMouseY = e.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={canvasSize.width}
      height={canvasSize.height}
      className={`w-full h-full ${
        isDragging ? 'cursor-grabbing' :
        hoveredPin ? 'cursor-pointer' :
        hoveredDragHandle ? 'cursor-grab' :
        'cursor-crosshair'
      }`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onDoubleClick={handleDoubleClick}
      onMouseLeave={handleMouseUp}
    />
  );
};

export default Canvas;
