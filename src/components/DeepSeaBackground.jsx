import { useEffect, useRef } from 'react';

const JELLYFISH_COUNT = 5;
const PARTICLE_COUNT = 40;

function createJellyfish(canvas) {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: 18 + Math.random() * 35,
    speed: 0.08 + Math.random() * 0.15,
    drift: Math.random() * Math.PI * 2,
    driftSpeed: 0.002 + Math.random() * 0.004,
    opacity: 0.04 + Math.random() * 0.08,
    pulse: Math.random() * Math.PI * 2,
    pulseSpeed: 0.008 + Math.random() * 0.012,
    tentaclePhase: Math.random() * Math.PI * 2,
  };
}

function createParticle(canvas) {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: 0.5 + Math.random() * 2,
    speed: 0.05 + Math.random() * 0.15,
    opacity: 0.1 + Math.random() * 0.4,
    flicker: Math.random() * Math.PI * 2,
    flickerSpeed: 0.01 + Math.random() * 0.03,
  };
}

function drawJellyfish(ctx, j) {
  const pulseScale = 1 + Math.sin(j.pulse) * 0.12;
  const w = j.size * pulseScale;
  const h = j.size * 0.7 * pulseScale;

  ctx.save();
  ctx.translate(j.x, j.y);
  ctx.globalAlpha = j.opacity;

  // Bell (dome)
  ctx.beginPath();
  ctx.ellipse(0, 0, w, h, 0, Math.PI, 0);
  const grad = ctx.createRadialGradient(0, -h * 0.3, 0, 0, 0, w);
  grad.addColorStop(0, 'rgba(153, 246, 228, 0.6)');
  grad.addColorStop(0.5, 'rgba(94, 200, 220, 0.3)');
  grad.addColorStop(1, 'rgba(56, 130, 180, 0.05)');
  ctx.fillStyle = grad;
  ctx.fill();

  // Inner glow
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.2, w * 0.4, h * 0.35, 0, Math.PI, 0);
  ctx.fillStyle = `rgba(153, 246, 228, ${0.12 + Math.sin(j.pulse) * 0.06})`;
  ctx.fill();

  // Tentacles
  const tentacleCount = 5;
  ctx.strokeStyle = `rgba(153, 246, 228, ${j.opacity * 0.7})`;
  ctx.lineWidth = 0.8;
  for (let i = 0; i < tentacleCount; i++) {
    const startX = ((i - (tentacleCount - 1) / 2) / tentacleCount) * w * 1.4;
    const len = j.size * (0.8 + Math.random() * 0.4);
    ctx.beginPath();
    ctx.moveTo(startX, 0);
    const phase = j.tentaclePhase + i * 0.8;
    const cp1x = startX + Math.sin(phase) * j.size * 0.3;
    const cp1y = len * 0.4;
    const cp2x = startX + Math.sin(phase + 1) * j.size * 0.2;
    const cp2y = len * 0.7;
    const endX = startX + Math.sin(phase + 2) * j.size * 0.15;
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, len);
    ctx.stroke();
  }

  ctx.restore();
}

export default function DeepSeaBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animId;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const jellies = Array.from({ length: JELLYFISH_COUNT }, () =>
      createJellyfish(canvas)
    );
    const particles = Array.from({ length: PARTICLE_COUNT }, () =>
      createParticle(canvas)
    );

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Particles
      for (const p of particles) {
        p.y -= p.speed;
        p.flicker += p.flickerSpeed;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        const alpha = p.opacity * (0.5 + Math.sin(p.flicker) * 0.5);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(153, 246, 228, ${alpha})`;
        ctx.fill();
      }

      // Jellyfish
      for (const j of jellies) {
        j.y -= j.speed;
        j.drift += j.driftSpeed;
        j.pulse += j.pulseSpeed;
        j.tentaclePhase += 0.015;
        j.x += Math.sin(j.drift) * 0.3;

        if (j.y < -j.size * 3) {
          j.y = canvas.height + j.size * 2;
          j.x = Math.random() * canvas.width;
        }

        drawJellyfish(ctx, j);
      }

      animId = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
