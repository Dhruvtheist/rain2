import { useEffect, useRef } from 'react';

/**
 * RainCanvas — lightweight canvas rain animation.
 * Renders semi-transparent falling streaks over whatever is behind it.
 */
export default function RainCanvas({ intensity = 120, opacity = 0.38 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animId;
    let drops = [];

    function resize() {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      init();
    }

    function init() {
      drops = Array.from({ length: intensity }, () => ({
        x:    Math.random() * canvas.width,
        y:    Math.random() * canvas.height,
        len:  Math.random() * 18 + 8,        // streak length
        speed: Math.random() * 4 + 3,        // px per frame
        thick: Math.random() * 0.9 + 0.4,    // line width
        alpha: Math.random() * 0.5 + 0.15,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      drops.forEach(d => {
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        // slight diagonal tilt (5°)
        ctx.lineTo(d.x + d.len * 0.09, d.y + d.len);
        ctx.strokeStyle = `rgba(190,230,255,${d.alpha * opacity})`;
        ctx.lineWidth   = d.thick;
        ctx.lineCap     = 'round';
        ctx.stroke();

        // advance drop
        d.y += d.speed;
        d.x += d.speed * 0.09;

        // reset when off screen
        if (d.y > canvas.height + d.len) {
          d.y = -d.len - Math.random() * 60;
          d.x = Math.random() * canvas.width;
        }
      });

      animId = requestAnimationFrame(draw);
    }

    resize();
    draw();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [intensity, opacity]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 2,
      }}
    />
  );
}
