import { useState, useEffect, useMemo } from 'react';
import logo from '../../../images/logo/logo-new-white.svg';
import { FaPlane } from 'react-icons/fa';
import { createPortal } from 'react-dom';

export function BranchWelcomeAnimation({ branchName, isOpen, onComplete }) {
  const [phase, setPhase] = useState('enter');

  const blobs = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        animationDelay: `${i * 0.5}s`,
        animationDuration: `${3 + Math.random() * 2}s`
      })),
    []
  );

  useEffect(() => {
    if (!isOpen) {
      setPhase('enter');
      return;
    }
    const enterTimer = setTimeout(() => setPhase('display'), 500);
    const exitTimer = setTimeout(() => setPhase('exit'), 3000);

    const completeTimer = setTimeout(() => {
      onComplete();
    }, 4000);

    return () => {
      clearTimeout(enterTimer);
      clearTimeout(exitTimer);
      clearTimeout(completeTimer);
    };
  }, [isOpen, onComplete]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center overflow-hidden"
      style={{ zIndex: 100000 }}>
      {/* Animated background */}
      <div
        className={`position-absolute w-100 h-100`}
        style={{
          background:
            // 'linear-gradient(83deg,rgba(13, 110, 253, 1) 0%, rgba(20, 165, 171, 1) 50%, rgba(167, 220, 207, 1) 100%)',
            // 'linear-gradient(120deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
            // 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #cbd5e1 100%)',
            // 'linear-gradient(135deg, #0b2447 0%, #19376d 50%, #576cbc 100%)',
            'linear-gradient(135deg, #0f172a 0%, #111827 45%, #1e293b 100%)',
          transition: 'opacity 0.5s',
          // stays opaque through 'exit' so the page underneath never shows before the reload
          opacity: phase === 'enter' ? 0 : 1
        }}
      />

      {/* Floating blobs */}
      <div className="position-absolute w-100 h-100 overflow-hidden">
        {blobs.map((blob, i) => (
          <div
            key={i}
            className="position-absolute rounded-circle bg-white"
            style={{
              width: '8rem',
              height: '8rem',
              filter: 'blur(3rem)',
              opacity: 0.1,
              ...blob,
              animation: `pulse 2s ease-in-out infinite`
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <div
        className="position-relative text-center d-flex flex-column align-items-center px-3"
        style={{
          transition: 'all 0.7s',
          opacity: phase === 'enter' ? 0 : phase === 'exit' ? 0 : 1,
          transform:
            phase === 'enter'
              ? 'scale(0.9) translateY(2rem)'
              : phase === 'exit'
                ? 'scale(1.1) translateY(-2rem)'
                : 'scale(1) translateY(0)'
        }}>
        {/* Logo */}
        <div className="mb-4" style={{ animation: 'bounce 2s infinite' }}>
          <img
            src={logo}
            alt="brand-logo"
            className="img-fluid"
            style={{ height: '20rem' }}
            // style={{ height: '5rem', filter: 'drop-shadow(0 0 1rem #000)' }}
          />
        </div>

        {/* Flying plane */}
        <div
          className="position-relative w-100"
          style={{ maxWidth: '24rem', height: '3rem', marginBottom: '2rem' }}>
          <div
            className="position-absolute top-50"
            style={{
              transform: 'translateY(-50%)',
              animation: 'flyPlane 4s linear infinite'
            }}>
            <FaPlane
              className="text-white"
              style={{
                width: '2rem',
                height: '2rem',
                filter: 'drop-shadow(0 0 0.5rem #000)'
              }}
            />
          </div>

          {/* Flight path line */}
          <div
            className="position-absolute top-50 start-0 w-100"
            style={{
              height: '0.125rem',
              background:
                'linear-gradient(to right, transparent, rgba(255,255,255,0.4), transparent)',
              transform: 'translateY(-50%)'
            }}
          />
        </div>

        {/* Welcome text */}
        <h1
          className="display-5 fw-bold text-white mb-3"
          style={{ textShadow: '0 0 0.5rem #000' }}>
          Welcome to
        </h1>
        <h2
          className="display-4 fw-bold text-white mb-3"
          style={{
            textShadow: '0 0 0.7rem #000',
            transition: 'all 1s',
            transitionDelay: '0.3s',
            opacity: phase === 'display' ? 1 : 0,
            transform:
              phase === 'display' ? 'translateY(0)' : 'translateY(1rem)'
          }}>
          {branchName}
        </h2>

        {/* Subtitle */}
        {/* <p
          className="lead text-white-50 mb-4"
          style={{
            transition: 'all 1s',
            transitionDelay: '0.5s',
            opacity: phase === 'display' ? 1 : 0
          }}>
          USB-Matrix Systems
        </p> */}

        {/* Loading indicator */}
        <div
          className="d-flex align-items-center gap-2 text-white-50 mt-3"
          style={{
            transition: 'all 0.5s',
            transitionDelay: '0.7s',
            opacity: phase === 'display' ? 1 : 0
          }}>
          <div className="d-flex gap-1">
            <span
              className="bg-white rounded-circle"
              style={{
                width: '0.5rem',
                height: '0.5rem',
                animation: 'bounce 0.6s infinite 0s'
              }}
            />
            <span
              className="bg-white rounded-circle"
              style={{
                width: '0.5rem',
                height: '0.5rem',
                animation: 'bounce 0.6s infinite 0.15s'
              }}
            />
            <span
              className="bg-white rounded-circle"
              style={{
                width: '0.5rem',
                height: '0.5rem',
                animation: 'bounce 0.6s infinite 0.3s'
              }}
            />
          </div>
          <span className="small">Preparing your workspace</span>
        </div>
      </div>

      {/* Custom keyframes */}
      <style>{`
        @keyframes flyPlane {
          0% { left: -10%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { left: 110%; opacity: 0; }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-1rem); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.1; }
          50% { transform: scale(1.2); opacity: 0.2; }
        }
      `}</style>
    </div>,
    document.body
  );
}

