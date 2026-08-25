// ============================================
// Aethera — Cinematic Hero Section with Grainient WebGL Background
// ============================================

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores';
import Grainient from '../components/Grainient';

export function LandingPage() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoOpacity, setVideoOpacity] = useState(0);

  // Custom fade-in/fade-out loop logic using React useEffect, useRef, and requestAnimationFrame
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let animationFrameId: number;

    const checkVideoTime = () => {
      if (video && video.duration > 0) {
        const currentTime = video.currentTime;
        const duration = video.duration;
        const fadeDuration = 0.5;

        if (currentTime < fadeDuration) {
          // Fade in over first 0.5s at the start (opacity 0 to 1)
          setVideoOpacity(Math.min(1, Math.max(0, currentTime / fadeDuration)));
        } else if (currentTime > duration - fadeDuration) {
          // Fade out over final 0.5s before the end (opacity 1 to 0)
          setVideoOpacity(Math.min(1, Math.max(0, (duration - currentTime) / fadeDuration)));
        } else {
          setVideoOpacity(1);
        }
      }
      animationFrameId = requestAnimationFrame(checkVideoTime);
    };

    animationFrameId = requestAnimationFrame(checkVideoTime);

    // On ended event: set opacity to 0, wait 100ms, reset currentTime = 0, then play() again
    const handleEnded = () => {
      setVideoOpacity(0);
      setTimeout(() => {
        if (video) {
          video.currentTime = 0;
          video.play().catch(() => {});
        }
      }, 100);
    };

    video.addEventListener('ended', handleEnded);

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (video) {
        video.removeEventListener('ended', handleEnded);
      }
    };
  }, []);

  const handleBeginJourney = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-white text-black font-inter selection:bg-black selection:text-white">
      {/* ===== Background Grainient WebGL Shader (Layer z-0) ===== */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-40 mix-blend-multiply">
        <Grainient
          color1="#FF9FFC"
          color2="#5227FF"
          color3="#B497CF"
          timeSpeed={0.25}
          colorBalance={0}
          warpStrength={1}
          warpFrequency={5}
          warpSpeed={2}
          warpAmplitude={50}
          blendAngle={0}
          blendSoftness={0.05}
          rotationAmount={500}
          noiseScale={2}
          grainAmount={0.1}
          grainScale={2}
          grainAnimated={false}
          contrast={1.5}
          gamma={1}
          saturation={1}
          centerX={0}
          centerY={0}
          zoom={0.9}
        />
      </div>

      {/* ===== Background video layer (z-0) positioned near bottom: top: '300px' with inset: 'auto 0 0 0' ===== */}
      <div
        className="absolute w-full overflow-hidden pointer-events-none z-0"
        style={{
          top: '300px',
          inset: 'auto 0 0 0',
          height: 'calc(100vh - 300px)',
          minHeight: '420px',
        }}
      >
        <video
          ref={videoRef}
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_083109_283f3553-e28f-428b-a723-d639c617eb2b.mp4"
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover transition-opacity duration-150"
          style={{ opacity: videoOpacity }}
        />

        {/* Gradient overlay: absolute inset-0 bg-gradient-to-b from-white via-transparent to-white positioned over the video */}
        <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white pointer-events-none" />
      </div>

      {/* Navigation Bar (z-10) */}
      <header className="relative z-10 w-full">
        <nav className="flex justify-between items-center px-8 py-6 max-w-7xl mx-auto w-full">
          {/* Logo */}
          <div className="flex items-center">
            <span className="font-instrument text-3xl tracking-tight text-[#000000] font-normal cursor-pointer select-none">
              Aethera<sup className="text-sm font-sans align-super">®</sup>
            </span>
          </div>

          {/* Menu items: Home (#000000), Studio, About, Journal, Reach Us (all others #6F6F6F) */}
          <div className="hidden md:flex items-center gap-8 text-sm">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-[#000000] font-medium transition-colors"
            >
              Home
            </button>
            <button
              onClick={handleBeginJourney}
              className="text-[#6F6F6F] hover:text-[#000000] transition-colors"
            >
              Studio
            </button>
            <button
              onClick={handleBeginJourney}
              className="text-[#6F6F6F] hover:text-[#000000] transition-colors"
            >
              About
            </button>
            <button
              onClick={handleBeginJourney}
              className="text-[#6F6F6F] hover:text-[#000000] transition-colors"
            >
              Journal
            </button>
            <button
              onClick={handleBeginJourney}
              className="text-[#6F6F6F] hover:text-[#000000] transition-colors"
            >
              Reach Us
            </button>
          </div>

          {/* CTA button: "Begin Journey", rounded-full, px-6 py-2.5, text-sm, black background (#000000), white text, hover scale 1.03 */}
          <button
            onClick={handleBeginJourney}
            className="rounded-full px-6 py-2.5 text-sm bg-[#000000] text-[#FFFFFF] font-medium hover:scale-[1.03] active:scale-95 transition-all duration-200 cursor-pointer"
          >
            Begin Journey
          </button>
        </nav>
      </header>

      {/* Hero Section (z-10) */}
      <main
        className="relative z-10 flex flex-col items-center justify-center text-center px-6 max-w-7xl mx-auto pb-40"
        style={{ paddingTop: 'calc(8rem - 75px)' }}
      >
        {/* Headline */}
        <h1 className="font-instrument font-normal text-5xl sm:text-7xl md:text-8xl max-w-7xl tracking-[-2.46px] leading-[0.95] text-[#000000] animate-fade-rise select-none">
          Beyond <span className="italic text-[#6F6F6F]">silence,</span> we build{' '}
          <span className="italic text-[#6F6F6F]">the eternal.</span>
        </h1>

        {/* Description */}
        <p className="font-inter text-base sm:text-lg max-w-2xl mt-8 leading-relaxed text-[#6F6F6F] animate-fade-rise-delay">
          Building platforms for brilliant minds, fearless makers, and thoughtful souls. Through the noise,
          we craft digital havens for deep work and pure flows.
        </p>

        {/* Hero CTA Button */}
        <button
          onClick={handleBeginJourney}
          className="font-inter rounded-full px-14 py-5 text-base mt-12 bg-[#000000] text-[#FFFFFF] font-medium hover:scale-[1.03] active:scale-95 transition-all duration-200 animate-fade-rise-delay-2 cursor-pointer shadow-sm"
        >
          Begin Journey
        </button>

        {/* Subtle direct entrance to PashuCare Farmer Health Portal */}
        <div className="mt-8 animate-fade-rise-delay-2 flex items-center gap-2 text-xs text-[#6F6F6F]">
          <span>Integrated with</span>
          <button
            onClick={() => navigate('/login')}
            className="text-[#000000] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>PashuCare Livestock Healthcare Portal</span>
            <span>→</span>
          </button>
        </div>
      </main>
    </div>
  );
}
