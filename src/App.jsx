import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useScroll, useSpring, useTransform, useMotionTemplate, useMotionValueEvent } from 'framer-motion';
import { ArrowUpRight, ArrowRight, GitBranch, Link2, Mail, Code2, Server, Database, Cpu, Sparkles, CheckCircle2, Command, Search, User, Folder, Award, Briefcase, Phone, X, Download, Eye, FileText, ExternalLink, Copy, MapPin, Gamepad2, TrendingUp, Globe, Flame } from 'lucide-react';
import StrokeText from './components/StrokeText';
import SplitText from './components/SplitText';
import TextType from './components/TextType';
import Shuffle from './components/Shuffle';
import Topography from './components/Topography';
import ScrollVelocity from './components/ScrollVelocity';
import Signature from './components/Signature';
import CatchMeOnSignature from './components/CatchMeOnSignature';
import ThankyouSignature from './components/ThankyouSignature';
import FlexCarousel from './components/FlexCarousel';
import RotatingText from './components/RotatingText';
import { SiReact, SiNextdotjs, SiNodedotjs, SiExpress, SiPostgresql, SiPrisma, SiDocker, SiKubernetes } from 'react-icons/si';
import { FaAws } from 'react-icons/fa';
import GlideSelect from './components/GlideSelect';
import ScrollExpand from './components/ScrollExpand';
import AnimatedList from './components/AnimatedList';
import PlaygroundCard from './components/PlaygroundCard';
import TechText from './components/TechText';
import PaperCrumple from './components/PaperCrumple';
import BellToggle from './components/BellToggle';
import TechStackMarquee from './components/TechStackMarquee';
import GameCorner from './components/GameCorner';
import LiquidReveal from './components/LiquidReveal';
import './index.css';

/* ============================================================
   BACKGROUND CANVAS STARFIELD
   ============================================================ */
function Starfield() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    const stars = Array.from({ length: 160 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.3 + 0.3,
      o: Math.random() * 0.7 + 0.1,
      s: (Math.random() * 0.4 + 0.1) * (Math.random() > 0.5 ? 1 : -1),
    }));

    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      stars.forEach((s) => {
        s.o += s.s * 0.01;
        if (s.o > 0.8 || s.o < 0.1) s.s = -s.s;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(192, 132, 252, ${s.o})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();

    const resize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} id="starfield" />;
}

/* ============================================================
   CUSTOM CURSOR
   ============================================================ */
function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const pos = useRef({ x: -100, y: -100 });
  const ring = useRef({ x: -100, y: -100 });
  const [hovered, setHovered] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const checkPointer = () => {
      setEnabled(mediaQuery.matches && window.innerWidth > 1024);
    };
    checkPointer();
    mediaQuery.addEventListener('change', checkPointer);
    window.addEventListener('resize', checkPointer);
    return () => {
      mediaQuery.removeEventListener('change', checkPointer);
      window.removeEventListener('resize', checkPointer);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const move = (e) => {
      pos.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', move);

    const over = () => setHovered(true);
    const out = () => setHovered(false);

    const attach = () => {
      document.querySelectorAll('a, button, .table-row-item, .gear-card, .float-stat-card, .hero-morph-canvas-wrap').forEach((el) => {
        el.addEventListener('mouseenter', over);
        el.addEventListener('mouseleave', out);
      });
    };
    attach();
    const interval = setInterval(attach, 2000);

    let raf;
    const animate = () => {
      const d = dotRef.current;
      const r = ringRef.current;
      if (d) {
        d.style.left = `${pos.current.x}px`;
        d.style.top = `${pos.current.y}px`;
      }
      if (r) {
        ring.current.x += (pos.current.x - ring.current.x) * 0.12;
        ring.current.y += (pos.current.y - ring.current.y) * 0.12;
        r.style.left = `${ring.current.x}px`;
        r.style.top = `${ring.current.y}px`;
      }
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('mousemove', move);
      clearInterval(interval);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className={`cursor-ring ${hovered ? 'hovered' : ''}`} />
    </>
  );
}

/* ============================================================
   SCROLL PROGRESS BAR
   ============================================================ */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 400, damping: 50 });
  return <motion.div className="scroll-progress" style={{ scaleX, width: '100%' }} />;
}

/* ============================================================
   CLEAN LANDO-STYLE INTRO (solid bg + monogram + name → slides UP)
   ============================================================ */
function Loader({ onDone }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // 3 seconds intro as requested
    const t1 = setTimeout(() => setExiting(true), 3000);
    const t2 = setTimeout(() => onDone(),          3800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="loader"
          className="ln-loader"
          exit={{ y: '-100%', transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] } }}
        >
          {/* Radial glow */}
          <div className="ln-loader-glow" />

          {/* Center Video Logo */}
          <motion.div
            className="ln-loader-logo-video"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <video 
              src="/assets/intro-logo.mp4" 
              autoPlay 
              muted 
              loop 
              playsInline
              preload="auto"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </motion.div>

          {/* Thin divider line grows outward */}
          <motion.div
            className="ln-loader-line"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          />

          {/* Bottom name — like "LANDO NORRIS" */}
          <motion.div
            className="ln-loader-bottom"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
          >
            PRADIPTA ENDRA MAULANA
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* Navbar removed as requested. We will use a floating cosmic Hire Me button instead. */

/* ============================================================
   FULLSCREEN MENU OVERLAY
   ============================================================ */
const MENU_ITEMS = ['Home', 'About', 'Projects', 'History', 'Games', 'Achievements', 'Contact'];
const STACK_TAGS = ['React 19', 'Next.js 14', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'AWS', 'GraphQL'];

/* ============================================================
   COMMAND PALETTE
   ============================================================ */
function CommandPalette({ open, onClose }) {
  const [search, setSearch] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setSearch('');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && open) onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const [hoverRect, setHoverRect] = useState(null);

  if (!open) return null;

  const commands = [
    { section: 'NAVIGATE', label: 'Go to Hero', icon: <User size={16} />, action: () => { window.scrollTo({ top: 0, behavior: 'smooth' }); onClose(); } },
    { section: 'NAVIGATE', label: 'Go to Active Projects', icon: <Folder size={16} />, action: () => { document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }); onClose(); } },
    { section: 'NAVIGATE', label: 'Go to Project History', icon: <Briefcase size={16} />, action: () => { document.getElementById('history')?.scrollIntoView({ behavior: 'smooth' }); onClose(); } },
    { section: 'NAVIGATE', label: 'Go to Game Corner', icon: <Gamepad2 size={16} />, action: () => { document.getElementById('games')?.scrollIntoView({ behavior: 'smooth' }); onClose(); } },
    { section: 'NAVIGATE', label: 'Go to Achievements', icon: <Award size={16} />, action: () => { document.getElementById('achievements')?.scrollIntoView({ behavior: 'smooth' }); onClose(); } },
    { section: 'NAVIGATE', label: 'Go to UI Lab & Experiments', icon: <Sparkles size={16} />, action: () => { const el = document.getElementById('uicraft'); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + window.innerHeight * 1.1, behavior: 'smooth' }); onClose(); } },
    { section: 'NAVIGATE', label: 'Go to Logo Designs', icon: <Cpu size={16} />, action: () => { const el = document.getElementById('uicraft'); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + window.innerHeight * 2.45, behavior: 'smooth' }); onClose(); } },
    { section: 'NAVIGATE', label: 'Go to Contact', icon: <Mail size={16} />, action: () => { document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }); onClose(); } },
    { section: 'CONTACT', label: 'Copy Email — pradipta02032009@gmail.com', icon: <Mail size={16} />, action: () => { navigator.clipboard.writeText('pradipta02032009@gmail.com'); alert('Email copied!'); onClose(); } },
    { section: 'CONTACT', label: 'Copy Phone — +62 838 4055 9238', icon: <Phone size={16} />, action: () => { navigator.clipboard.writeText('+62 838 4055 9238'); alert('Phone copied!'); onClose(); } },
    { section: 'SOCIAL', label: 'GitHub', icon: <GitBranch size={16} />, action: () => { window.open('https://github.com/PradiptaPPLG', '_blank'); onClose(); } },
    { section: 'SOCIAL', label: 'LinkedIn', icon: <Link2 size={16} />, action: () => { window.open('https://www.linkedin.com/in/pradipta-endra-maulana-819525350/', '_blank'); onClose(); } }
  ];

  const filtered = commands.filter(c => c.label.toLowerCase().includes(search.toLowerCase()));

  const grouped = filtered.reduce((acc, curr) => {
    if (!acc[curr.section]) acc[curr.section] = [];
    acc[curr.section].push(curr);
    return acc;
  }, {});

  const handlePointerMove = (e) => {
    const btn = e.target.closest('.cmd-item');
    if (btn) {
      setHoverRect({
        top: btn.offsetTop,
        height: btn.offsetHeight,
        opacity: 1
      });
    } else {
      setHoverRect(prev => prev ? { ...prev, opacity: 0 } : null);
    }
  };

  const handlePointerLeave = () => {
    setHoverRect(prev => prev ? { ...prev, opacity: 0 } : null);
  };

  return (
    <div className="cmd-backdrop" onClick={onClose}>
      <motion.div 
        className="cmd-modal"
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cmd-header">
          <Search size={18} className="cmd-search-icon" />
          <input 
            ref={inputRef}
            type="text" 
            placeholder="Search commands, projects, contacts..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="cmd-input"
          />
          <button className="cmd-close" onClick={onClose}><X size={18} /></button>
        </div>
        
        <div className="cmd-body" onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave}>
          <div 
            className="cmd-glide-pill"
            style={{
              opacity: hoverRect ? hoverRect.opacity : 0,
              transform: hoverRect ? `translateY(${hoverRect.top}px)` : 'translateY(0)',
              height: hoverRect ? `${hoverRect.height}px` : '40px',
            }}
          />
          {Object.entries(grouped).length === 0 && (
            <div className="cmd-empty">No results found.</div>
          )}
          {Object.entries(grouped).map(([section, items]) => (
            <div key={section} className="cmd-group">
              <div className="cmd-group-label">{section}</div>
              {items.map(item => (
                <button key={item.label} className="cmd-item" onClick={item.action}>
                  <div className="cmd-item-left">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                </button>
              ))}
            </div>
          ))}
        </div>
        
        <div className="cmd-footer">
          <div className="cmd-footer-hints">
            <span><kbd>↑↓</kbd> navigate</span>
            <span><kbd>↵</kbd> select</span>
            <span><kbd>esc</kbd> close</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function MenuOverlay({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="menu-overlay"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="menu-links-col">
            {MENU_ITEMS.map((item, i) => (
              <div key={item} className="menu-link-wrap">
                <motion.a
                  href={`#${item.toLowerCase()}`}
                  className="menu-link-item"
                  onClick={onClose}
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  transition={{ delay: i * 0.07 + 0.1, duration: 0.6 }}
                >
                  <span className="menu-link-index">0{i + 1}</span>
                  {item}
                </motion.a>
              </div>
            ))}
          </div>

          <div className="menu-info-col">
            <div>
              <div className="menu-tech-label">Primary Stack</div>
              <div className="menu-tech-list">
                {STACK_TAGS.map((tag) => (
                  <div key={tag} className="menu-tech-tag">
                    {tag}
                  </div>
                ))}
              </div>
            </div>
            <div className="menu-socials">
              <a href="https://github.com/PradiptaPPLG" target="_blank" rel="noreferrer" className="menu-social-link">
                GitHub
              </a>
              <a href="https://www.linkedin.com/in/pradipta-endra-maulana-819525350/" target="_blank" rel="noreferrer" className="menu-social-link">
                LinkedIn
              </a>
              <a href="mailto:pradipta02032009@gmail.com" className="menu-social-link">
                Email
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function useIsMobile(maxWidth = 768) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= maxWidth : false
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${maxWidth}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [maxWidth]);

  return isMobile;
}

