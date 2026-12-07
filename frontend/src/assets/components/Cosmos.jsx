import { useEffect, useRef } from 'react';
import { animate, motion, useMotionTemplate, useMotionValue } from 'framer-motion';
import { Container, IconButton, InputAdornment, TextField } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

const COLORS_TOP = ['#13FFAA', '#1E67C6', '#CE84CF', '#DD335C'];

// Slowly cycling accent colour plus the matching radial background.
export const useAurora = () => {
  const color = useMotionValue(COLORS_TOP[0]);
  useEffect(() => {
    const controls = animate(color, COLORS_TOP, {
      ease: 'easeInOut',
      duration: 10,
      repeat: Infinity,
      repeatType: 'mirror',
    });
    return () => controls.stop();
  }, [color]);
  const backgroundImage = useMotionTemplate`radial-gradient(125% 125% at 50% 0%, #020617 50%, ${color})`;
  return { color, backgroundImage };
};

// Lightweight 2D canvas starfield replacing ~900 KB of Three.js/WebGL for a decorative backdrop.
export const Starfield = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;

    const stars = Array.from({ length: 180 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 1.2,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      const t = time * 0.001;
      for (const s of stars) {
        const alpha = reduceMotion ? 0.65 : 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduceMotion) rafId = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full"
    />
  );
};

// Full-height starry page with a centred form column (login / register).
export const AuthLayout = ({ title, children }) => {
  const { backgroundImage } = useAurora();
  return (
    <div style={{ position: 'relative', width: '100%', height: '100svh' }}>
      <Starfield />
      <motion.section style={{ backgroundImage }}>
        <Container
          maxWidth="sm"
          sx={{
            height: '100svh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            '& .MuiTextField-root': { mb: 2, '@media (max-width:600px)': { mb: 1 } },
            '& .MuiButton-root': { mt: 3 },
          }}>
          <h2 className="font-cthulhumbus my-8 max-w-3xl bg-linear-to-br from-white to-gray-400 bg-clip-text text-center text-3xl/tight font-medium text-transparent sm:text-5xl/none md:text-6xl/none">
            {title}
          </h2>
          {children}
        </Container>
      </motion.section>
    </div>
  );
};

export const PasswordField = ({ show, onToggleShow, ...props }) => (
  <TextField
    fullWidth
    required
    variant="outlined"
    type={show ? 'text' : 'password'}
    slotProps={{
      input: {
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              aria-label={show ? 'Hide password' : 'Show password'}
              aria-pressed={show}
              onClick={onToggleShow}
              onMouseDown={(e) => e.preventDefault()}>
              {show ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </InputAdornment>
        ),
      },
    }}
    {...props}
  />
);
