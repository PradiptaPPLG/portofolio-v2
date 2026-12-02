import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gamepad2,
  Play,
  ExternalLink,
  GitBranch,
  Sparkles,
  Cpu,
  Flame,
  Monitor,
  Smartphone,
  X,
  Maximize2,
} from 'lucide-react';
import './GameCorner.css';

const GAMES = [
  {
    id: 'desert-rally-drift-3d',
    num: '01',
    shape: 'triangle',
    title: 'DESERT RALLY DRIFT 3D',
    subtitle: 'WebGL Off-Road Racing Game',
    description:
      'A lightweight, browser-based 3D racing simulator featuring custom vehicle drift physics, procedural desert environments, and real-time checkpoint scoring powered by Three.js and modern WebGL rendering.',
    genre: '3D Arcade Racing',
    platform: 'PC / Desktop Only',
    image: '/assets/projects/gc1-desert-rally.webp',
    demoUrl: 'https://desert-rally-two.vercel.app/',
    githubUrl: 'https://github.com/PradiptaPPLG/desert-rally.git',
    technologies: ['Three.js', 'WebGL', 'JavaScript', 'Physics Engine', 'Vite'],
    features: [
      'Custom vehicle drift physics & tire friction',
      'Procedural desert terrain & low-poly town assets',
      'Real-time checkpoint scoring & timer system',
      'Direct browser execution (Zero installation, 60 FPS)',
    ],
    controls: 'WASD / Arrow Keys',
    status: 'Live Demo',
    fps: '60 FPS Native',
    accent: '#ccff00',
  },
  {
    id: 'delivery-pizza-3d',
    num: '02',
    shape: 'circle',
    title: 'DELIVERY PIZZA 3D',
    subtitle: 'WebGL Courier & Drift Simulator',
    description:
      'A fast-paced, browser-based 3D driving simulator combining arcade pizza delivery missions with custom vehicle drift physics, Japanese mountain touge passes, and procedural Web Audio engine sounds powered by Three.js and modern WebGL rendering.',
    genre: '3D Courier & Drift',
    platform: 'PC / Desktop Only',
    image: '/assets/projects/gc2-delivery-pizza.webp',
    demoUrl: 'https://delivery-pizza-roan.vercel.app/',
    githubUrl: 'https://github.com/PradiptaPPLG/delivery-pizza.git',
    technologies: ['Three.js', 'WebGL', 'Web Audio API', 'JavaScript', 'Physics Engine', 'Vite'],
    features: [
      'Interactive pizza courier delivery missions & wage system',
      'Custom touge drift physics & combo multiplier scoring',
      'Procedural Web Audio engine sounds & nitro turbo boost',
      'Mini-map navigation from factory to residential checkpoints',
    ],
    controls: 'WASD / Arrows • [E] Interact • [P] Engine',
    status: 'Live Demo',
    fps: '80 FPS High Refresh',
    accent: '#ccff00',
  },
  {
    id: 'meowzzle-cat-puzzle',
    num: '03',
    shape: 'cross',
    title: 'MEOWZZLE',
    subtitle: 'HTML5 Canvas Polyomino Puzzle',
    description:
      'A cozy, tactile browser-based cat polyomino puzzle game combining spatial grid mechanics with procedural feline animations, dual dynamic environments (Sunny Beach & Cozy Living Room), and a zero-dependency procedural Web Audio vocal synthesis engine.',
    genre: 'Cozy Spatial Puzzle',
    platform: 'Cross-Platform (Mobile & PC)',
    image: '/assets/projects/gc3-meowzzle.webp',
    demoUrl: 'https://meowzzle.vercel.app/',
    githubUrl: 'https://github.com/PradiptaPPLG/meowzzle.git',
    technologies: ['HTML5 Canvas', 'JavaScript', 'Web Audio API', 'CSS3', 'Spring Physics', 'Vercel'],
    features: [
      '8 handcrafted progressive levels featuring unique feline mechanics & liquid cat morphing',
      'Zero-dependency procedural Web Audio vocal synthesizer (purrs, meows, squishes, & chimes)',
      'Dual dynamic environments: Sunny Beach (animated waves & crabs) & Cozy Living Room',
      'Smooth spring physics & mobile-first touch-lift controls for seamless cross-device play',
    ],
    controls: 'Drag & Drop • Tap / [R] Rotate • Double-Tap Morph',
    status: 'Live Demo',
    fps: '60 FPS Smooth',
    accent: '#ccff00',
  },
];

