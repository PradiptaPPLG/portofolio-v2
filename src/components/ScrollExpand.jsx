'use client';

import { useCallback, useEffect, useRef } from 'react';

import './ScrollExpand.css';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};

const ScrollExpand = ({
  src = '',
  mobileSrc = '',
  bgImage = '',
  darkenOnScroll = false,
  mediaType = 'image',
  poster = '',
  alt = '',
  title = '',
  splitTitle = null,
  scrollHint = '',
  startWidth = 42,
  startHeight = 58,
  startRadius = 24,
  endRadius = 0,
  mediaZoom = 1.35,
  scrollDistance = 1.2,
  holdDistance = 0.35,
  smoothing = 0.1,
  overlayScrim = 0.45,
  expandThreshold = 0.68,
  expandEnd = 1.0,
  scrollableOverlay = false,
  useWindowScroll = false,
  enabled = true,
  onExpandedChange,
  children,
  className = '',
  style,
  ...rest
}) => {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const mediaRef = useRef(null);
  const titleRef = useRef(null);
  const splitLeftRef = useRef(null);
  const splitRightRef = useRef(null);
  const overlayRef = useRef(null);
  const scrollContentRef = useRef(null);
  const scrimRef = useRef(null);
  const hintRef = useRef(null);
  const bgWrapRef = useRef(null);
  const bgImgRef = useRef(null);
  const darkenRef = useRef(null);
  const expandedRef = useRef(false);

  const propsRef = useRef({});
  propsRef.current = {
    startWidth,
    startHeight,
    startRadius,
    endRadius,
    mediaZoom,
    scrollDistance,
    holdDistance,
    smoothing,
    overlayScrim,
    expandThreshold,
    expandEnd,
    scrollableOverlay,
    useWindowScroll,
    enabled,
    onExpandedChange
  };

  const applyProgress = useCallback(p => {
    const frame = frameRef.current;
    const media = mediaRef.current;
    if (!frame || !media) return;
    const c = propsRef.current;

    const expandP = clamp(p / (c.expandEnd || 1), 0, 1);
    const e = smoothstep(0, 1, expandP);

    const w = c.startWidth + (100 - c.startWidth) * e;
    const h = c.startHeight + (100 - c.startHeight) * e;
    const ix = Math.max(0, (100 - w) / 2);
    const iy = Math.max(0, (100 - h) / 2);
    const r = c.startRadius + (c.endRadius - c.startRadius) * e;
    frame.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${r}px)`;

    media.style.transform = `scale(${c.mediaZoom + (1 - c.mediaZoom) * e})`;

    if (scrimRef.current) scrimRef.current.style.opacity = `${c.overlayScrim * e}`;

    if (bgImgRef.current) {
      bgImgRef.current.style.transform = `scale(${1.08 - 0.08 * e})`;
    }

    if (darkenRef.current) {
      const darkProg = smoothstep(0.0, 0.72, expandP);
      darkenRef.current.style.opacity = `${darkProg * 0.9}`;
    }

    if (bgWrapRef.current && rootRef.current) {
      const rRect = rootRef.current.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const inView = rRect.top < vh * 0.92 && rRect.bottom > vh * 0.08;
      bgWrapRef.current.classList.toggle('is-active', inView);
    }

    if (titleRef.current) {
      const out = smoothstep(0.4, 0.88, expandP);
      titleRef.current.style.opacity = `${1 - out}`;
      titleRef.current.style.transform = `translate3d(0, ${-28 * out}px, 0) scale(${1 + 0.06 * out})`;
    }

    if (splitLeftRef.current && splitRightRef.current) {
      const split = smoothstep(0.02, 0.78, expandP);
      const fade = 1 - smoothstep(0.55, 0.88, expandP);
      splitLeftRef.current.style.transform = `translate3d(${-85 * split}vw, 0, 0)`;
      splitLeftRef.current.style.opacity = `${fade}`;
      splitRightRef.current.style.transform = `translate3d(${85 * split}vw, 0, 0)`;
      splitRightRef.current.style.opacity = `${fade}`;
    }

    if (hintRef.current) {
      const gone = smoothstep(0, 0.14, expandP);
      hintRef.current.style.opacity = `${1 - gone}`;
      hintRef.current.style.transform = `translate3d(0, ${8 * gone}px, 0)`;
    }

    if (overlayRef.current) {
      if (c.onExpandedChange) {
        // Controlled cleanly by child Framer Motion animations without CSS double-fade
        overlayRef.current.style.opacity = '1';
        overlayRef.current.style.transform = 'none';
      } else {
        const inn = smoothstep(c.expandThreshold, Math.min(1, c.expandThreshold + 0.08), p);
        overlayRef.current.style.opacity = `${inn}`;
        overlayRef.current.style.transform = `translate3d(0, ${18 * (1 - inn)}px, 0)`;
      }
    }

    const isExp = p >= c.expandThreshold;
    if (isExp !== expandedRef.current) {
      expandedRef.current = isExp;
      if (c.onExpandedChange) c.onExpandedChange(isExp);
    }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!root || !track || !stage) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let current = 0;
    let target = 0;
    let stageH = 0;
    let maxShift = 0;
    let running = false;

    const applyOverlayScroll = () => {
      const c = propsRef.current;
      if (!c.scrollableOverlay || !scrollContentRef.current || stageH <= 0) return;
      const holdEnd = stageH * (Math.max(0, c.scrollDistance) + Math.max(0, c.holdDistance));
      const rawScrolled = c.useWindowScroll ? -track.getBoundingClientRect().top : root.scrollTop;
      const yShift = clamp(rawScrolled - holdEnd, 0, maxShift);
      scrollContentRef.current.style.transform = `translate3d(0, ${-yShift}px, 0)`;
    };

    const measure = () => {
      const c = propsRef.current;
      stageH = c.useWindowScroll ? window.innerHeight : root.clientHeight;
      if (stageH <= 0) return;
      stage.style.height = `${stageH}px`;
      const contentH = c.scrollableOverlay && scrollContentRef.current ? scrollContentRef.current.scrollHeight : stageH;
      maxShift = c.scrollableOverlay ? Math.max(0, contentH - stageH) : 0;
      track.style.height = `${stageH * (1 + Math.max(0, c.scrollDistance) + Math.max(0, c.holdDistance)) + maxShift}px`;

      const w = root.clientWidth || stageH;
      stage.style.setProperty('--se-title-size', `${clamp(w * 0.075, 20, 84)}px`);
      applyOverlayScroll();
    };

    const readProgress = () => {
      const c = propsRef.current;
      if (!c.enabled) return 1;
      const span = stageH * Math.max(0.01, c.scrollDistance);
      if (c.useWindowScroll) {
        const top = track.getBoundingClientRect().top;
        return clamp(-top / span, 0, 1);
      }
      return clamp(root.scrollTop / span, 0, 1);
    };

    const tick = () => {
      const c = propsRef.current;
      const k = c.smoothing <= 0 ? 1 : 1 - Math.exp(-1 / (60 * c.smoothing));
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
      }
      applyProgress(current);
      raf = running ? requestAnimationFrame(tick) : 0;
    };

    const kick = () => {
      if (running) return;
      running = true;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      applyOverlayScroll();
      target = readProgress();
      if (propsRef.current.smoothing <= 0 || reduceMotion) {
        current = target;
        applyProgress(current);
        return;
      }
      kick();
    };

    const onResize = () => {
      measure();
      target = readProgress();
      current = target;
      applyProgress(current);
    };

    measure();
    target = readProgress();
    current = target;
    applyProgress(current);

    const scroller = useWindowScroll ? window : root;
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(root);
    if (scrollContentRef.current) ro.observe(scrollContentRef.current);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
    };
  }, [applyProgress, useWindowScroll]);

  const media =
    mediaType === 'video' ? (
      <video
        ref={mediaRef}
        className="scroll-expand__media"
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
      />
    ) : (
      mobileSrc ? (
        <picture>
          <source media="(max-width: 768px)" srcSet={mobileSrc} />
          <img ref={mediaRef} className="scroll-expand__media" src={src} alt={alt} draggable={false} />
        </picture>
      ) : (
        <img ref={mediaRef} className="scroll-expand__media" src={src} alt={alt} draggable={false} />
      )
    );

  return (
    <div
      ref={rootRef}
      className={`scroll-expand ${useWindowScroll ? '' : 'scroll-expand--scroller'} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <div ref={trackRef} className="scroll-expand__track">
        <div ref={stageRef} className="scroll-expand__stage">
          {darkenOnScroll && !bgImage ? (
            <div ref={darkenRef} className="scroll-expand__darken" />
          ) : null}
          {bgImage ? (
            <div ref={bgWrapRef} className="scroll-expand__bg">
              <img
                ref={bgImgRef}
                src={bgImage}
                alt=""
                className="scroll-expand__bg-img"
                draggable={false}
              />
              <div className="scroll-expand__bg-vignette" />
            </div>
          ) : null}
          <div ref={frameRef} className="scroll-expand__frame">
            {media}
            <div ref={scrimRef} className="scroll-expand__scrim" />
            {children ? (
              <div
                ref={overlayRef}
                className={`scroll-expand__overlay ${scrollableOverlay ? 'scroll-expand__overlay--scrollable' : ''}`.trim()}
              >
                {scrollableOverlay ? (
                  <div ref={scrollContentRef} className="scroll-expand__scroll-content">
                    {children}
                  </div>
                ) : (
                  children
                )}
              </div>
            ) : null}
          </div>
          {splitTitle && splitTitle.length === 2 ? (
            <div className="scroll-expand__split-title">
              <span ref={splitLeftRef} className="scroll-expand__split-line">
                {splitTitle[0]}
              </span>
              <span ref={splitRightRef} className="scroll-expand__split-line">
                {splitTitle[1]}
              </span>
            </div>
          ) : title ? (
            <div ref={titleRef} className="scroll-expand__title">
              {title}
            </div>
          ) : null}
          {scrollHint ? (
            <div ref={hintRef} className="scroll-expand__hint">
              {scrollHint}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ScrollExpand;