/* ============================================================
   HERO — SCROLL-DRIVEN STAGE
   Initial: Big portrait, giant text behind.
   Scroll: Portrait shrinks, bottom info fades in.
   ============================================================ */
function Hero({ loaded }) {
  const isMobile = useIsMobile(768);
  const containerRef = useRef(null);
  const [startText, setStartText] = useState(false);

  useEffect(() => {
    if (loaded && !isMobile) {
      // Tunggu sampai layar loader selesai slide up (sekitar 0.8s)
      const timer = setTimeout(() => setStartText(true), 700);
      return () => clearTimeout(timer);
    }
  }, [loaded, isMobile]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Removed responsiveFontSize hook since it's inherited from CSS now
  // Lando Norris style: frame closes in to become a square (or smaller rectangle)
  // Reverting to scaling down so the portrait shrinks along with the frame
  const layerScale = useTransform(scrollYProgress, [0, 1], [1, 0.4]);
  const layerBorderRadius = useTransform(scrollYProgress, [0, 1], ['0px', '48px']);

  // Mobile: berubah dari full-screen (vh) menjadi kotak persegi (vw x vw) di tengah (Lando Norris style)
  const [viewportSize, setViewportSize] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 393,
    h: typeof window !== 'undefined' ? window.innerHeight : 852,
  }));

  useEffect(() => {
    if (!isMobile) return;
    const onResize = () => setViewportSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [isMobile]);

  const mobileLayerScale = useTransform(scrollYProgress, [0, 1], [1, 0.58]);
  const mobileLayerHeight = useTransform(scrollYProgress, [0, 1], [viewportSize.h, viewportSize.w]);
  const mobileLayerTop = useTransform(
    scrollYProgress,
    [0, 1],
    [0, Math.max(0, (viewportSize.h - viewportSize.w) / 2)]
  );
  const mobileLayerRadius = useTransform(scrollYProgress, [0, 1], ['0px', '24px']);
  
  // Portrait stays centered
  const portraitY = useTransform(scrollYProgress, [0, 1], ['0%', '0%']);

  // Dark overlay fades in gradually until the end
  const portraitOverlayOpacity = useTransform(scrollYProgress, [0, 1], [0, 0.85]);

  // Name text parallax: it moves down and fades out
  const nameY = useTransform(scrollYProgress, [0, 0.8], ['0%', '25%']);
  const nameOpacity = useTransform(scrollYProgress, v => Math.max(0, Math.min(1, 1 - (v - 0.4) / 0.5)));

  return (
    <div ref={containerRef} className="hero-scroll-outer" id="home">
      <div className="hero-sticky">
        {/* Ambient glows */}
        <div className="hero-glow-1" />
        <div className="hero-glow-2" />
        <div className="hero-grid-line" />

        {/* LAYER 0: Scroll Velocity Background Text (Revealed when white layer shrinks) */}
        <div className="hero-velocity-bg">
          <ScrollVelocity
            texts={['CREATIVE DEVELOPER', 'INNOVATIVE EXPERIENCES']} 
            velocity={100}
            className="hero-velocity-text"
            numCopies={4}
            damping={50}
            stiffness={400}
          />
        </div>

        <motion.div 
          className="hero-front-layer"
          style={
            isMobile
              ? {
                  scale: mobileLayerScale,
                  height: mobileLayerHeight,
                  top: mobileLayerTop,
                  bottom: 'auto',
                  borderRadius: mobileLayerRadius,
                  overflow: 'hidden',
                }
              : {
                  scale: layerScale,
                  y: portraitY,
                  borderRadius: layerBorderRadius,
                  overflow: 'hidden',
                }
          }
        >


          {/* LAYER 1: Giant name text (hanya di desktop, dihapus di mobile) */}
          {!isMobile && (
            <motion.div className="hero-name-behind" style={{ y: nameY, opacity: nameOpacity }}>
              {startText && (
                <>
                  <div className="hero-name-word">
                    <StrokeText
                      text="PRADIPTA"
                      strokeColor="#c084fc"
                      fillColor="transparent"
                      strokeWidth={1.2}
                      drawDuration={1.8}
                      fillDelay={0.3}
                      stagger={0.1}
                      ease="power2.out"
                      trigger="mount"
                      fillMode="wipe"
                      fontWeight={900}
                    />
                  </div>
                  <div className="hero-name-word">
                    <StrokeText
                      text="ENDRA"
                      strokeColor="#c084fc"
                      fillColor="transparent"
                      strokeWidth={1.2}
                      drawDuration={1.8}
                      fillDelay={0.3}
                      stagger={0.1}
                      ease="power2.out"
                      trigger="mount"
                      fillMode="wipe"
                      fontWeight={900}
                    />
                  </div>
                  <div className="hero-name-word">
                    <StrokeText
                      text="MAULANA"
                      strokeColor="#a855f7"
                      fillColor="transparent"
                      strokeWidth={1.2}
                      drawDuration={1.8}
                      fillDelay={0.3}
                      stagger={0.1}
                      ease="power2.out"
                      trigger="mount"
                      fillMode="wipe"
                      fontWeight={900}
                    />
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* Light topography background for the front layer */}
          <Topography 
            className="hero-front-pattern"
            lowColor="#e2e2e2"
            midColor="#cccccc"
            highColor="#b3b3b3"
            brightness={1.0}
            bands={1.5}
            thickness={0.005}
            colorMode="uniform"
            lightMode={false}
          />

          <div className="hero-portrait-frame">
            {isMobile ? (
              <img
                src="/assets/transisi01.webp"
                alt="Pradipta Endra Maulana"
                className="hero-portrait-static-img"
                loading="eager"
              />
            ) : (
              <LiquidReveal
                baseSrc="/assets/transisi01.webp"
                revealSrc="/assets/transisi02.webp"
              />
            )}
          </div>

          {/* Dark vignette overlay — increases as the whole layer shrinks */}
          <motion.div
            className="hero-portrait-overlay"
            style={{ opacity: portraitOverlayOpacity }}
          />

        </motion.div>

        {/* LAYER 2.5: Giant Signature Overlay (Outside the shrinking front layer so it doesn't scale down) */}
        <motion.div className="hero-signature-wrapper">
          <Signature color="url(#cosmicGradient)" strokeWidth={5} progress={scrollYProgress} />
        </motion.div>

        {/* LAYER 3: Widgets & Info */}
        {/* Available for hire removed as requested */}


      </div>
    </div>
  );
}

/* ============================================================
   MANIFESTO SECTION
   ============================================================ */
function BiodataSection({ showRecruiterModal, setShowRecruiterModal }) {
  const isMobile = useIsMobile(768);
  const [showCvModal, setShowCvModal] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  useEffect(() => {
    if (!showRecruiterModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowRecruiterModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showRecruiterModal, setShowRecruiterModal]);

  const handleCopy = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };
  const biodataLines = [
    { label: 'FULL NAME', text: 'Pradipta Endra Maulana', highlight: true },
    { label: 'BIO INTEL', text: '17 y.o. Systems & Web Architect building high-throughput apps & interactive tools.', highlight: true },
    { label: 'BORN', text: 'Ciamis, March 2, 2009', highlight: false },
    { label: 'INTERESTS', text: 'Fullstack Web, UI/UX, Data Science', highlight: false },
  ];

  const skillLines = [
    { text: 'Fullstack Web Development', highlight: true },
    { text: 'UI/UX & Graphic Design', highlight: false },
    { text: 'Game Development', highlight: false },
    { text: 'Mobile Development', highlight: true },
    { text: 'Data Science & Architecture', highlight: false },
  ];

  const containerVariants = {
    hidden: {},
    visible: {
      transition: { delayChildren: 0.1 }
    }
  };

  const boxVariantsLTR = {
    hidden: { left: 0, width: '0%', right: 'auto' },
    visible: { 
      left: ['0%', '0%', '100%'],
      width: ['0%', '100%', '0%'],
      transition: { duration: 0.9, ease: [0.65, 0, 0.35, 1], times: [0, 0.5, 1] }
    }
  };

  const boxVariantsRTL = {
    hidden: { right: 0, width: '0%', left: 'auto' },
    visible: { 
      right: ['0%', '0%', '100%'],
      width: ['0%', '100%', '0%'],
      transition: { duration: 0.9, ease: [0.65, 0, 0.35, 1], times: [0, 0.5, 1] }
    }
  };

  const textVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { delay: 0.45, duration: 0.01 } 
    }
  };

  const labelVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 0.9, 
      transition: { delay: 0.45, duration: 0.4 } 
    }
  };

  const biodataContent = isMobile ? (
    <section className="biodata-manifesto-section biodata-mobile-static">
      <div className="biodata-header-logo">
        <img src="/assets/biodataheaderlogo.webp" alt="Emblem" loading="lazy" />
      </div>
      <div className="biodata-manifesto-grid">
        <div className="biodata-manifesto-col align-right">
          <h3 className="biodata-manifesto-title">PERSONAL INTEL</h3>
          {biodataLines.map((line, i) => (
            <div key={i} className="biodata-item-wrap align-right">
              <span className="biodata-manifesto-label">{line.label}</span>
              <div className="manifesto-line-wrap">
                <div className={`manifesto-line biodata-manifesto-text ${line.highlight ? 'is-highlight-text' : ''}`}>
                  {line.text}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="biodata-manifesto-col">
          <h3 className="biodata-manifesto-title">CORE COMPETENCIES</h3>
          <div className="biodata-skills-wrap">
            {skillLines.map((line, i) => (
              <div key={i} className="manifesto-line-wrap">
                <div className={`manifesto-line biodata-manifesto-text ${line.highlight ? 'is-highlight-text' : ''}`}>
                  {line.text}
                </div>
              </div>
            ))}
          </div>

          <div className="cv-buttons-wrap">
            <a href="/assets/Pradipta_Endra_Maulana_CV.pdf" download="Pradipta_Endra_Maulana_CV.pdf" className="cv-btn">
              <Download size={18} /> Download CV
            </a>
            <button onClick={() => setShowCvModal(true)} className="cv-btn icon-only">
              <Eye size={18} />
            </button>
            <button onClick={() => setShowRecruiterModal(true)} className="cv-btn recruiter-btn">
              For recruiters &rarr;
            </button>
          </div>
        </div>
      </div>

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showCvModal && (
            <motion.div
              className="cv-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCvModal(false)}
            >
              <motion.div
                className="cv-modal"
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="cv-modal-header">
                  <div className="cv-modal-title">
                    <FileText size={20} style={{ color: 'var(--accent-bright)' }} />
                    Curriculum Vitae
                  </div>
                  <div className="cv-modal-actions">
                    <a
                      href="/assets/Pradipta_Endra_Maulana_CV.pdf"
                      download="Pradipta_Endra_Maulana_CV.pdf"
                      className="cv-modal-download"
                    >
                      <Download size={15} /> Download
                    </a>
                    <button
                      onClick={() => setShowCvModal(false)}
                      className="cv-modal-close"
                      aria-label="Close modal"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>
                <div className="cv-modal-body">
                  <iframe
                    src="/assets/Pradipta_Endra_Maulana_CV.pdf#view=FitH"
                    title="CV Pradipta Endra Maulana"
                    className="cv-iframe"
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  ) : null;

  if (isMobile) return biodataContent;

  return (
    <motion.section 
      className="biodata-manifesto-section"
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
    >
      <div className="biodata-header-logo">
        <img src="/assets/biodataheaderlogo.webp" alt="Emblem" loading="lazy" />
      </div>
      <div className="biodata-manifesto-grid">
        
        {/* Left Column: Biodata (Right-Aligned, slides Right-To-Left) */}
        <div className="biodata-manifesto-col align-right">
          <motion.h3 className="biodata-manifesto-title" variants={labelVariants}>PERSONAL INTEL</motion.h3>
          {biodataLines.map((line, i) => (
            <motion.div key={i} className="biodata-item-wrap align-right" variants={{}}>
              <motion.span className="biodata-manifesto-label" variants={labelVariants}>{line.label}</motion.span>
              <motion.div className="manifesto-line-wrap" variants={{}}>
                <motion.div className="manifesto-reveal-box" variants={boxVariantsRTL} />
                <motion.div
                  className={`manifesto-line biodata-manifesto-text ${line.highlight ? 'is-highlight-text' : ''}`}
                  variants={textVariants}
                >
                  {line.text}
                </motion.div>
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Right Column: Skills (Left-Aligned, slides Left-To-Right) */}
        <div className="biodata-manifesto-col">
          <motion.h3 className="biodata-manifesto-title" variants={labelVariants}>CORE COMPETENCIES</motion.h3>
          <div className="biodata-skills-wrap">
            {skillLines.map((line, i) => (
              <motion.div key={i} className="manifesto-line-wrap" variants={{}}>
                <motion.div className="manifesto-reveal-box" variants={boxVariantsLTR} />
                <motion.div
                  className={`manifesto-line biodata-manifesto-text ${line.highlight ? 'is-highlight-text' : ''}`}
                  variants={textVariants}
                >
                  {line.text}
                </motion.div>
              </motion.div>
            ))}
          </div>
          
          <motion.div className="cv-buttons-wrap" variants={textVariants}>
            <a href="/assets/Pradipta_Endra_Maulana_CV.pdf" download="Pradipta_Endra_Maulana_CV.pdf" className="cv-btn">
              <Download size={18} /> Download CV
            </a>
            <button onClick={() => setShowCvModal(true)} className="cv-btn icon-only">
              <Eye size={18} />
            </button>
            <button onClick={() => setShowRecruiterModal(true)} className="cv-btn recruiter-btn">
              For recruiters &rarr;
            </button>
          </motion.div>
        </div>

      </div>

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showCvModal && (
            <motion.div 
              className="cv-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCvModal(false)}
            >
              <motion.div 
                className="cv-modal"
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="cv-modal-header">
                  <div className="cv-modal-title">
                    <FileText size={20} style={{ color: 'var(--accent-bright)' }} />
                    Curriculum Vitae
                  </div>
                  <div className="cv-modal-actions">
                    <a href="/assets/Pradipta_Endra_Maulana_CV.pdf" download="Pradipta_Endra_Maulana_CV.pdf" className="cv-modal-download">
                      <Download size={16} /> Download
                    </a>
                    <a href="/assets/Pradipta_Endra_Maulana_CV.pdf" target="_blank" rel="noopener noreferrer" className="cv-modal-icon-btn">
                      <ExternalLink size={20} />
                    </a>
                    <button onClick={() => setShowCvModal(false)} className="cv-modal-icon-btn">
                      <X size={20} />
                    </button>
                  </div>
                </div>
                <div className="cv-modal-body">
                  <iframe src="/assets/Pradipta_Endra_Maulana_CV.pdf#toolbar=0" title="CV Preview"></iframe>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showRecruiterModal && (
            <motion.div
              className="recruiter-curtain"
              initial={{ y: 'calc(-100% - 240px)' }}
              animate={{
                y: '0%',
                transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] }
              }}
              exit={{
                y: 'calc(-100% - 240px)',
                transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] }
              }}
            >
              {/* GPU-accelerated curved bottom scoop ("serok") outside overflow */}
              <motion.svg
                className="recruiter-curtain-curve"
                viewBox="0 0 1440 220"
                preserveAspectRatio="none"
                style={{ transformOrigin: 'top center' }}
                initial={{ scaleY: 1 }}
                animate={{
                  scaleY: 0,
                  transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] }
                }}
                exit={{
                  scaleY: 1,
                  transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] }
                }}
              >
                <path fill="#0d091c" d="M0,0 L1440,0 Q720,220 0,0 Z" />
              </motion.svg>

              <div className="recruiter-curtain-scroll" data-lenis-prevent>
                <motion.div
                  className="recruiter-curtain-inner"
                  initial={{ opacity: 0, y: 32 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { delay: 0.32, duration: 0.5, ease: [0.16, 1, 0.3, 1] }
                  }}
                  exit={{ opacity: 0, y: -20, transition: { duration: 0.22 } }}
                >
                <div className="recruiter-curtain-topbar">
                  <div>
                    <div className="rm-subtitle">RECRUITER SUMMARY</div>
                    <h2 className="recruiter-curtain-heading">
                      60-SECOND <em>OVERVIEW</em>
                    </h2>
                  </div>
                  <button
                    onClick={() => setShowRecruiterModal(false)}
                    className="recruiter-curtain-close"
                    aria-label="Close Overview"
                  >
                    <span>CLOSE</span>
                    <X size={18} />
                  </button>
                </div>

                <div className="recruiter-curtain-grid">
                  {/* Left Column */}
                  <div className="recruiter-curtain-col">
                    <div className="rm-profile">
                      <h3>Pradipta Endra Maulana</h3>
                      <p className="rm-role">Systems & Web Architect | High-Impact Builder</p>
                      <div className="rm-status-badge">
                        <div className="rm-status-dot"></div>
                        Open for Industrial Internship / Full-time roles
                      </div>
                    </div>

                    <div className="rm-stats-grid">
                      <div className="rm-stat-card">
                        <div className="rm-s-val">15+</div>
                        <div className="rm-s-label">Projects</div>
                      </div>
                      <div className="rm-stat-card">
                        <div className="rm-s-val">2+</div>
                        <div className="rm-s-label">Years Exp.</div>
                      </div>
                      <div className="rm-stat-card">
                        <div className="rm-s-val">WEB</div>
                        <div className="rm-s-label">Fullstack</div>
                      </div>
                      <div className="rm-stat-card">
                        <div className="rm-s-val">UI/UX</div>
                        <div className="rm-s-label">Design</div>
                      </div>
                    </div>

                    <div className="rm-cards-row">
                      <div className="rm-edu-card">
                        <Briefcase size={16} className="rm-ec-icon" />
                        <div className="rm-ec-content">
                          <h5>Education</h5>
                          <p className="rm-ec-title">SMK Negeri 1 Ciamis</p>
                          <p className="rm-ec-sub">Software Engineering (PPLG)</p>
                          <p className="rm-ec-date">2024 - 2027</p>
                        </div>
                      </div>
                      <div className="rm-edu-card">
                        <User size={16} className="rm-ec-icon" />
                        <div className="rm-ec-content">
                          <h5>Current Role</h5>
                          <p className="rm-ec-title">Freelance Developer</p>
                          <p className="rm-ec-sub">Fullstack & Design</p>
                          <p className="rm-ec-date">2023 - Present</p>
                        </div>
                      </div>
                    </div>

                    <div className="rm-actions">
                      <a href="/assets/Pradipta_Endra_Maulana_CV.pdf" download="Pradipta_Endra_Maulana_CV.pdf" className="rm-btn-primary">
                        <Download size={18} /> Download CV (PDF)
                      </a>
                      <button onClick={() => { setShowRecruiterModal(false); setShowCvModal(true); }} className="rm-btn-icon" title="Preview CV">
                        <Eye size={18} />
                      </button>
                      <a href="https://wa.me/6285219583336" target="_blank" rel="noopener noreferrer" className="rm-btn-secondary">
                        <Phone size={18} /> WhatsApp Chat
                      </a>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="recruiter-curtain-col">
                    <div className="rm-contact-grid">
                      <div className="rm-contact-card" onClick={() => handleCopy('pradipta02032009@gmail.com', 'email')}>
                        <Mail size={18} className="rm-c-icon" />
                        <div className="rm-c-info">
                          <span className="rm-c-label">Email</span>
                          <span className="rm-c-value">pradipta02032009@gmail.com</span>
                        </div>
                        {copiedField === 'email' ? <CheckCircle2 size={16} className="rm-copy-icon success" /> : <Copy size={16} className="rm-copy-icon" />}
                      </div>

                      <div className="rm-contact-card" onClick={() => handleCopy('+62 852 1958 3336', 'phone')}>
                        <Phone size={18} className="rm-c-icon" />
                        <div className="rm-c-info">
                          <span className="rm-c-label">WhatsApp</span>
                          <span className="rm-c-value">+62 852 1958 3336</span>
                        </div>
                        {copiedField === 'phone' ? <CheckCircle2 size={16} className="rm-copy-icon success" /> : <Copy size={16} className="rm-copy-icon" />}
                      </div>

                      <div className="rm-contact-card">
                        <MapPin size={18} className="rm-c-icon" />
                        <div className="rm-c-info">
                          <span className="rm-c-label">Location</span>
                          <span className="rm-c-value">Ciamis, West Java, Indonesia</span>
                        </div>
                      </div>

                      <a href="https://instagram.com/massdiipp" target="_blank" rel="noopener noreferrer" className="rm-contact-card link">
                        <User size={18} className="rm-c-icon" />
                        <div className="rm-c-info">
                          <span className="rm-c-label">Instagram</span>
                          <span className="rm-c-value">@massdiipp</span>
                        </div>
                        <ExternalLink size={16} className="rm-copy-icon" />
                      </a>
                    </div>

                    <div className="rm-tech-stack">
                      <h4>Technical stack</h4>
                      <div className="rm-tech-row">
                        <span className="rm-t-cat">Languages</span>
                        <div className="rm-t-tags">
                          <span>PHP</span><span>JavaScript</span><span>TypeScript</span><span>Python</span><span>Java</span><span>C/C++</span><span>Kotlin</span><span>Dart</span><span>SQL</span>
                        </div>
                      </div>
                      <div className="rm-tech-row">
                        <span className="rm-t-cat">Frontend & UI</span>
                        <div className="rm-t-tags">
                          <span>HTML5/CSS3</span><span>React.js</span><span>Next.js</span><span>Tailwind CSS</span><span>Bootstrap</span><span>PWA</span>
                        </div>
                      </div>
                      <div className="rm-tech-row">
                        <span className="rm-t-cat">Backend & Arch</span>
                        <div className="rm-t-tags">
                          <span>Laravel</span><span>Node.js</span><span>REST API</span><span>MVC</span><span>CRUD</span><span>Auth & Middleware</span>
                        </div>
                      </div>
                      <div className="rm-tech-row">
                        <span className="rm-t-cat">Tools & VCS</span>
                        <div className="rm-t-tags">
                          <span>Git/GitHub/GitLab</span><span>GitHub Actions</span><span>Composer</span><span>Figma</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </motion.section>
  );
}

