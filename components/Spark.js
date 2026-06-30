"use client";

import { useEffect, useRef } from "react";

// Canvas sparkline — ported 1:1 from the original drawSpark().
export default function Spark({ points, color = "#d4af37", style }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;

    const draw = () => {
      const ctx = c.getContext("2d");
      c.width = c.clientWidth * 2;
      c.height = c.clientHeight * 2;
      ctx.scale(2, 2);
      const cw = c.clientWidth,
        ch = c.clientHeight;
      const max = Math.max(...points),
        min = Math.min(...points);
      const stepX = cw / (points.length - 1);
      ctx.clearRect(0, 0, cw, ch);
      ctx.beginPath();
      points.forEach((p, i) => {
        const x = i * stepX;
        const y = ch - ((p - min) / (max - min || 1)) * (ch - 6) - 3;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.stroke();
    };

    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [points, color]);

  return <canvas ref={canvasRef} className="spark" style={style} />;
}