function ConsoleGlyph({ shape, active }) {
  const cls = `arcade-glyph is-${shape} ${active ? 'is-lit' : ''}`;
  if (shape === 'triangle') {
    return (
      <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <polygon points="8,2.2 14,13 2,13" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
      </svg>
    );
  }
  if (shape === 'circle') {
    return (
      <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="5.3" stroke="currentColor" strokeWidth="1.75" />
      </svg>
    );
  }
  if (shape === 'cross') {
    return (
      <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="10" height="10" rx="1.2" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

function CartridgeCard({ game, isActive, onSelect, onPlay }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e) => {
    if (typeof window !== 'undefined' && window.innerWidth <= 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 10, ry: px * 12 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <motion.div
      className={`arcade-cartridge ${isActive ? 'is-active' : ''}`}
      onClick={onSelect}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      animate={{
        y: isActive ? -8 : 0,
        rotateX: tilt.rx,
        rotateY: tilt.ry,
        scale: isActive ? 1.02 : 0.985,
      }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      style={{ '--cart-accent': game.accent }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      {isActive && (
        <motion.div
          layoutId="arcade-active-ring"
          className="arcade-cartridge-glow"
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        />
      )}

      {/* Top Cartridge Grip & Slot Number */}
      <div className="arcade-cartridge-top">
        <div className="arcade-glyph-strip" aria-hidden="true">
          {['triangle', 'circle', 'cross', 'square'].map((s) => (
            <ConsoleGlyph key={s} shape={s} active={isActive && game.shape === s} />
          ))}
        </div>
        <span className="arcade-cartridge-num">SLOT {game.num}</span>
        <span className="game-badge game-badge-status">
          <span className="game-status-dot" />
          {game.status}
        </span>
      </div>

      {/* Screen Preview with CRT Scanlines */}
      <div className="arcade-screen-frame">
        <img src={game.image} alt={game.title} className="arcade-screen-img" loading="lazy" draggable={false} />
        <div className="arcade-screen-scanlines" aria-hidden="true" />
        <div className="arcade-screen-overlay">
          <span className="game-badge game-badge-genre">
            <Flame size={11} />
            {game.genre}
          </span>
          <button
            type="button"
            className="arcade-quick-play"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
              onPlay(game);
            }}
            aria-label={`Play ${game.title}`}
          >
            <Play size={14} fill="currentColor" />
            <span>INSERT & PLAY</span>
          </button>
        </div>
      </div>

      {/* Cartridge Label */}
      <div className="arcade-cartridge-body">
        <h3 className="arcade-cartridge-title">{game.title}</h3>
        <div className="arcade-cartridge-sub">{game.subtitle}</div>
        <div className="arcade-cartridge-specs">
          <span>{game.fps}</span>
          <span>•</span>
          <span>{game.platform.includes('Cross') ? 'Mobile & PC' : 'PC / WebGL'}</span>
        </div>
      </div>
    </motion.div>
  );
}

const comicBounceSpring = {
  type: 'spring',
  stiffness: 430,
  damping: 17,
  mass: 0.85,
};

const comicContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const comicPopVariants = {
  hidden: { opacity: 0, y: 26, scale: 0.84, rotate: -1.5 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotate: 0,
    transition: comicBounceSpring,
  },
};

const comicTitleWordVariants = (tiltDeg = 0) => ({
  hidden: { opacity: 0, y: 28, scale: 0.8, rotate: tiltDeg },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotate: 0,
    transition: { ...comicBounceSpring, stiffness: 460, damping: 16 },
  },
});

const comicCardDeckVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.18,
    },
  },
};

const comicCardItemVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.82, rotate: -2 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotate: 0,
    transition: { ...comicBounceSpring, stiffness: 390, damping: 16 },
  },
};