/* ============================================================
   INFINITE MARQUEE SECTION (Replaced with ScrollVelocity)
   ============================================================ */
function Marquee() {
  return (
    <div className="marquee-section" style={{ padding: '1.2rem 0', overflow: 'hidden' }}>
      <ScrollVelocity
        texts={[
          'SYSTEMS & WEB ARCHITECT • HIGH-THROUGHPUT APPS • REACT & NEXT.JS 14 • NODE.JS & EXPRESS • POSTGRESQL & PRISMA • DOCKER & KUBERNETES • AWS CLOUD INFRASTRUCTURE • ',
          <div style={{ display: 'flex', gap: '2.5rem', alignItems: 'center', padding: '0 1.5rem', fontSize: '2.5rem' }}>
            <SiReact />
            <SiNextdotjs />
            <SiNodedotjs />
            <SiExpress />
            <SiPostgresql />
            <SiPrisma />
            <SiDocker />
            <SiKubernetes />
            <FaAws />
          </div>
        ]} 
        velocity={80}
        className="marquee-velocity-text"
        numCopies={4}
        damping={50}
        stiffness={400}
      />
    </div>
  );
}

/* ============================================================
   HORIZONTAL SCROLL SHOWCASE (LANDO NORRIS STYLE)
   ============================================================ */
