import { useEffect, useRef } from 'react';

export default function SnowCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    // Generate snow particles
    const particleCount = prefersReducedMotion
      ? Math.min(20, Math.floor(width / 40))
      : Math.min(100, Math.floor(width / 15));
    const flakes = [];

    for (let i = 0; i < particleCount; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.8 + 0.8,
        speed: (Math.random() * 0.9 + 0.4) * (prefersReducedMotion ? 0.3 : 1),
        drift: Math.random() * 0.6 - 0.3,
        opacity: Math.random() * 0.6 + 0.3,
        pulse: Math.random() * Math.PI,
      });
    }

    const handleResize = () => {
      const prevWidth = width || 1;
      const prevHeight = height || 1;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      for (let i = 0; i < flakes.length; i++) {
        flakes[i].x = (flakes[i].x / prevWidth) * width;
        flakes[i].y = (flakes[i].y / prevHeight) * height;
      }
    };
    window.addEventListener('resize', handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i];
        flake.y += flake.speed;
        flake.pulse += 0.02;
        flake.x += Math.sin(flake.pulse) * 0.5 + flake.drift;

        // Reset if bottom or sides exceeded
        if (flake.y > height + 5) {
          flake.y = -5;
          flake.x = Math.random() * width;
        }
        if (flake.x > width + 5) flake.x = -5;
        if (flake.x < -5) flake.x = width + 5;

        // Draw snowflake with soft glow
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
        ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
        ctx.shadowBlur = 4;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} id="snow-canvas" className="snow-canvas" />;
}
