import * as THREE from "three";

export interface GestureCallbacks {
  onDrag?: (deltaX: number, deltaY: number) => void;
  onPinchScale?: (scaleFactor: number) => void;
  onRotateTwist?: (angleDeltaDeg: number) => void;
  onTap?: (x: number, y: number) => void;
}

export class GestureManager {
  private isDragging = false;
  private lastTouchX = 0;
  private lastTouchY = 0;
  private initialPinchDist = 0;
  private initialTwistAngle = 0;

  constructor(private element: HTMLElement, private callbacks: GestureCallbacks = {}) {
    this.bindEvents();
  }

  private bindEvents() {
    this.element.addEventListener("touchstart", this.handleTouchStart, { passive: false });
    this.element.addEventListener("touchmove", this.handleTouchMove, { passive: false });
    this.element.addEventListener("touchend", this.handleTouchEnd);

    this.element.addEventListener("mousedown", this.handleMouseDown);
    window.addEventListener("mousemove", this.handleMouseMove);
    window.addEventListener("mouseup", this.handleMouseUp);
  }

  private handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 1) {
      this.isDragging = true;
      this.lastTouchX = e.touches[0].clientX;
      this.lastTouchY = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
      this.isDragging = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      this.initialPinchDist = Math.hypot(dx, dy);
      this.initialTwistAngle = Math.atan2(dy, dx);
    }
  };

  private handleTouchMove = (e: TouchEvent) => {
    if (e.touches.length === 1 && this.isDragging) {
      const dx = e.touches[0].clientX - this.lastTouchX;
      const dy = e.touches[0].clientY - this.lastTouchY;
      this.lastTouchX = e.touches[0].clientX;
      this.lastTouchY = e.touches[0].clientY;

      if (this.callbacks.onDrag) {
        this.callbacks.onDrag(dx, dy);
      }
    } else if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);

      if (this.initialPinchDist > 0 && this.callbacks.onPinchScale) {
        const factor = dist / this.initialPinchDist;
        this.callbacks.onPinchScale(factor);
        this.initialPinchDist = dist;
      }

      if (this.callbacks.onRotateTwist) {
        const deltaAngle = ((angle - this.initialTwistAngle) * 180) / Math.PI;
        this.callbacks.onRotateTwist(deltaAngle);
        this.initialTwistAngle = angle;
      }
    }
  };

  private handleTouchEnd = (e: TouchEvent) => {
    if (e.touches.length === 0) {
      this.isDragging = false;
    }
  };

  private handleMouseDown = (e: MouseEvent) => {
    this.isDragging = true;
    this.lastTouchX = e.clientX;
    this.lastTouchY = e.clientY;
  };

  private handleMouseMove = (e: MouseEvent) => {
    if (this.isDragging && this.callbacks.onDrag) {
      const dx = e.clientX - this.lastTouchX;
      const dy = e.clientY - this.lastTouchY;
      this.lastTouchX = e.clientX;
      this.lastTouchY = e.clientY;
      this.callbacks.onDrag(dx, dy);
    }
  };

  private handleMouseUp = () => {
    this.isDragging = false;
  };

  public dispose(): void {
    this.element.removeEventListener("touchstart", this.handleTouchStart);
    this.element.removeEventListener("touchmove", this.handleTouchMove);
    this.element.removeEventListener("touchend", this.handleTouchEnd);

    this.element.removeEventListener("mousedown", this.handleMouseDown);
    window.removeEventListener("mousemove", this.handleMouseMove);
    window.removeEventListener("mouseup", this.handleMouseUp);
  }
}