function Showcase() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end end']  // Start tracking when section first peeks at viewport bottom
  });

  // Spring: lighter/faster for smooth glide feel
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 22,
    restDelta: 0.001
  });

  // Background: transparent in dark phase (Topography shows through), solid tiramisu in light phase
  const bgColor = useTransform(
    scrollYProgress, 
    [0, 0.2, 0.7, 1], 
    ['rgba(7,4,26,0)', 'rgba(7,4,26,0)', 'rgba(245,234,225,1)', 'rgba(245,234,225,1)']
  );

  const textColor = useTransform(
    scrollYProgress, 
    [0, 0.2, 0.7, 1], 
    ['#ffffff', '#ffffff', '#2C221D', '#2C221D']
  );

  // Propagate the tiramisu theme to the rest of the body so subsequent sections match
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest >= 0.5) {
      document.body.classList.add('tiramisu-theme');
    } else {
      document.body.classList.remove('tiramisu-theme');
    }
  });

  // Three-phase x:
  // 0 → ~9%: photos slide in from 75vw (3/4 position like reference), not full off-screen
  // ~9% → 100%: horizontal pan (section is now sticky)
  const x = useTransform(smoothProgress, [0, 0.25, 1], ['calc(0% + 30vw)', 'calc(0% + 0vw)', 'calc(-100% + 100vw)']);

  // Expanded to 10 items for a richer, denser layout
  const showcaseItems = [
    { title: "AI Ready ASEAN", year: "Certification", img: "/assets/licenses-&-certifications/ai-ready-asean.webp" },
    { title: "Data Science & Analytics", year: "Certification", img: "/assets/licenses-&-certifications/data-science-&-analytics.webp" },
    { title: "Data Science Methodology", year: "Certification", img: "/assets/licenses-&-certifications/data-science-methodology.webp" },
    { title: "Digital Marketing", year: "Certification", img: "/assets/licenses-&-certifications/digital-marketing.webp" },
    { title: "Frontend Dev", year: "Certification", img: "/assets/licenses-&-certifications/introduction-to-frontend-dev.webp" },
    { title: "MS Excel", year: "Certification", img: "/assets/licenses-&-certifications/introduction-to-ms-excel.webp" },
    { title: "Cybersecurity", year: "Certification", img: "/assets/licenses-&-certifications/professional-cybersecurity.webp" },
    { title: "Python 101", year: "Certification", img: "/assets/licenses-&-certifications/python-101-for-data-science.webp" },
    { title: "SQL Database", year: "Certification", img: "/assets/licenses-&-certifications/sql-and-relational-database.webp" },
    { title: "KREAI Finalist", year: "Award", img: "/assets/licenses-&-certifications/top-10-finalist-kreai.webp" },
  ];

  return (
    <motion.section 
      ref={containerRef} 
      className="showcase-section"
      style={{ color: textColor }}
    >
      <div className="showcase-sticky">
        <div className="showcase-title-wrap">
          <SplitText
            text="LICENSES & CERTIFICATIONS"
            className="showcase-main-title"
            delay={30}
            duration={0.8}
            ease="power3.out"
            splitType="chars"
            from={{ opacity: 0, y: 20 }}
            to={{ opacity: 1, y: 0 }}
            threshold={0.1}
          />
        </div>
        <motion.div className="showcase-track" style={{ x }}>
          {showcaseItems.map((item, i) => (
            <div key={i} className={`showcase-item showcase-item-${i}`}>
              <div className="showcase-item-inner">
                <div className="showcase-meta">
                  <span>{item.title}</span>
                  <span>{item.year}</span>
                </div>
                <div className="showcase-img-wrap">
                  <img src={item.img} alt={item.title} />
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}

/* ============================================================
   ACTIVE PROJECTS (HIGH-IMPACT PRODUCTION APPS & LIVE DEPLOYS)
   ============================================================ */
const ACTIVE_PROJECTS = [
  {
    num: '01',
    title: 'LayMockup × PixelCam — 3D Isometric Mockup Studio',
    desc: 'An interactive browser-based 3D isometric mockup studio collaboration. Transform product UI screenshots into world-class 3D isometric mockups with 15 exclusive templates, zero cropping, and 4K ultra-high resolution export.',
    tech: ['HTML5 Canvas', 'JavaScript', 'CSS3 3D', 'Web Camera API'],
    visits: '253K Visits',
    liveUrl: 'https://laymockup.vercel.app/',
    image: '/assets/projects/laymockup.webp',
    status: 'Live & Active',
    badge: 'Popular'
  },
  {
    num: '02',
    title: 'SwiftDocs — Client-Side Office & PDF Suite',
    desc: 'An all-in-one, 100% client-side Office, PDF, & Image toolkit featuring 12 instant browser tools (Merge, Split, Compress, OCR Text Extraction, HD Upscale, Crop, & Word/Excel Viewer) with a manga neo-tactile UI and 6 switchable themes.',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'pdf-lib', 'PDF.js', 'Tesseract.js'],
    visits: '168.5K Visits',
    liveUrl: 'https://swiftdocs-ten.vercel.app/',
    githubUrl: 'https://github.com/PradiptaPPLG/swiftdocs.git',
    image: '/assets/projects/swiftdocs.webp',
    status: 'Live & Active',
    badge: 'New'
  },
  {
    num: '03',
    title: 'PIXELCAM — Interactive Web Photobooth',
    desc: 'A viral web-based photobooth application that allows users to take photos directly through a browser with various templates, retro effects, and instant photo strip downloads.',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Web Camera API', 'Canvas API'],
    visits: '149K Visits',
    liveUrl: 'https://pixelcam-flame.vercel.app/',
    image: '/assets/projects/pixelcam.webp',
    status: 'Live & Active',
    badge: 'Trending'
  },
  {
    num: '04',
    title: 'NECTOR.UI — Ready-to-Use Website Template Gallery',
    desc: 'A curated collection of production-ready website templates and UI themes for MSMEs, modern cafes, studios, and digital archives with standalone source code, live responsive inspection, and color palette extraction.',
    tech: ['React 19', 'TypeScript', 'Vite', 'Lucide Icons', 'CSS Variables'],
    visits: '42.1K Visits',
    liveUrl: 'https://nector-ui.vercel.app/',
    image: '/assets/projects/nector-ui.webp',
    status: 'Live & Active',
    badge: 'Curated'
  },
  {
    num: '05',
    title: 'BLUD SMKN 1 Ciamis — Teaching Factory Service Platform',
    desc: 'This website serves as the central digital information and public service hub for the Teaching Factory (TEFA) for all departments at SMKN 1 Ciamis. Visitors can learn about available services and submit orders.',
    tech: ['Laravel', 'PHP', 'MySQL', 'JavaScript', 'Tailwind CSS'],
    visits: '3.8K Visits',
    liveUrl: 'https://blud.smkn1ciamis.id/',
    image: '/assets/projects/bludsmkn1ciamis.webp',
    status: 'Live & Active',
    badge: 'Production'
  },
  {
    num: '06',
    title: 'APISTACK — Dataset Archive & AI Analytics Hub',
    desc: 'A public lightweight dataset repository and interactive explorer platform designed for machine learning, data science, and AI model analytics with structured CSV previews and analytical insights.',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'CSV Parser', 'Data Analytics', 'Chart Engine'],
    visits: '2.6K Visits',
    liveUrl: 'https://pradiptadataset-tau.vercel.app/',
    image: '/assets/projects/apistack.webp',
    status: 'Live & Active',
    badge: 'AI & Data'
  }
];

/* ============================================================
   HISTORY PROJECTS (ARCHIVED COMMERCIAL & EARLIER WORKS)
   ============================================================ */
const HISTORY_PROJECTS = [
  {
    num: '01',
    title: 'MAS-PKL — Student Administration Monitoring System for PKL',
    desc: 'A web-based application to help schools monitor student activities during Field Work Practice (PKL), from attendance to activity journals and PKL location information.',
    tech: ['Laravel', 'PHP', 'MySQL', 'JavaScript', 'Bootstrap/Tailwind CSS'],
    year: '2024',
    image: '/assets/projects/mas-pkl.webp',
  },
  {
    num: '02',
    title: 'ASIGN — Teacher Attendance & Morning Roll Call System',
    desc: 'An application to assist in recording and monitoring teacher attendance during morning roll calls. The system is designed to simplify attendance administration and provide monitoring data for schools.',
    tech: ['Laravel', 'PHP', 'MySQL', 'JavaScript'],
    year: '2024',
    image: '/assets/projects/asign.webp',
  },
  {
    num: '03',
    title: 'KOPDES — Village Cooperative ERP',
    desc: 'A web-based ERP system to integrate the operational management of Village Cooperatives, particularly HR management, attendance, work schedules, permits, as well as monitoring.',
    tech: ['Laravel', 'PHP', 'MySQL', 'JavaScript'],
    year: '2023',
    image: '/assets/projects/kopdes.webp',
  },
  {
    num: '04',
    title: 'NexaPOS – Point of Sale Management System',
    desc: 'NexaPOS is a web-based Point of Sale (POS) application designed to help process transactions and product management simply and efficiently.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    year: '2023',
    image: '/assets/projects/nexapos-drivethru.webp',
  },
  {
    num: '05',
    title: 'Stayora – Hotel Reservation & Booking Platform',
    desc: 'Stayora is a web-based hotel reservation app designed to help users find and select accommodations more easily. Users can search for hotels by location, specify check-in and check-out dates.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    year: '2023',
    image: '/assets/projects/stayora-staycation.webp',
  },
  {
    num: '06',
    title: 'Garasi Rental – Vehicle Rental & Reservation Platform',
    desc: 'Garasi Rental is a web-based car rental application designed to help users search, select, and reserve vehicles more practically.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    year: '2022',
    image: '/assets/projects/garasirentalcms.webp',
  },
  {
    num: '07',
    title: 'Our Screen – Cinema Ticket Reservation Platform',
    desc: 'Layar Kita is a web-based application designed to help users find currently showing films and conveniently book cinema tickets. Users can select the cinema, viewing date, film format, and film title.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    year: '2022',
    image: '/assets/projects/layarkita.webp',
  },
  {
    num: '08',
    title: 'HEXAPY – MUSIC STREAMING DASHBOARD',
    desc: 'Hexapy is a web-based music streaming app with a modern, dark design. It\'s designed as a platform for discovering songs.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    year: '2022',
    image: '/assets/projects/hexamusicpy.webp',
  },
  {
    num: '09',
    title: 'LIBRAZE – Library Management & Book Lending System',
    desc: 'A web-based library management application designed to simplify book collection management, borrowing and returning activities, and member administration through a clean and centralized dashboard.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    year: '2022',
    image: '/assets/projects/libraze.webp',
  },
  {
    num: '10',
    title: 'VOLTRIX – Laptop Marketplace & Product Discovery',
    desc: 'A web-based laptop marketplace designed to help users discover and compare laptops based on specifications, performance, and price through a clean and organized shopping experience.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    year: '2022',
    image: '/assets/projects/voltrix-tech.webp',
  },
  {
    num: '11',
    title: 'EDUTRACK – Teacher Academic Management Platform',
    desc: 'A web-based platform designed to help teachers manage their daily academic activities, monitor student progress, organize assignments, record attendance, and review class performance through a centralized dashboard.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    year: '2021',
    image: '/assets/projects/edutrack-edu.webp',
  },
  {
    num: '12',
    title: 'WILDORA – Animal Collection & Minigames Platform',
    desc: 'An interactive application platform that allows users to collect various types of animals through minigames.',
    tech: ['HTML', 'CSS', 'JavaScript', 'React', 'Backend API', 'Database'],
    year: '2021',
    image: '/assets/projects/wildora.webp',
  },
  {
    num: '13',
    title: 'EcoVision AI – Smart Waste Classification Platform',
    desc: 'A web-based platform developed using React to help users identify and classify waste types through a scanning process. The system will analyze the scanned waste.',
    tech: ['React', 'JavaScript', 'AI / Machine Learning', 'API', 'CSS'],
    year: '2021',
    image: '/assets/projects/ecovision-ai.webp',
  },
  {
    num: '14',
    title: 'DieTrack – Diecast Collection Management Platform',
    desc: 'A web-based platform designed to help diecast collectors manage and monitor their collections in a more organized manner.',
    tech: ['React', 'JavaScript', 'CSS', 'API', 'Database'],
    year: '2021',
    image: '/assets/projects/dietrack.webp',
  }
];

function IdeSection() {
  const [showTerminal, setShowTerminal] = useState(false);
  const [termPhase, setTermPhase] = useState(0);

  // When terminal shows up, wait briefly for slide animation before typing
  useEffect(() => {
    if (termPhase === 1) {
      const t = setTimeout(() => {
        setTermPhase(2);
      }, 260);
      return () => clearTimeout(t);
    }
  }, [termPhase]);

  const handleCodeComplete1 = () => {
    setTermPhase(0.5); // Start typing second line
  };

  const handleCodeComplete2 = () => {
    setTermPhase(() => {
      setShowTerminal(true);
      return 1; // Terminal slides up
    });
  };

  const handleTermCommandComplete = () => {
    setTermPhase(3); // Finished typing, brief pause before output
    setTimeout(() => {
      setTermPhase(4); // Show outputs
    }, 180);
  };

  const texts = [
    "Coding",
    "UI/UX",
    "Database",
    "Mobile App",
    "Data Science",
    "Editing Video",
    "Design Canva",
    "ALL!"
  ];

  return (
    <section className="section ide-section" id="ide">
      <div className="container" style={{ display: 'flex', flexWrap: 'nowrap', gap: '2rem', maxWidth: '1600px', width: '95vw', margin: '0 auto', alignItems: 'stretch' }}>
        
        {/* LEFT: IDE Window */}
        <div className="ide-window" style={{ flex: '1 1 45%', minWidth: '400px', height: 'auto', margin: 0 }}>
          {/* Header (Mac UI) */}
          <div className="ide-header">
            <div className="ide-dots">
              <span className="dot" style={{ background: '#ff5f56' }}></span>
              <span className="dot" style={{ background: '#ffbd2e' }}></span>
              <span className="dot" style={{ background: '#27c93f' }}></span>
            </div>
            <div className="ide-title">main.py — VS Code</div>
          </div>
          
          {/* Body */}
          <div className="ide-body">
            <div className="ide-code-area">
              <div className="ide-line-numbers">
                <span>1</span>
                <span>2</span>
                <span>3</span>
                <span>4</span>
                <span>5</span>
              </div>
              <div className="ide-code">
                <div className="code-line">
                  <TextType 
                    text="print('Hello World!')" 
                    typingSpeed={16}
                    startOnVisible={true}
                    onSentenceComplete={handleCodeComplete1}
                    className="code-typing"
                    loop={false}
                    showCursor={termPhase === 0} // Hide cursor after typing finishes
                    cursorCharacter="|"
                  />
                </div>
                {termPhase >= 0.5 && (
                  <div className="code-line">
                    <TextType 
                      text="print('I love coding')" 
                      typingSpeed={16}
                      startOnVisible={true}
                      onSentenceComplete={handleCodeComplete2}
                      className="code-typing"
                      loop={false}
                      showCursor={termPhase === 0.5}
                      cursorCharacter="|"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Terminal Drawer */}
            <AnimatePresence>
              {showTerminal && (
                <motion.div 
                  className="ide-terminal"
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="term-header">TERMINAL</div>
                  <div className="term-content">
                    {/* The Command Line */}
                    <div className="term-line">
                      <span className="term-path">~/Projects/portofolio-v2 $</span>
                      {termPhase >= 2 && (
                        <TextType 
                          text="python main.py" 
                          typingSpeed={14}
                          startOnVisible={false}
                          onSentenceComplete={handleTermCommandComplete}
                          className="term-command"
                          loop={false}
                          showCursor={termPhase === 2 || termPhase === 3}
                          cursorCharacter="_"
                          cursorClassName="term-cursor"
                        />
                      )}
                    </div>
                    
                    {/* The Output and Next Prompt */}
                    {termPhase >= 4 && (
                      <>
                        <div className="term-output">Hello World!</div>
                        <div className="term-output">I love coding</div>
                        <div className="term-line">
                          <span className="term-path">~/Projects/portofolio-v2 $</span> <span className="term-cursor">_</span>
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* RIGHT: Adobe Canvas text-rotate */}
        <div className="canvas-window" style={{ flex: '1 1 55%', minWidth: '500px', position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <img src="/assets/adobecanvas.webp" alt="Adobe Canvas" style={{ width: '100%', height: 'auto', borderRadius: '12px', display: 'block' }} />
              <div style={{
                position: 'absolute',
                top: '29%',
                left: '52%',
                transform: 'translate(-50%, -50%)',
                fontSize: 'clamp(0.55rem, 0.85vw, 1.15rem)',
                fontFamily: 'var(--font-display)',
                fontWeight: '900',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                whiteSpace: 'nowrap'
              }}>
                <RotatingText
                  texts={texts}
                  auto={true}
                  rotationInterval={1800}
                  style={{
                    backgroundColor: '#ccff00',
                    color: '#000',
                    padding: '0.4rem 1.2rem',
                    borderRadius: '12px',
                    boxShadow: '0 10px 20px rgba(0,0,0,0.3)',
                    border: '3px solid #1a1236',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  staggerFrom={"last"}
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: "-120%", opacity: 0 }}
                  staggerDuration={0.025}
                  transition={{ type: "spring", damping: 30, stiffness: 400 }}
                  loop={true}
                />
              </div>
          </div>
        </div>

      </div>
    </section>
  );
}

function SocialLinks() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [-60, 60]);

  const leftX = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [-200, 0, 0, -200]);
  const leftOpacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);
  
  const rightX = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [200, 0, 0, 200]);
  const rightOpacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);

  const LeftCurvyArrow = () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 5v6a6 6 0 0 1-6 6H5" />
      <path d="M9 13l-4 4 4 4" />
    </svg>
  );

  const RightCurvyArrow = () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 5v6a6 6 0 0 0 6 6h7" />
      <path d="M15 13l4 4-4 4" />
    </svg>
  );

  return (
    <section ref={containerRef} className="section social-links-section" style={{ position: 'relative' }}>

      <div className="social-split-container">
        
        {/* LINKEDIN (Slides from Left, Rata Kiri) */}
        <motion.div 
          className="social-block left"
          style={{ position: 'relative', x: leftX, opacity: leftOpacity }}
        >
          {/* Animated Catch Me On Signature Overlay */}
          <motion.div 
            className="catch-me-signature-overlay"
            style={{
              position: 'absolute',
              top: '35px',
              left: 'clamp(20%, 30%, 40%)',
              y: parallaxY,
              width: 'clamp(400px, 55vw, 1000px)',
              zIndex: 50,
              pointerEvents: 'none',
              rotate: -5
            }}
          >
            <CatchMeOnSignature color="#ccff00" strokeWidth={5} progress={scrollYProgress} />
          </motion.div>

          <h2 className="social-title">
            <span style={{ fontSize: '0.45em', display: 'block', marginBottom: '-0.3em', opacity: 0.8 }}>MY</span>
            LINKEDIN
          </h2>
          <div className="social-desc">
            <SplitText 
              text="All achievements, certificates, and professional information about my career journey."
              splitType="words, chars"
              delay={20}
              duration={0.6}
              from={{ opacity: 0, y: 15 }}
              to={{ opacity: 1, y: 0 }}
              threshold={0.3}
            />
          </div>
          <a href="https://www.linkedin.com/in/pradipta-endra-maulana-819525350/" target="_blank" rel="noopener noreferrer" className="social-btn">
            <LeftCurvyArrow />
          </a>
        </motion.div>

        {/* GITHUB (Slides from Right, Rata Kanan) */}
        <motion.div 
          className="social-block right"
          style={{ x: rightX, opacity: rightOpacity }}
        >
          <h2 className="social-title">
            <span style={{ fontSize: '0.45em', display: 'block', marginBottom: '-0.3em', opacity: 0.8 }}>MY</span>
            GITHUB
          </h2>
          <div className="social-desc">
            <SplitText 
              text="All my repositories, ranging from assignments and personal projects to code experiments."
              splitType="words, chars"
              delay={20}
              duration={0.6}
              from={{ opacity: 0, y: 15 }}
              to={{ opacity: 1, y: 0 }}
              threshold={0.3}
            />
          </div>
          <a href="https://github.com/PradiptaPPLG" target="_blank" rel="noopener noreferrer" className="social-btn">
            <RightCurvyArrow />
          </a>
        </motion.div>

      </div>
    </section>
  );
}

