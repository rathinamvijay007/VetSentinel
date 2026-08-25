import React, { useEffect, useRef, useState, useId } from 'react';

export interface GlassSurfaceProps {
  children?: React.ReactNode;
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  borderWidth?: number;
  brightness?: number;
  opacity?: number;
  blur?: number;
  displace?: number;
  backgroundOpacity?: number;
  saturation?: number;
  distortionScale?: number;
  redOffset?: number;
  greenOffset?: number;
  blueOffset?: number;
  xChannel?: 'R' | 'G' | 'B';
  yChannel?: 'R' | 'G' | 'B';
  mixBlendMode?:
    | 'normal'
    | 'multiply'
    | 'screen'
    | 'overlay'
    | 'darken'
    | 'lighten'
    | 'color-dodge'
    | 'color-burn'
    | 'hard-light'
    | 'soft-light'
    | 'difference'
    | 'exclusion'
    | 'hue'
    | 'saturation'
    | 'color'
    | 'luminosity'
    | 'plus-darker'
    | 'plus-lighter';
  className?: string;
  style?: React.CSSProperties;
  variant?: 'light' | 'dark' | 'subtle';
  hoverEffect?: boolean;
}

const useDarkMode = () => {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    // For this enterprise green theme, we keep light glass regardless of system — but track for fallback
    setIsDark(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return isDark;
};

const GlassSurface: React.FC<GlassSurfaceProps> = ({
  children,
  width,
  height,
  borderRadius = 20,
  borderWidth = 0.07,
  brightness = 50,
  opacity = 0.93,
  blur = 11,
  displace = 0,
  backgroundOpacity = 0,
  saturation = 1,
  distortionScale = -180,
  redOffset = 0,
  greenOffset = 10,
  blueOffset = 20,
  xChannel = 'R',
  yChannel = 'G',
  mixBlendMode = 'difference',
  className = '',
  style = {},
  variant = 'light',
  hoverEffect = true,
}) => {
  const uniqueId = useId().replace(/:/g, '-');
  const filterId = `glass-filter-${uniqueId}`;
  const redGradId = `red-grad-${uniqueId}`;
  const blueGradId = `blue-grad-${uniqueId}`;

  const [svgSupported, setSvgSupported] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const feImageRef = useRef<SVGFEImageElement>(null);
  const redChannelRef = useRef<SVGFEDisplacementMapElement>(null);
  const greenChannelRef = useRef<SVGFEDisplacementMapElement>(null);
  const blueChannelRef = useRef<SVGFEDisplacementMapElement>(null);
  const gaussianBlurRef = useRef<SVGFEGaussianBlurElement>(null);
  const isDarkMode = useDarkMode();

  const generateDisplacementMap = () => {
    const rect = containerRef.current?.getBoundingClientRect();
    const actualWidth = rect?.width || 400;
    const actualHeight = rect?.height || 200;
    const edgeSize = Math.min(actualWidth, actualHeight) * (borderWidth * 0.5);
    const svgContent = `
      <svg viewBox="0 0 ${actualWidth} ${actualHeight}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${redGradId}" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="red"/>
          </linearGradient>
          <linearGradient id="${blueGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#0000"/>
            <stop offset="100%" stop-color="blue"/>
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" fill="black"></rect>
        <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" rx="${borderRadius}" fill="url(#${redGradId})" />
        <rect x="0" y="0" width="${actualWidth}" height="${actualHeight}" rx="${borderRadius}" fill="url(#${blueGradId})" style="mix-blend-mode: ${mixBlendMode}" />
        <rect x="${edgeSize}" y="${edgeSize}" width="${actualWidth - edgeSize * 2}" height="${actualHeight - edgeSize * 2}" rx="${borderRadius}" fill="hsl(0 0% ${brightness}% / ${opacity})" style="filter:blur(${blur}px)" />
      </svg>
    `;
    return `data:image/svg+xml,${encodeURIComponent(svgContent)}`;
  };

  const updateDisplacementMap = () => {
    if (feImageRef.current) feImageRef.current.setAttribute('href', generateDisplacementMap());
  };

  useEffect(() => {
    updateDisplacementMap();
    [
      { ref: redChannelRef, offset: redOffset },
      { ref: greenChannelRef, offset: greenOffset },
      { ref: blueChannelRef, offset: blueOffset },
    ].forEach(({ ref, offset }) => {
      if (ref.current) {
        ref.current.setAttribute('scale', (distortionScale + offset).toString());
        ref.current.setAttribute('xChannelSelector', xChannel);
        ref.current.setAttribute('yChannelSelector', yChannel);
      }
    });
    gaussianBlurRef.current?.setAttribute('stdDeviation', displace.toString());
  }, [width, height, borderRadius, borderWidth, brightness, opacity, blur, displace, distortionScale, redOffset, greenOffset, blueOffset, xChannel, yChannel, mixBlendMode]);

  useEffect(() => {
    setSvgSupported(supportsSVGFilters());
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(() => setTimeout(updateDisplacementMap, 0));
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const t = setTimeout(updateDisplacementMap, 0);
    return () => clearTimeout(t);
  }, [width, height]);

  const supportsSVGFilters = () => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return false;
    const isWebkit = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);
    const isFirefox = /Firefox/.test(navigator.userAgent);
    if (isWebkit || isFirefox) return false;
    const div = document.createElement('div');
    div.style.backdropFilter = `url(#${filterId})`;
    return div.style.backdropFilter !== '';
  };

  const supportsBackdropFilter = () => {
    if (typeof window === 'undefined') return false;
    return CSS.supports('backdrop-filter', 'blur(10px)');
  };

  const isLiquidEnabled = svgSupported && displace !== 0 && distortionScale !== 0;

  const getContainerStyles = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      ...style,
      borderRadius: `${borderRadius}px`,
    } as React.CSSProperties;

    if (width !== undefined) base.width = typeof width === 'number' ? `${width}px` : width;
    if (height !== undefined) base.height = typeof height === 'number' ? `${height}px` : height;

    const backdropFilterSupported = supportsBackdropFilter();

    // enterprise light glass over green
    if (variant === 'dark') {
      // deep forest glass for sidebar / quick actions
      return {
        ...base,
        background: 'linear-gradient(180deg, rgba(26,48,32,0.72) 0%, rgba(16,34,22,0.68) 100%)',
        backdropFilter: backdropFilterSupported ? `blur(${Math.max(14, blur + 2)}px) saturate(${saturation * 1.2})` : undefined,
        WebkitBackdropFilter: backdropFilterSupported ? `blur(${Math.max(14, blur + 2)}px) saturate(${saturation * 1.2})` : undefined,
        border: '1px solid rgba(255,255,255,0.10)',
        boxShadow: `inset 0 1px 0 0 rgba(255,255,255,0.10), inset 0 -1px 0 0 rgba(0,0,0,0.2), 0 8px 32px rgba(0,0,0,0.22), 0 2px 8px rgba(0,0,0,0.12)`,
      };
    }

    if (variant === 'subtle') {
      return {
        ...base,
        background: 'rgba(255,255,255,0.56)',
        backdropFilter: backdropFilterSupported ? `blur(${blur}px) saturate(${saturation})` : undefined,
        WebkitBackdropFilter: backdropFilterSupported ? `blur(${blur}px) saturate(${saturation})` : undefined,
        border: '1px solid rgba(255,255,255,0.32)',
        boxShadow: `0 4px 20px rgba(16,40,24,0.08), inset 0 1px 0 rgba(255,255,255,0.7)`,
      };
    }

    // default light liquid glass - premium white
    if (isLiquidEnabled) {
      return {
        ...base,
        background: isDarkMode ? `hsl(0 0% 0% / ${backgroundOpacity || 0.06})` : `hsl(0 0% 100% / ${backgroundOpacity || 0.68})`,
        backdropFilter: `url(#${filterId}) saturate(${saturation})`,
        WebkitBackdropFilter: `url(#${filterId}) saturate(${saturation})`,
        border: '1px solid rgba(255,255,255,0.38)',
        boxShadow: `0 8px 32px rgba(16,40,24,0.10), 0 1px 3px rgba(16,40,24,0.08), inset 0 1px 0 rgba(255,255,255,0.65), inset 0 -1px 0 rgba(255,255,255,0.18)`,
      };
    }

    // standard blur fallback - most common path
    if (!backdropFilterSupported) {
      return {
        ...base,
        background: 'rgba(255,255,255,0.92)',
        border: '1px solid rgba(255,255,255,0.9)',
        boxShadow: `0 8px 32px rgba(16,40,24,0.08), 0 1px 3px rgba(16,40,24,0.06)`,
      };
    }

    // premium light glass
    return {
      ...base,
      background: backgroundOpacity ? `rgba(255,255,255,${Math.min(0.85, 0.58 + backgroundOpacity)})` : 'rgba(255,255,255,0.74)',
      backdropFilter: `blur(${blur}px) saturate(${saturation}) brightness(1.02)`,
      WebkitBackdropFilter: `blur(${blur}px) saturate(${saturation}) brightness(1.02)`,
      border: '1px solid rgba(255,255,255,0.44)',
      boxShadow: `0 8px 32px rgba(16,40,24,0.09), 0 2px 12px rgba(16,40,24,0.06), inset 0 1px 0 rgba(255,255,255,0.72), inset 0 -1px 0 rgba(255,255,255,0.14)`,
    };
  };

  const glassSurfaceClasses =
    'relative flex flex-col overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)]';

  const hoverClasses = hoverEffect
    ? 'hover:shadow-[0_12px_40px_rgba(16,40,24,0.13),0_4px_16px_rgba(16,40,24,0.08)] hover:-translate-y-[1px] hover:border-white/50'
    : '';

  const focusClasses = 'focus-within:ring-2 focus-within:ring-[#0a7a3a]/20 focus-within:ring-offset-0';

  return (
    <div
      ref={containerRef}
      className={`${glassSurfaceClasses} ${hoverClasses} ${focusClasses} ${className}`}
      style={getContainerStyles()}
    >
      {/* SVG filter definition - only when liquid distortion is intended */}
      {isLiquidEnabled && (
        <svg className="w-full h-full pointer-events-none absolute inset-0 opacity-0 -z-10" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id={filterId} colorInterpolationFilters="sRGB" x="0%" y="0%" width="100%" height="100%">
              <feImage ref={feImageRef} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map" />
              <feDisplacementMap ref={redChannelRef} in="SourceGraphic" in2="map" id="redchannel" result="dispRed" />
              <feColorMatrix
                in="dispRed"
                type="matrix"
                values="1 0 0 0 0
                        0 0 0 0 0
                        0 0 0 0 0
                        0 0 0 1 0"
                result="red"
              />
              <feDisplacementMap ref={greenChannelRef} in="SourceGraphic" in2="map" id="greenchannel" result="dispGreen" />
              <feColorMatrix
                in="dispGreen"
                type="matrix"
                values="0 0 0 0 0
                        0 1 0 0 0
                        0 0 0 0 0
                        0 0 0 1 0"
                result="green"
              />
              <feDisplacementMap ref={blueChannelRef} in="SourceGraphic" in2="map" id="bluechannel" result="dispBlue" />
              <feColorMatrix
                in="dispBlue"
                type="matrix"
                values="0 0 0 0 0
                        0 0 0 0 0
                        0 0 1 0 0
                        0 0 0 1 0"
                result="blue"
              />
              <feBlend in="red" in2="green" mode="screen" result="rg" />
              <feBlend in="rg" in2="blue" mode="screen" result="output" />
              <feGaussianBlur ref={gaussianBlurRef} in="output" stdDeviation="0.7" />
            </filter>
          </defs>
        </svg>
      )}

      {/* Top specular highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-60"
      />

      <div className="relative z-10 w-full h-full flex flex-col min-w-0">
        {children}
      </div>
    </div>
  );
};

export default GlassSurface;
