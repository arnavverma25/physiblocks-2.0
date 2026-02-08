import React, { useRef, useEffect, useState } from 'react';
import { SimulationParams, SimulationDataPoint } from '../types';

interface SimulationCanvasProps {
  params: SimulationParams;
  isRunning: boolean;
  onSimulationUpdate: (data: SimulationDataPoint[], current: SimulationDataPoint) => void;
  targetDistance?: number; // For gamification
  onHitTarget?: () => void;
}

export const SimulationCanvas: React.FC<SimulationCanvasProps> = ({
  params,
  isRunning,
  onSimulationUpdate,
  targetDistance,
  onHitTarget
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const [hitSuccess, setHitSuccess] = useState(false);

  // Physics Constants
  const G = 9.81;
  const PIXELS_PER_METER = 20; // Scale factor
  const GROUND_OFFSET = 40;

  // Helper to calculate physics at time t
  const calculatePhysics = (t: number) => {
    const thetaRad = (params.angle * Math.PI) / 180;
    const vx = params.velocity * Math.cos(thetaRad);
    const vyInit = params.velocity * Math.sin(thetaRad);

    const x = vx * t;
    const y = (vyInit * t) - (0.5 * G * t * t);
    const vy = vyInit - (G * t);
    
    // Energies (assuming mass = 1kg)
    const vTotalSq = (vx * vx) + (vy * vy);
    const ke = 0.5 * vTotalSq;
    const pe = G * Math.max(0, y);

    return { t, x, y, vx, vy, ke, pe };
  };

  const draw = (ctx: CanvasRenderingContext2D, width: number, height: number, timeElapsed: number) => {
    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Coordinate transformation: Origin at bottom-left (with padding)
    const originX = 40;
    const originY = height - GROUND_OFFSET;

    // Draw Ground
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(width, originY);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw Grid (Subtle)
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 50) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, height); ctx.stroke();
    }
    for (let i = 0; i < height; i += 50) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(width, i); ctx.stroke();
    }

    // Draw Target (if exists)
    if (targetDistance) {
      const targetX = originX + (targetDistance * PIXELS_PER_METER);
      
      // Target Base
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(targetX - 15, originY - 5, 30, 5);
      
      // Target Hoop/Area
      ctx.beginPath();
      ctx.arc(targetX, originY - 20, 15, 0, Math.PI, true);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.stroke();
      
      // Target Label
      ctx.fillStyle = '#b91c1c';
      ctx.font = '12px Roboto';
      ctx.fillText(`Target: ${targetDistance}m`, targetX - 25, originY + 20);
    }

    // Calculate Trajectory Points
    const currentPhysics = calculatePhysics(timeElapsed);
    
    // Stop if hit ground
    let actualTime = timeElapsed;
    if (currentPhysics.y < 0 && timeElapsed > 0.1) {
       // Find rough time of impact
       const thetaRad = (params.angle * Math.PI) / 180;
       const vyInit = params.velocity * Math.sin(thetaRad);
       const tFlight = (2 * vyInit) / G;
       actualTime = tFlight;
    }

    // Generate path history for drawing line
    const pathPoints: {x: number, y: number}[] = [];
    const steps = 100;
    const maxDrawTime = actualTime; 
    
    // Generate full flight path for prediction (dotted line)
    const thetaRad = (params.angle * Math.PI) / 180;
    const vyInit = params.velocity * Math.sin(thetaRad);
    const totalFlightTime = (2 * vyInit) / G;
    
    ctx.beginPath();
    ctx.strokeStyle = '#cbd5e1';
    ctx.setLineDash([5, 5]);
    for(let i=0; i<=50; i++) {
        const t = (i/50) * totalFlightTime * 1.5; // Draw a bit past impact
        const p = calculatePhysics(t);
        const px = originX + (p.x * PIXELS_PER_METER);
        const py = originY - (p.y * PIXELS_PER_METER);
        if (i===0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Actual animated path
    ctx.beginPath();
    ctx.strokeStyle = '#0070d2';
    ctx.lineWidth = 3;
    
    // Collect data for charts
    const chartData: SimulationDataPoint[] = [];

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * maxDrawTime;
      const p = calculatePhysics(t);
      const px = originX + (p.x * PIXELS_PER_METER);
      const py = originY - (p.y * PIXELS_PER_METER);
      
      chartData.push(p);

      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Draw Projectile
    const finalP = calculatePhysics(maxDrawTime);
    const ballX = originX + (finalP.x * PIXELS_PER_METER);
    const ballY = originY - (Math.max(0, finalP.y) * PIXELS_PER_METER);

    ctx.beginPath();
    ctx.arc(ballX, ballY, 8, 0, 2 * Math.PI);
    ctx.fillStyle = '#f3741f';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Send data back to parent for charts
    onSimulationUpdate(chartData, finalP);

    // Check Win Condition
    if (targetDistance && !hitSuccess) {
      if (actualTime >= totalFlightTime && Math.abs(finalP.x - targetDistance) < 2) {
         setHitSuccess(true);
         if(onHitTarget) onHitTarget();
      }
    }

    return actualTime < Math.min(params.duration, totalFlightTime);
  };

  const animate = (time: number) => {
    if (!startTimeRef.current) startTimeRef.current = time;
    const timeElapsed = (time - startTimeRef.current) / 1000; // seconds

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const shouldContinue = draw(ctx, canvas.width, canvas.height, timeElapsed);
        if (shouldContinue && isRunning) {
          requestRef.current = requestAnimationFrame(animate);
        } else if (!isRunning) {
           // If stopped, just draw the frame at time 0 or current static state
        }
      }
    }
  };

  useEffect(() => {
    if (isRunning) {
      setHitSuccess(false);
      startTimeRef.current = 0;
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      // Draw initial state
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) draw(ctx, canvas.width, canvas.height, 0);
      }
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isRunning, params, targetDistance]);

  // Handle Resize
  useEffect(() => {
     const canvas = canvasRef.current;
     if(canvas) {
         const parent = canvas.parentElement;
         if(parent) {
             canvas.width = parent.clientWidth;
             canvas.height = parent.clientHeight;
             // Initial draw
             const ctx = canvas.getContext('2d');
             if (ctx) draw(ctx, canvas.width, canvas.height, 0);
         }
     }
  }, []);

  return (
    <div className="w-full h-full relative bg-white rounded-xl overflow-hidden border border-gray-200 shadow-inner">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
      />
      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-sm border border-gray-100 text-xs text-gray-600 font-mono">
         <div>v₀ = {params.velocity} m/s</div>
         <div>θ  = {params.angle}°</div>
      </div>
    </div>
  );
};