function Achievements() {
  return (
    <section className="section" id="achievements" style={{ padding: 0 }}>
      <ScrollExpand
        src="/assets/pencapaian.webp"
        mobileSrc="/assets/pencapaian-mobile-version.webp"
        darkenOnScroll={true}
        alt="Pradipta's Achievements"
        title="Achievements & Rewards"
        scrollHint="Scroll to Expand"
        useWindowScroll
        mediaZoom={1.35}
        startWidth={42}
        startHeight={58}
        startRadius={24}
        endRadius={0}
        scrollDistance={1.2}
        holdDistance={0.35}
        smoothing={0.1}
        overlayScrim={0.6}
        enabled
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', textAlign: 'center', width: '100%', alignItems: 'center', padding: '2rem' }}>
          <h2 style={{ fontSize: 'clamp(2.2rem, 4.6vw, 4.5rem)', margin: 0, fontWeight: 900, textTransform: 'uppercase', lineHeight: 1.1, color: '#ffffff', textShadow: '0 4px 24px rgba(0,0,0,0.8), 0 2px 10px rgba(0,0,0,1)', letterSpacing: '-0.02em', fontFamily: 'var(--font-sans)' }}>
            <span style={{ color: 'var(--accent-bright)' }}>1st Place</span> LKS AI Jabar (Provincial)
          </h2>
          <h3 style={{ fontSize: 'clamp(1.4rem, 3.1vw, 2.8rem)', margin: 0, color: '#ffffff', fontWeight: 800, textShadow: '0 4px 24px rgba(0,0,0,0.8), 0 2px 10px rgba(0,0,0,1)', fontFamily: 'var(--font-sans)' }}>
            <span style={{ color: 'var(--accent-bright)' }}>1st Place</span> Code & Share UBSI (Ciamis &ndash; Tasik)
          </h3>
        </div>
      </ScrollExpand>
    </section>
  );
}

