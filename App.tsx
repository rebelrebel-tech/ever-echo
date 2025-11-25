import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import EchoParticles from './components/EchoParticles';

// --- Components ---

const Navbar: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);

  return (
    <nav className="fixed top-0 left-0 w-full h-20 z-50 flex items-center justify-between px-8 backdrop-blur-xl bg-white/40 border-b border-white/40 shadow-sm transition-all duration-300">
      
      {/* Left: Logo */}
      <div className="flex items-center gap-3 group cursor-pointer">
        <div className="relative flex items-center justify-center w-8 h-8">
           <div className="absolute w-2 h-2 bg-[#FFD166] rounded-full animate-pulse shadow-[0_0_10px_#FFD166]" />
           <div className="absolute w-full h-full border border-white/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 scale-110" />
        </div>
        <span className="text-2xl font-serif font-bold text-[#2E294E] tracking-wide">EverEcho</span>
      </div>

      {/* Center: Links - Absolutely centered */}
      <div className="hidden md:flex items-center gap-10 absolute left-1/2 transform -translate-x-1/2">
        {['Market', 'My Profile'].map((item) => (
          <a 
            key={item} 
            href="#" 
            className="text-[#2E294E] font-sans font-semibold text-lg hover:text-[#FF99C8] transition-colors duration-300 hover:-translate-y-0.5 transform"
          >
            {item}
          </a>
        ))}
      </div>

      {/* Right: Connect Wallet */}
      <button 
        onClick={() => setIsConnected(!isConnected)}
        className={`
          relative px-6 py-2.5 rounded-full font-sans font-bold text-sm tracking-wide transition-all duration-500 hover:scale-105 active:scale-95
          ${isConnected 
            ? 'bg-white/20 border border-[#9D4EDD]/30 text-[#2E294E] backdrop-blur-md' 
            : 'bg-gradient-to-r from-[#9D4EDD] to-[#FF99C8] text-white shadow-lg shadow-[#9D4EDD]/20'
          }
        `}
      >
        {isConnected ? (
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400"></span>
            0x12...34
          </span>
        ) : (
          "Connect Wallet"
        )}
      </button>
    </nav>
  );
};

const Hero: React.FC = () => {
  return (
    <div className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center pointer-events-none z-30 pt-16">
      {/* Container for content - enable pointer events here */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-5xl px-6 pointer-events-auto">

        {/* Rotating Halo Background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-r from-[#FF99C8]/20 via-[#FFD166]/15 to-[#9D4EDD]/20 blur-3xl rounded-full animate-[spin_20s_linear_infinite] opacity-60 -z-10" />

        {/* Headline */}
        <h1 className="font-serif text-7xl md:text-8xl font-bold text-[#2E294E] leading-tight mb-8 drop-shadow-sm">
          Where Good Deeds <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#9D4EDD] to-[#FF99C8] italic pr-2">
            Echo Forever.
          </span>
        </h1>

        {/* Subheadline */}
        <p className="font-sans text-xl md:text-2xl text-[#2E294E]/80 max-w-4xl mb-12 leading-relaxed tracking-widest">
          Every act of kindness is recorded, amplified, and preserved—creating an eternal echo across the community.
        </p>

        {/* CTA Button */}
        <button
          onClick={() => console.log("Start Exploring")}
          className="
            group relative px-12 py-5 rounded-full
            bg-[#9D4EDD] text-white font-sans font-bold text-xl tracking-wide
            shadow-[0_10px_40px_-10px_rgba(157,78,221,0.6),inset_0_0_20px_rgba(255,255,255,0.3)]
            transition-all duration-300 ease-out
            hover:scale-105 hover:-translate-y-1 hover:shadow-[0_20px_50px_-10px_rgba(157,78,221,0.8),inset_0_0_30px_rgba(255,255,255,0.5)]
          "
        >
          Start Exploring
          {/* Sparkle/Glow overlay on hover */}
          <div className="absolute inset-0 rounded-full bg-white/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </button>
      </div>

      {/* Creators Footer */}
      <div className="absolute bottom-8 w-full flex justify-center items-center gap-6 pointer-events-auto z-20 opacity-80 hover:opacity-100 transition-opacity duration-300">
        <span className="text-[#2E294E]/50 font-serif italic text-sm">Design by</span>
        <a 
          href="https://twitter.com/369Serena" 
          target="_blank" 
          rel="noreferrer" 
          className="text-[#2E294E]/70 hover:text-[#9D4EDD] font-sans font-bold text-sm tracking-wide transition-colors duration-300"
        >
          @369Serena
        </a>
        <span className="text-[#2E294E]/20">|</span>
        <a 
          href="https://twitter.com/C87938xiaochong" 
          target="_blank" 
          rel="noreferrer" 
          className="text-[#2E294E]/70 hover:text-[#9D4EDD] font-sans font-bold text-sm tracking-wide transition-colors duration-300"
        >
          @C87938xiaochong
        </a>
      </div>
    </div>
  );
};

// Loading Component
const Loader: React.FC = () => (
  <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center bg-[#FFF9F2] z-40">
     <div className="w-8 h-8 border-2 border-stone-300 border-t-[#9D4EDD] rounded-full animate-spin"></div>
  </div>
);

const App: React.FC = () => {
  return (
    <div className="relative w-full h-screen bg-[#FFF9F2] overflow-hidden selection:bg-purple-200 font-sans">
      {/* UI Overlay */}
      <Navbar />
      <Hero />

      <Suspense fallback={<Loader />}>
        {/* The 3D Canvas */}
        <Canvas
          camera={{ position: [0, 0, 40], fov: 45, near: 0.1, far: 1000 }}
          dpr={[1, 2]} // Support high DPI screens
          gl={{ antialias: true, alpha: false }} // Antialias true for crisp circles
        >
          <color attach="background" args={['#FFF9F2']} />
          <fog attach="fog" args={['#FFF9F2', 30, 90]} />
          
          <EchoParticles />
          
          <OrbitControls 
            enableZoom={false} 
            enablePan={false} 
            enableRotate={true}
            rotateSpeed={0.2}
            minPolarAngle={Math.PI / 2 - 0.2}
            maxPolarAngle={Math.PI / 2 + 0.2}
            minAzimuthAngle={-0.2}
            maxAzimuthAngle={0.2}
          />
        </Canvas>
      </Suspense>
    </div>
  );
};

export default App;