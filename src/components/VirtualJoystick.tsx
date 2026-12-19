import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { gameInputBridge } from '../game/systems/InputBridge';

const MAX_RADIUS = 40;
const BASE_HALF = 54;

/**
 * Dynamic Floating Joystick:
 * Appears at the initial touch point inside the bottom-left movement zone,
 * normalizes diagonal movement, and disappears cleanly on release.
 */
export function VirtualJoystick() {
  const zoneRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [visible, setVisible] = useState(false);
  const [basePos, setBasePos] = useState({ x: 74, y: 74 });
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });

  const resetStick = () => {
    activePointerId.current = null;
    setVisible(false);
    setKnobOffset({ x: 0, y: 0 });
    gameInputBridge.setJoystickVector(0, 0, false);
  };

  useEffect(() => {
    return () => {
      gameInputBridge.setJoystickVector(0, 0, false);
    };
  }, []);

  const updateFromClientPos = (clientX: number, clientY: number) => {
    const rawDx = clientX - originRef.current.x;
    const rawDy = clientY - originRef.current.y;
    const dist = Math.hypot(rawDx, rawDy);

    const clampedDist = Math.min(dist, MAX_RADIUS);
    const angle = Math.atan2(rawDy, rawDx);

    const nextX = dist > 0 ? Math.cos(angle) * clampedDist : 0;
    const nextY = dist > 0 ? Math.sin(angle) * clampedDist : 0;

    setKnobOffset({ x: nextX, y: nextY });

    if (dist < 4) {
      gameInputBridge.setJoystickVector(0, 0, true);
      return;
    }

    // Normalized direction scaled smoothly by drag magnitude
    const mag = Math.min(1, clampedDist / MAX_RADIUS);
    const normX = (nextX / clampedDist) * mag;
    const normY = (nextY / clampedDist) * mag;
    gameInputBridge.setJoystickVector(normX, normY, true);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const zone = zoneRef.current;
    if (!zone || gameInputBridge.isInputPaused()) {
      return;
    }

    e.stopPropagation();
    e.preventDefault();

    const rect = zone.getBoundingClientRect();
    const localX = Math.max(
      BASE_HALF + 6,
      Math.min(rect.width - BASE_HALF - 6, e.clientX - rect.left),
    );
    const localY = Math.max(
      BASE_HALF + 6,
      Math.min(rect.height - BASE_HALF - 6, e.clientY - rect.top),
    );

    originRef.current = { x: rect.left + localX, y: rect.top + localY };
    activePointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);

    setBasePos({ x: localX, y: localY });
    setKnobOffset({ x: 0, y: 0 });
    setVisible(true);
    gameInputBridge.setJoystickVector(0, 0, true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) {
      return;
    }
    e.stopPropagation();
    updateFromClientPos(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) {
      return;
    }
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resetStick();
  };

  return (
    <div
      ref={zoneRef}
      className="virtual-joystick-zone"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      role="application"
      aria-label="Area sentuh joystick gerak"
    >
      {!visible && (
        <div className="virtual-joystick-hint" aria-hidden="true">
          <span>Geser untuk jalan</span>
        </div>
      )}
      {visible && (
        <div
          className="virtual-joystick virtual-joystick--floating virtual-joystick--active"
          style={{
            left: `${basePos.x - BASE_HALF}px`,
            top: `${basePos.y - BASE_HALF}px`,
          }}
        >
          <div className="virtual-joystick__ring" />
          <div
            className="virtual-joystick__knob"
            style={{
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
          />
        </div>
      )}
    </div>
  );
}