function UiCraftSection() {
  const [cardsVisible, setCardsVisible] = useState(false);

  const headMotion = {
    initial: { opacity: 0, y: 24 },
    animate: cardsVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: -18 },
    transition: {
      duration: cardsVisible ? 0.45 : 0.28,
      delay: cardsVisible ? 0.05 : 0,
      ease: [0.16, 1, 0.3, 1],
    },
  };

  const cardMotion = (index) => ({
    initial: { opacity: 0, y: 54 },
    animate: cardsVisible
      ? { opacity: 1, y: 0 }
      : { opacity: 0, y: 36 },
    transition: {
      duration: cardsVisible ? 0.55 : 0.28,
      delay: cardsVisible ? 0.18 + index * 0.22 : (2 - index) * 0.07,
      ease: [0.16, 1, 0.3, 1],
    },
  });

  return (
    <section className="section uicraft-spotlight-section" id="uicraft" style={{ padding: 0, background: '#050408' }}>
      <ScrollExpand
        src="/assets/spotlight-beam.webp"
        bgImage="/assets/starry-night-dark.webp"
        alt="Lab UI Spotlight"
        splitTitle={['LAB UI', 'EXPERIMENT']}
        scrollHint="Scroll to Expand"
        useWindowScroll
        mediaZoom={1.25}
        startWidth={42}
        startHeight={58}
        startRadius={24}
        endRadius={0}
        scrollDistance={1.2}
        holdDistance={0.25}
        smoothing={0.1}
        overlayScrim={0.68}
        expandEnd={0.75}
        expandThreshold={0.82}
        scrollableOverlay
        onExpandedChange={setCardsVisible}
        enabled
      >
        <div className="uicraft-hero-viewport" style={{ pointerEvents: cardsVisible ? 'auto' : 'none' }}>
          <div className="uicraft-overlay-inner">
          <motion.div className="uicraft-overlay-head" {...headMotion}>
            <div className="section-tag" style={{ justifyContent: 'center', marginBottom: '0.5rem' }}>
              Lab UI
            </div>
            <h2 className="section-title" style={{ marginBottom: '0.5rem', color: '#ffffff' }}>
              UI CRAFT <span style={{ color: 'var(--accent-bright)' }}>& EXPERIMENTS</span>
            </h2>
            <p className="section-subtitle" style={{ margin: '0 auto', color: 'rgba(244, 240, 255, 0.72)', maxWidth: '580px' }}>
              An interactive showcase of experimental UI components and high-performance animations. Hover or interact to trigger.
            </p>
          </motion.div>

          <div className="uicraft-cards-grid">
            <motion.div {...cardMotion(0)}>
              <PlaygroundCard title="Interactive Tech Text" category="Text Animations">
                <TechText
                  text="PRODIGY"
                  fontWeight={700}
                  fontSize={90}
                  reveal="letter"
                  dashLength={4}
                  dashGap={2}
                  specks={15}
                  color="#f4f0ff"
                  accentColor="#ccff00"
                  softness={0.7}
                  strokeWidth={1.5}
                  speed={1}
                  lineStyle="dashed"
                  selection
                  labels
                  draggable
                  sweep
                  style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}
                />
              </PlaygroundCard>
            </motion.div>

            <motion.div {...cardMotion(1)}>
              <PlaygroundCard title="Paper Crumple" category="3D Interactions">
                <PaperCrumple
                  src="/assets/paper.webp"
                  alt="Hero Image"
                  paperColor="#1f1f1f"
                  shadow={true}
                  shadowOpacity={0.5}
                />
              </PlaygroundCard>
            </motion.div>

            <motion.div {...cardMotion(2)}>
              <PlaygroundCard title="Bell Toggle" category="Microinteractions">
                <BellToggle
                  onBackground="#ccff00"
                  onColor="#120c27"
                  background="#27272a"
                  color="#f5f5f5"
                  count={3}
                />
              </PlaygroundCard>
            </motion.div>
          </div>
          </div>
        </div>
        <LogoShowcase />
      </ScrollExpand>
    </section>
  );
}

const LOGO_DESIGNS = [
  { name: 'APEX', category: 'Brand Identity', src: '/assets/ui-lab-experiment/apex.webp' },
  { name: 'ASTRAX', category: 'Tech & Aerospace', src: '/assets/ui-lab-experiment/astrax.webp' },
  { name: 'AXEL', category: 'Monogram Mark', src: '/assets/ui-lab-experiment/axel.webp' },
  { name: 'FORFEX', category: 'Geometric Mark', src: '/assets/ui-lab-experiment/forfex.webp' },
  { name: 'GARUDA', category: 'Esports & Emblem', src: '/assets/ui-lab-experiment/garuda.webp' },
  { name: 'NEVA', category: 'Minimalist Mark', src: '/assets/ui-lab-experiment/neva.webp' },
  { name: 'NEXO', category: 'Modern Tech', src: '/assets/ui-lab-experiment/nexo.webp' },
  { name: 'STARFIX', category: 'Studio Mark', src: '/assets/ui-lab-experiment/starfix.webp' },
  { name: 'SUPERIOR', category: 'Wordmark & Icon', src: '/assets/ui-lab-experiment/superior.webp' },
  { name: 'VAN', category: 'Visual Identity', src: '/assets/ui-lab-experiment/van.webp' },
  { name: 'XEZ', category: 'Futuristic Mark', src: '/assets/ui-lab-experiment/xez.webp' },
  { name: 'ZEN', category: 'Clean Symbol', src: '/assets/ui-lab-experiment/zen.webp' },
];