export default function GameCorner() {
  const [selectedId, setSelectedId] = useState(GAMES[0].id);
  const [playingGame, setPlayingGame] = useState(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 768 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 769px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const activeGame = GAMES.find((g) => g.id === selectedId) || GAMES[0];
  const isCross =
    activeGame.platform.toLowerCase().includes('cross') || activeGame.platform.toLowerCase().includes('mobile');

  useEffect(() => {
    if (!playingGame) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPlayingGame(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playingGame]);

  return (
    <section className="section section-alt game-corner-section" id="games">
      <div className="container">
        {/* Section Header */}
        <motion.div
          className="game-corner-header"
          variants={isDesktop ? comicContainerVariants : undefined}
          initial={isDesktop ? 'hidden' : false}
          whileInView={isDesktop ? 'visible' : undefined}
          viewport={{ once: true, amount: 0.25 }}
        >
          <div>
            <motion.div className="game-manga-tag" variants={isDesktop ? comicPopVariants : undefined}>
              <Gamepad2 size={15} />
              <span>INTERACTIVE 3D ARCADE</span>
              <span className="game-manga-sfx" aria-hidden="true">ゲーム!</span>
            </motion.div>
            <h2 className="section-title game-manga-title">
              <motion.span
                className="game-manga-word-top"
                style={{ display: 'inline-block' }}
                variants={isDesktop ? comicTitleWordVariants(-2) : undefined}
              >
                GAME
              </motion.span>
              <motion.em
                className="game-manga-word-bottom"
                style={{ display: 'inline-block' }}
                variants={isDesktop ? comicTitleWordVariants(2) : undefined}
              >
                CORNER
              </motion.em>
            </h2>
            <motion.p className="game-manga-subtitle" variants={isDesktop ? comicPopVariants : undefined}>
              Select an arcade cartridge to inspect specs & controls, or insert & play directly in your browser.
            </motion.p>
          </div>

          <motion.div className="game-corner-header-actions" variants={isDesktop ? comicPopVariants : undefined}>
            <a
              href="https://github.com/PradiptaPPLG"
              target="_blank"
              rel="noreferrer"
              className="btn-outline game-manga-repo-btn"
            >
              Game Repositories <ExternalLink size={15} />
            </a>
          </motion.div>
        </motion.div>

        {/* 3D Arcade Cartridge Deck */}
        <motion.div
          className="arcade-deck-grid"
          variants={isDesktop ? comicCardDeckVariants : undefined}
          initial={isDesktop ? 'hidden' : false}
          whileInView={isDesktop ? 'visible' : undefined}
          viewport={{ once: true, amount: 0.2 }}
        >
          {GAMES.map((game) => (
            <motion.div key={game.id} variants={isDesktop ? comicCardItemVariants : undefined}>
              <CartridgeCard
                game={game}
                isActive={game.id === activeGame.id}
                onSelect={() => setSelectedId(game.id)}
                onPlay={(g) => setPlayingGame(g)}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Console HUD Inspector for Active Cartridge */}
        <motion.div
          className="arcade-hud-shell"
          initial={isDesktop ? { opacity: 0, y: 28, scale: 0.94 } : false}
          whileInView={isDesktop ? { opacity: 1, y: 0, scale: 1 } : undefined}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ ...comicBounceSpring, delay: 0.2 }}
        >
          <span className="arcade-hud-corner tl" aria-hidden="true" />
          <span className="arcade-hud-corner tr" aria-hidden="true" />
          <span className="arcade-hud-corner bl" aria-hidden="true" />
          <span className="arcade-hud-corner br" aria-hidden="true" />
          <AnimatePresence mode="wait">
            <motion.div
              key={activeGame.id}
              className="arcade-hud-panel"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="arcade-hud-left">
                <div className="arcade-hud-eyebrow">
                  <span className="arcade-hud-slot">CARTRIDGE #{activeGame.num}</span>
                  <span className="game-badge game-badge-genre">
                    <Flame size={11} />
                    {activeGame.genre}
                  </span>
                  <div className="arcade-hud-switch-glyphs" aria-label="Switch cartridge">
                    {GAMES.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        className={`arcade-glyph-btn ${g.id === activeGame.id ? 'is-active' : ''}`}
                        onClick={() => setSelectedId(g.id)}
                        title={`Select ${g.title}`}
                      >
                        <ConsoleGlyph shape={g.shape} active={g.id === activeGame.id} />
                      </button>
                    ))}
                    <button
                      type="button"
                      className="arcade-glyph-btn"
                      onClick={() => setPlayingGame(activeGame)}
                      title="Launch game (Square)"
                    >
                      <ConsoleGlyph shape="square" active={false} />
                    </button>
                  </div>
                </div>
                <h3 className="arcade-hud-title">{activeGame.title}</h3>
                <p className="arcade-hud-desc">{activeGame.description}</p>

                <div className="arcade-hud-features">
                  {activeGame.features.slice(0, 3).map((feat) => (
                    <div key={feat} className="arcade-hud-feature-item">
                      <Sparkles size={12} style={{ color: 'var(--accent-bright)', flexShrink: 0 }} />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                <div className="game-tech-pills" style={{ marginTop: '0.85rem' }}>
                  {activeGame.technologies.map((t) => (
                    <span key={t} className="game-tech-pill">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="arcade-hud-right">
                <div className="arcade-hud-specs-box">
                  <div className={`game-platform-pill ${isCross ? 'is-cross' : 'is-pc'}`}>
                    {isCross ? <Smartphone size={13} /> : <Monitor size={13} />}
                    <span>{activeGame.platform}</span>
                  </div>
                  <div className="arcade-spec-row">
                    <span className="arcade-spec-label">CONTROLS</span>
                    <strong className="arcade-spec-val">{activeGame.controls}</strong>
                  </div>
                  <div className="arcade-spec-row">
                    <span className="arcade-spec-label">PERFORMANCE</span>
                    <strong className="arcade-spec-val">
                      <Cpu size={13} style={{ color: 'var(--accent-bright)' }} />
                      {activeGame.fps}
                    </strong>
                  </div>
                </div>

                <div className="arcade-hud-actions">
                  <button
                    type="button"
                    className="btn-grad arcade-play-btn"
                    onClick={() => setPlayingGame(activeGame)}
                  >
                    <Play size={15} fill="currentColor" />
                    <span>Play Inside Page</span>
                  </button>
                  <div className="arcade-secondary-actions">
                    <a
                      href={activeGame.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline"
                    >
                      <ExternalLink size={14} />
                      <span>New Tab</span>
                    </a>
                    {activeGame.githubUrl && (
                      <a
                        href={activeGame.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline"
                      >
                        <GitBranch size={14} />
                        <span>Code</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* In-Page Playable Arcade Monitor Modal */}
      <AnimatePresence>
        {playingGame && (
          <motion.div
            className="arcade-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPlayingGame(null)}
          >
            <motion.div
              className="arcade-modal-cabinet"
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="arcade-modal-bar">
                <div className="arcade-modal-info">
                  <span className="game-badge game-badge-status">
                    <span className="game-status-dot" />
                    RUNNING
                  </span>
                  <strong>{playingGame.title}</strong>
                  <span className="arcade-modal-controls">{playingGame.controls}</span>
                </div>
                <div className="arcade-modal-bar-btns">
                  <a
                    href={playingGame.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="arcade-modal-btn"
                    title="Open in new tab"
                  >
                    <Maximize2 size={14} />
                    <span>Fullscreen Tab</span>
                  </a>
                  <button
                    type="button"
                    className="arcade-modal-btn is-close"
                    onClick={() => setPlayingGame(null)}
                    aria-label="Close arcade modal"
                  >
                    <X size={15} />
                    <span>ESC</span>
                  </button>
                </div>
              </div>
              <div className="arcade-modal-viewport">
                <iframe
                  src={playingGame.demoUrl}
                  title={playingGame.title}
                  className="arcade-modal-iframe"
                  allow="autoplay; fullscreen; gamepad"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