function LogoShowcase() {
  return (
    <div className="logo-showcase-section" id="logos">
      <div className="logo-showcase-inner">
        <div className="logo-showcase-head">
          <div className="section-tag" style={{ justifyContent: 'center', marginBottom: '0.6rem' }}>
            Visual Identity
          </div>
          <h2 className="section-title" style={{ marginBottom: '0.6rem', color: '#ffffff' }}>
            LOGO <span style={{ color: 'var(--accent-bright)' }}>DESIGNS</span>
          </h2>
          <p className="section-subtitle" style={{ margin: '0 auto', color: 'rgba(244, 240, 255, 0.72)', maxWidth: '580px' }}>
            A curated collection of custom geometric marks, monograms, and brand identities crafted from scratch.
          </p>
        </div>

        <div className="uicraft-cards-grid">
          {LOGO_DESIGNS.map((logo, idx) => (
            <motion.div
              key={logo.name}
              className="logo-card"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.45,
                delay: (idx % 3) * 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <div className="logo-card-stage">
                <img
                  src={logo.src}
                  alt={`${logo.name} Logo Design`}
                  className="logo-card-img"
                  loading="lazy"
                  draggable={false}
                />
              </div>
              <div className="logo-card-meta">
                <div className="logo-card-title">{logo.name}</div>
                <div className="logo-card-cat">{logo.category}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   ACTIVE & PRODUCTION PROJECTS (HIGH-TRAFFIC LIVE DEPLOYS)
   ============================================================ */
function ActiveProjects() {
  return (
    <section className="section section-alt" id="projects">
      <div className="container">
        <div className="projects-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '3rem' }}>
          <div>
            <div className="section-tag" data-reveal>
              <Sparkles size={14} style={{ color: 'var(--accent-bright)' }} />
              <span>Live In Production</span>
            </div>
            <h2 className="section-title" data-reveal style={{ marginBottom: '1rem' }}>
              Active<br />
              <em>Projects</em>
            </h2>
            <p className="section-subtitle" style={{ maxWidth: '640px', margin: 0, color: 'var(--text-muted)' }} data-reveal>
              High-impact web applications, creative tools, and institutional platforms actively running in production with verified global user visits.
            </p>
          </div>
          <div data-reveal style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
            <span className="active-live-badge-top">
              <span className="game-status-dot" />
              <span>6 Live Applications</span>
            </span>
          </div>
        </div>

        <div className="active-table-container" data-reveal>
          <div className="active-table-head">
            <div>No</div>
            <div>Active Project & Specs</div>
            <div>Technologies</div>
            <div>Traffic & Visits</div>
            <div>Live Link & Photo</div>
          </div>

          <AnimatedList displayScrollbar={false} showGradients={false}>
            {ACTIVE_PROJECTS.map((p) => (
              <div
                key={p.num}
                className="active-table-row"
                onClick={() => window.open(p.liveUrl, '_blank', 'noopener,noreferrer')}
                role="button"
                tabIndex={0}
              >
                <div className="proj-num">{p.num}</div>
                <div className="proj-title-wrap">
                  <div className="active-row-badges">
                    <span className="active-status-tag">
                      <span className="active-status-dot" />
                      {p.status}
                    </span>
                    {p.badge && (
                      <span className="active-highlight-tag">{p.badge}</span>
                    )}
                  </div>
                  <div className="proj-main-title">{p.title}</div>
                  <div className="proj-sub-desc">{p.desc}</div>
                </div>

                <div className="proj-tech-pills">
                  {p.tech.map((t) => (
                    <span key={t} className="tech-pill">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="active-visits-col">
                  <div className="active-visits-chip">
                    <TrendingUp size={14} className="active-visits-icon" />
                    <strong>{p.visits}</strong>
                  </div>
                  <span className="active-visits-sub">Verified Visitors</span>
                </div>

                <div className="active-action-col">
                  <div className="active-photo-wrap">
                    <img src={p.image} alt={p.title} className="proj-action-photo" />
                  </div>
                  <a
                    href={p.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-grad active-visit-btn"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span>Visit Site</span>
                    <ExternalLink size={12} />
                  </a>
                  {p.githubUrl && (
                    <a
                      href={p.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold opacity-75 hover:opacity-100 underline inline-flex items-center gap-1 mt-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>GitHub Repo</span>
                      <ExternalLink size={10} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </AnimatedList>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   HISTORY PROJECTS (ARCHIVED COMMERCIAL & EARLIER WORKS)
   ============================================================ */
function HistoryProjects() {
  const [filter, setFilter] = useState('all');
  const [inspected, setInspected] = useState(null);
  const [scrollProg, setScrollProg] = useState(0);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 640 : false));
  const historyTrackRef = useRef(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const filteredProjects = useMemo(() => {
    if (filter === 'laravel') {
      return HISTORY_PROJECTS.filter((p) => p.tech.some((t) => /laravel|php/i.test(t)));
    }
    if (filter === 'react') {
      return HISTORY_PROJECTS.filter((p) => p.tech.some((t) => /react|ai/i.test(t)));
    }
    if (filter === 'web') {
      return HISTORY_PROJECTS.filter((p) => !p.tech.some((t) => /laravel|react/i.test(t)));
    }
    return HISTORY_PROJECTS;
  }, [filter]);

  const { scrollYProgress } = useScroll({
    target: historyTrackRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    // Delay phase [0 .. 0.16] holds at project 01, then [0.16 .. 0.92] scrolls horizontally
    const delayed = v <= 0.16 ? 0 : v >= 0.92 ? 1 : (v - 0.16) / 0.76;
    setScrollProg(delayed);
  });

  const carouselItems = useMemo(
    () =>
      filteredProjects.map((p) => ({
        src: p.image,
        alt: p.title,
        title: p.title,
        subtitle: `${p.year} · ${p.tech.slice(0, 3).join(' · ')}`,
        desc: p.desc,
        tech: p.tech,
        year: p.year,
        num: p.num,
      })),
    [filteredProjects]
  );

  const trackHeightVh = Math.max(190, filteredProjects.length * 18 + 110);

  return (
    <section
      className="section section-alt history-scroll-section"
      id="history"
      ref={historyTrackRef}
      style={{ padding: 0 }}
    >
      <div className="history-scroll-track" style={{ height: `${trackHeightVh}vh` }}>
        <div className="history-sticky-stage">
          <div className="container">
            <div className="projects-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <div className="section-tag">Archive</div>
                <h2 className="section-title" style={{ marginBottom: '0.75rem' }}>
                  History<br />
                  <em>Projects</em>
                </h2>
                <p className="section-subtitle" style={{ maxWidth: '640px', margin: 0, color: 'var(--text-muted)' }}>
                  Scroll down to explore the chronological archive, or click any project to inspect its details.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <GlideSelect
                  options={[
                    { value: 'all', label: 'All Projects', tag: String(HISTORY_PROJECTS.length) },
                    { value: 'laravel', label: 'Laravel & PHP', tag: '3' },
                    { value: 'react', label: 'React & AI', tag: '3' },
                    { value: 'web', label: 'Frontend Web', tag: '8' }
                  ]}
                  defaultValue="all"
                  onChange={(value) => {
                    setInspected(null);
                    setScrollProg(0);
                    setFilter(value);
                  }}
                  ariaLabel="Filter category"
                  showTags
                  accentColor="#a855f7"
                  surfaceColor="var(--surface-2)"
                  highlightColor="var(--border)"
                  textColor="var(--text)"
                  size="md"
                  radius={8}
                  menuWidth={190}
                  placement="bottom"
                  align="right"
                  popDuration={180}
                  glideDuration={220}
                  rememberPosition
                />
                <a
                  href="https://github.com/PradiptaPPLG"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline"
                >
                  All Repositories <ArrowUpRight size={16} />
                </a>
              </div>
            </div>

            <div className="history-carousel-stage">
              <FlexCarousel
                items={carouselItems}
                preset="liquid"
                intro="rise"
                fit="natural"
                cardHeight={isMobile ? 0.34 : 0.48}
                gap={isMobile ? 12 : 18}
                radius={isMobile ? 10 : 14}
                lensWidth={isMobile ? 0.88 : undefined}
                lensHeight={isMobile ? 0.85 : undefined}
                squeeze={0.2}
                focusOnClick
                captions
                captureWheel={false}
                followCursor={false}
                scrollProgress={scrollProg}
                onFocusChange={(isOpen, item) => setInspected(isOpen ? item : null)}
              />

              <AnimatePresence>
                {inspected && (
                  <motion.div
                    key={inspected.num}
                    className="history-inspect-card"
                    initial={{ opacity: 0, y: 20, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.98 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="history-inspect-meta">
                      <span className="history-inspect-badge">#{inspected.num} · {inspected.year}</span>
                      <span className="history-inspect-hint">Click image, drag, or press Esc to close</span>
                    </div>
                    <h3 className="history-inspect-title">{inspected.title}</h3>
                    <p className="history-inspect-desc">{inspected.desc}</p>
                    <div className="history-inspect-tech">
                      {inspected.tech.map((t) => (
                        <span key={t} className="tech-pill">
                          {t}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   TECH STACK & TOOLING (LANDO MERCH GRID MASONRY)
   ============================================================ */
const GEAR_STACK = [
  {
    icon: <Code2 size={26} />,
    tag: 'FRONTEND ARCHITECTURE',
    title: 'Modern UI & Web Apps',
    desc: 'Designing fast and reactive interfaces using React 19, Next.js App Router, TypeScript, and TailwindCSS.',
    tags: ['React 19', 'Next.js 14', 'TypeScript', 'TailwindCSS', 'Framer Motion'],
    wide: true,
    bgImage: '/assets/tech-stack-gear/ui-modern.webp'
  },
  {
    icon: <Database size={26} />,
    tag: 'DATA ANALYTICS',
    title: 'Data Science & Analytics',
    desc: 'Analyzing data, building predictive models, and visualizing insights interactively.',
    tags: ['Python', 'Pandas', 'Jupyter', 'Tableau', 'Scikit-Learn'],
    wide: false,
    bgImage: '/assets/tech-stack-gear/data-analytics.webp'
  },
  {
    icon: <Database size={26} />,
    tag: 'DATABASE & CACHE',
    title: 'Data Management',
    desc: 'Optimizing relational and NoSQL database queries with high-speed caching layers.',
    tags: ['PostgreSQL', 'MongoDB', 'Redis', 'Prisma ORM'],
    wide: false,
    bgImage: '/assets/tech-stack-gear/database-management.webp'
  },
  {
    icon: <Cpu size={26} />,
    tag: 'DEVOPS & CLOUD',
    title: 'Deployment & Infrastructure',
    desc: 'Automating deployments with Docker containerization and cloud service management on AWS & Vercel.',
    tags: ['Docker', 'Kubernetes', 'AWS', 'Vercel', 'CI/CD Pipelines'],
    wide: true,
    bgImage: '/assets/tech-stack-gear/deployemnt-vercel.webp'
  },
];

function TechStack() {
  return (
    <section className="section" id="stack">
      <div className="container">
        <div className="section-tag" data-reveal>Technical Expertise</div>
        <h2 className="section-title" data-reveal>
          Tech<br />
          <em>Stack & Gear</em>
        </h2>

        <div className="masonry-grid" data-reveal>
          {GEAR_STACK.map((item) => (
            <div 
              key={item.title} 
              className={`gear-card ${item.wide ? 'wide' : ''} gear-card-img-bg`}
              style={{ backgroundImage: `url(${item.bgImage})` }}
            >
              <div className="gear-card-content">
                <div>
                  <div className="gear-card-top">
                    <div className="gear-icon-box">{item.icon}</div>
                    <span className="gear-tag">{item.tag}</span>
                  </div>
                  <h3 className="gear-title">{item.title}</h3>
                  <p className="gear-desc">{item.desc}</p>
                </div>

                <div className="gear-tags-wrap">
                  {item.tags.map((t) => (
                    <span key={t} className="tech-pill">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   EXPERIENCE TIMELINE (CAREER MILESTONES)
   ============================================================ */
const EXPERIENCE_ITEMS = [
  {
    date: '2024 — PRESENT',
    role: 'Founding Engineer / Systems Architect',
    company: 'TechStartup Indonesia',
    desc: 'Architected a scalable Next.js & Microservices platform from the ground up. Spearheaded technical direction, optimized complex database schemas, and achieved a 45% improvement in core rendering speeds.',
    tags: ['Next.js 14', 'TypeScript', 'AWS', 'PostgreSQL'],
  },
  {
    date: '2022 — 2024',
    role: 'Lead Developer / Core Contributor',
    company: 'Digital Creative Agency',
    desc: 'Led the development of 15+ custom, high-performance web applications and interactive tools for various global agencies utilizing a modern React and Node.js ecosystem.',
    tags: ['React', 'Node.js', 'MongoDB', 'TailwindCSS'],
  },
  {
    date: '2021 — 2022',
    role: 'Independent Frontend Developer',
    company: 'Freelance & Open Source',
    desc: 'Built deep expertise in UI/UX and motion design by creating advanced reusable component libraries and integrating REST APIs for interactive web experiences.',
    tags: ['React', 'JavaScript ES6+', 'Framer Motion'],
  },
];

function Experience() {
  return (
    <section className="section section-alt" id="experience">
      <div className="container">
        <div className="section-tag" data-reveal>Career & Experience</div>
        <h2 className="section-title" data-reveal>
          Career<br />
          <em>Milestones</em>
        </h2>

        <div className="timeline" data-reveal>
          {EXPERIENCE_ITEMS.map((item) => (
            <div key={item.role} className="timeline-item">
              <div className="timeline-dot" />
              <div className="exp-date">{item.date}</div>
              <h3 className="exp-role">{item.role}</h3>
              <div className="exp-company">{item.company}</div>
              <p className="exp-body">{item.desc}</p>
              <div className="gear-tags-wrap">
                {item.tags.map((t) => (
                  <span key={t} className="tech-pill">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   CONTACT HERO & FOOTER (LANDO NORRIS FOOTER STYLE)
   ============================================================ */
function Contact() {
  const contactRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: contactRef,
    offset: ['start 0.95', 'start 0.25'],
  });

  return (
    <section className="contact-section" id="contact" ref={contactRef}>
      <div className="contact-bg-glow" />
      <div className="contact-inner">
        <div className="contact-thankyou-wrap">
          <ThankyouSignature progress={scrollYProgress} strokeWidth={3.5} />
        </div>
        <div className="section-tag" style={{ justifyContent: 'center' }}>
          Get In Touch
        </div>
        <h2 className="contact-title">
          LET'S WORK<br />
          <em>TOGETHER</em>
        </h2>
        <p className="contact-sub">
          Have a great project in mind or looking to strengthen your engineering team?
          I'm ready to collaborate and bring it to life.
        </p>
        <div className="contact-email-wrap">
          <a href="mailto:pradipta02032009@gmail.com" className="contact-email-btn">
            pradipta02032009@gmail.com
          </a>
        </div>
        <div className="social-btns-row">
          <a href="https://github.com/PradiptaPPLG" target="_blank" rel="noreferrer" className="btn-outline">
            <GitBranch size={16} /> GitHub
          </a>
          <a href="https://www.linkedin.com/in/pradipta-endra-maulana-819525350/" target="_blank" rel="noreferrer" className="btn-outline">
            <Link2 size={16} /> LinkedIn
          </a>
          <a href="mailto:pradipta02032009@gmail.com" className="btn-outline">
            <Mail size={16} /> Send Mail
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-big-brand">PRADIPTA</div>
        <div className="footer-bottom">
          <div>© 2026 PRADIPTA ENDRA MAULANA. ALL RIGHTS RESERVED.</div>
          <div>BUILT WITH REACT 19 & FRAMER MOTION</div>
        </div>
      </div>
    </footer>
  );
}

/* ============================================================
   ROOT APP COMPONENT
   ============================================================ */

if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [showRecruiterModal, setShowRecruiterModal] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    // Prevent right-click context menu on images, WebGL canvases, and videos
    const handleContextMenu = (e) => {
      const target = e.target;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'img' || tag === 'canvas' || tag === 'video' || target?.closest?.('.flex-carousel, .logo-card')) {
        e.preventDefault();
      }
    };
    window.addEventListener('contextmenu', handleContextMenu);
    return () => window.removeEventListener('contextmenu', handleContextMenu);
  }, []);

  useEffect(() => {
    const down = (e) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCmdOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);



  // GUARANTEED SCROLL REVEAL EFFECT (RUNS AFTER LOADED === TRUE)
  useEffect(() => {
    if (!loaded) return;

    const timer = setTimeout(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('revealed');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05, rootMargin: '0px 0px 80px 0px' }
      );

      const elements = document.querySelectorAll('[data-reveal]');
      elements.forEach((el) => observer.observe(el));

      // Force reveal fallback after 1.2s to prevent any black gap
      setTimeout(() => {
        elements.forEach((el) => el.classList.add('revealed'));
      }, 1200);
    }, 100);

    return () => clearTimeout(timer);
  }, [loaded]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
  }, [menuOpen]);

  const [topoLightMode, setTopoLightMode] = useState(false);

  // Watch for tiramisu-theme class → toggle Topography light/dark + html base color
  useEffect(() => {
    const observer = new MutationObserver(() => {
      const isLight = document.body.classList.contains('tiramisu-theme');
      setTopoLightMode(isLight);
      document.documentElement.style.transition = 'background 1.2s ease';
      document.documentElement.style.background = isLight ? '#F5EAE1' : '#07041a';
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return (
    <ReactLenis
      root
      options={{
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.5,
        infinite: false,
      }}
    >
      <Loader onDone={() => setLoaded(true)} />

      {/* Render main app immediately behind loader to prevent black flash on reveal */}
      <div style={{ opacity: loaded ? 1 : 1 }}>
        <>
          {/* Global Topography background - two layers crossfade smoothly */}
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh', zIndex: -5, pointerEvents: 'none' }}>
            {/* Dark layer (purple) */}
            <div style={{
              position: 'absolute', inset: 0,
              opacity: topoLightMode ? 0 : 1,
              transition: 'opacity 1.5s ease'
            }}>
              <Topography
                lowColor="#1e1b4b"
                midColor="#4c1d95"
                highColor="#7c3aed"
                lightMode={false}
                speed={0.25}
                morphAmount={3.0}
                morphSpeed={0.03}
                bands={4.0}
                thickness={0.015}
                scale={2.0}
                pixelSize={1.0}
                glow={0}
                colorMode="uniform"
                contrast={1.5}
                brightness={1.0}
                fillBands={false}
                opacity={0.8}
                grain={true}
                grainIntensity={0.01}
                mouseInteraction={false}
              />
            </div>
            {/* Light layer (cream/brown) */}
            <div style={{
              position: 'absolute', inset: 0,
              opacity: topoLightMode ? 1 : 0,
              transition: 'opacity 1.5s ease'
            }}>
              <Topography
                lowColor="#c8b8a2"
                midColor="#a08060"
                highColor="#7a5c3a"
                lightMode={true}
                speed={0.25}
                morphAmount={3.0}
                morphSpeed={0.03}
                bands={4.0}
                thickness={0.015}
                scale={2.0}
                pixelSize={1.0}
                glow={0}
                colorMode="uniform"
                contrast={1.5}
                brightness={1.0}
                fillBands={false}
                opacity={0.8}
                grain={true}
                grainIntensity={0.01}
                mouseInteraction={false}
              />
            </div>
          </div>
          <Starfield />
          <Cursor />
          <ScrollProgress />
          <div className="floating-header-group">
            <button onClick={() => setShowRecruiterModal(true)} className="floating-cosmic-btn" style={{ background: 'transparent', border: '2px solid var(--purple)' }}>
              <Shuffle 
                text="HIRE ME" 
                loop={true} 
                loopDelay={3} 
                tag="span" 
                shuffleDirection="down"
                animationMode="evenodd"
                duration={0.3}
                stagger={0.05}
              />
            </button>
            <button className="floating-cmd-trigger" onClick={() => setCmdOpen(true)} title="Search commands (Cmd+K)">
              <Search size={18} />
            </button>
          </div>
          <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />

          <main>
            <Hero loaded={loaded} />
            <BiodataSection showRecruiterModal={showRecruiterModal} setShowRecruiterModal={setShowRecruiterModal} />
            <TechStackMarquee />
            <Marquee />
            <Showcase />
            <IdeSection />
            <SocialLinks />
            <ActiveProjects />
            <HistoryProjects />
            <GameCorner />
            <Achievements />
            <UiCraftSection />
            <Contact />
            <Footer />
          </main>
        </>
      </div>
    </ReactLenis>
  );
}
// Trigger Vercel Deploy
