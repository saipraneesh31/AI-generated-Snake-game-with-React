/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Trophy, Music, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Dummy AI-generated music links (Public sample files)
const TRACKS = [
  { id: 1, title: "Neon Cyber-Pulse", artist: "AI Core", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "Synthwave Dreams", artist: "Neural Beats", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "Binary Sunset", artist: "Deep Groove", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
];

const GRID_SIZE = 20;
const INITIAL_SNAKE = [[10, 10], [10, 11], [10, 12]];
const INITIAL_DIRECTION = [0, -1];
const TRAIL_MAX_SIZE = 4;

export default function App() {
  // --- Music Player State ---
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // --- Snake Game State ---
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [trail, setTrail] = useState<number[][]>([]);
  const [food, setFood] = useState([5, 5]);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [speed, setSpeed] = useState(100);
  const [hiScore, setHiScore] = useState(0);

  // Initialize Audio
  useEffect(() => {
    audioRef.current = new Audio(TRACKS[0].url);
    audioRef.current.loop = true;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // UseEffect for playing/pausing music
  useEffect(() => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.play().catch(e => console.log("Playback failed:", e));
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const skipTrack = (dir: number) => {
    let next = trackIndex + dir;
    if (next < 0) next = TRACKS.length - 1;
    if (next >= TRACKS.length) next = 0;
    
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = TRACKS[next].url;
      if (isPlaying) {
        audioRef.current.play().catch(e => console.log("Playback failed:", e));
      }
    }
    setTrackIndex(next);
  };

  // --- Snake Game Logic ---
  const moveSnake = useCallback(() => {
    if (gameOver) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = [head[0] + direction[0], head[1] + direction[1]];

      // Check Walls
      if (newHead[0] < 0 || newHead[0] >= GRID_SIZE || newHead[1] < 0 || newHead[1] >= GRID_SIZE) {
        setGameOver(true);
        return prevSnake;
      }

      // Check Self-collision
      if (prevSnake.some(segment => segment[0] === newHead[0] && segment[1] === newHead[1])) {
        setGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];
      const oldTail = prevSnake[prevSnake.length - 1];

      // Check Food
      if (newHead[0] === food[0] && newHead[1] === food[1]) {
        setScore(s => s + 10);
        // Better food generation (not on snake)
        let newFood;
        do {
          newFood = [Math.floor(Math.random() * GRID_SIZE), Math.floor(Math.random() * GRID_SIZE)];
        } while (newSnake.some(seg => seg[0] === newFood[0] && seg[1] === newFood[1]));
        
        setFood(newFood);
        setSpeed(s => Math.max(s - 5, 40)); // Increased speed ramp
      } else {
        newSnake.pop();
        // Only track trail when moving normally
        setTrail(prev => [oldTail, ...prev].slice(0, TRAIL_MAX_SIZE));
      }

      return newSnake;
    });
  }, [direction, food, gameOver]);

  useEffect(() => {
    const interval = setInterval(moveSnake, speed);
    return () => clearInterval(interval);
  }, [moveSnake, speed]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction[1] !== 1) setDirection([0, -1]); break;
        case 'ArrowDown': if (direction[1] !== -1) setDirection([0, 1]); break;
        case 'ArrowLeft': if (direction[0] !== 1) setDirection([-1, 0]); break;
        case 'ArrowRight': if (direction[0] !== -1) setDirection([1, 0]); break;
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction]);

  useEffect(() => {
    if (score > hiScore) {
      setHiScore(score);
    }
  }, [score, hiScore]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setTrail([]);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setSpeed(100);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col items-center justify-center p-4 font-mono overflow-hidden relative static-noise">
      {/* Dynamic Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-magenta-600/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-600/10 blur-[120px] rounded-full" />
      
      {/* Retro Grid Background */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(rgba(34, 211, 238, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(34, 211, 238, 0.2) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <motion.h1 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        data-text="NEON_ARCADE_v2.0"
        className="glitch screen-tear text-4xl md:text-6xl font-black mb-12 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-pink-500 drop-shadow-[0_0_20px_rgba(34,211,238,0.8)] tracking-tighter font-digital"
      >
        NEON_ARCADE_v2.0
      </motion.h1>

      <div className="flex flex-col lg:flex-row gap-8 items-start z-10 w-full max-w-6xl justify-center">
        
        {/* Game Window */}
        <div className="relative group w-full max-w-[420px] mx-auto lg:mx-0">
          <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
          <div className="relative bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-3 shadow-2xl overflow-hidden">
            
            {/* Grid Container */}
            <div 
              className="grid bg-[#020617] border border-slate-800 relative" 
              style={{ 
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, 
                aspectRatio: '1/1'
              }}
            >
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                const x = i % GRID_SIZE;
                const y = Math.floor(i / GRID_SIZE);
                const isSnake = snake.some(s => s[0] === x && s[1] === y);
                const isHead = snake[0][0] === x && snake[0][1] === y;
                const isFood = food[0] === x && food[1] === y;
                const trailIndex = trail.findIndex(t => t[0] === x && t[1] === y);
                const isTrail = trailIndex !== -1;
                
                return (
                  <div 
                    key={i} 
                    className={`
                      ${isSnake ? (isHead ? 'bg-cyan-200 neon-cyan scale-110 z-20' : 'bg-cyan-400 neon-cyan z-10 shadow-cyan-500/50') : ''}
                      ${!isSnake && isTrail ? 'bg-cyan-900/40 neon-trail z-0' : ''}
                      ${isFood ? 'bg-pink-500 neon-pink animate-pulse z-10 rounded-full' : ''}
                      border-[1px] border-slate-800/30
                    `}
                    style={{
                      opacity: !isSnake && isTrail ? (1 - trailIndex / TRAIL_MAX_SIZE) : 1
                    }}
                  />
                );
              })}

              {/* Game Over Overlay */}
              <AnimatePresence>
                {gameOver && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center z-30"
                  >
                    <motion.p 
                      animate={{ opacity: [1, 0.8, 1], x: [0, -2, 2, 0] }}
                      transition={{ duration: 0.1, repeat: Infinity }}
                      className="text-pink-500 text-3xl md:text-4xl font-black mb-2 drop-shadow-[0_0_15px_rgba(236,72,153,1)] font-digital screen-tear"
                    >
                      SIGNAL_LOSS
                    </motion.p>
                    <p className="text-slate-400 text-[10px] mb-6 font-digital tracking-widest uppercase">BYTES_COLLECTED: {score}</p>
                    <button 
                      onClick={resetGame}
                      className="group flex items-center gap-2 px-8 py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-none transition-all neon-glow-cyan hover:scale-105 active:scale-95 font-digital text-[10px] border-r-4 border-b-4 border-pink-500 shadow-[4px_4px_0px_#ec4899]"
                    >
                      <RotateCcw size={16} className="group-hover:rotate-180 transition-transform duration-500 neon-icon-cyan" />
                      REBOOT_KERNEL
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          
          <div className="mt-6 flex justify-between items-center px-4">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest mb-1 font-digital">SCORE</span>
              <div className="flex items-center gap-2 text-cyan-400">
                <Trophy size={14} className="neon-icon-cyan" />
                <span className="text-xl font-black leading-none font-digital">{score}</span>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest mb-1 font-digital">HIGH_SCORE</span>
              <span className="text-lg font-bold text-pink-500/80 leading-none font-digital">{hiScore}</span>
            </div>
          </div>
        </div>

        {/* Music Player Panel */}
        <div className="w-full lg:w-80 flex flex-col gap-4">
          <div className="bg-slate-900/60 backdrop-blur-2xl border border-slate-700/50 p-6 rounded-3xl shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/10 blur-[40px] rounded-full -mr-12 -mt-12 transition-all group-hover:bg-pink-500/20" />
            
            <div className="flex items-center gap-4 mb-8">
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white shadow-lg ${isPlaying ? 'animate-pulse' : ''}`}>
                <Music size={24} className="neon-icon-pink" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-bold mb-1 font-digital">SYS_STREAM</h2>
                <p className="text-cyan-400 font-black truncate text-[10px] tracking-tight font-digital">CURR_PKT: {TRACKS[trackIndex].title}</p>
              </div>
            </div>

            {/* Visualizer Mock */}
            <div className="flex items-end justify-center gap-1.5 h-16 mb-8 group-hover:gap-2 transition-all">
              {[...Array(12)].map((_, i) => (
                <motion.div 
                  key={i} 
                  animate={isPlaying ? {
                    height: [
                      `${20 + Math.random() * 80}%`,
                      `${20 + Math.random() * 80}%`,
                      `${20 + Math.random() * 80}%`
                    ]
                  } : { height: '8px' }}
                  transition={{ 
                    duration: 0.5 + Math.random() * 0.5, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="w-1.5 bg-gradient-to-t from-cyan-600 to-cyan-300 rounded-full"
                />
              ))}
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-8 mb-4">
              <button 
                onClick={() => skipTrack(-1)} 
                className="text-slate-500 hover:text-cyan-400 transition-all hover:scale-110 active:scale-90 group/btn"
              >
                <SkipBack size={32} fill="currentColor" className="group-hover/btn:neon-icon-cyan transition-all" />
              </button>
              <button 
                onClick={togglePlay}
                className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full flex items-center justify-center text-slate-950 shadow-[0_0_30px_rgba(6,182,212,0.4)] hover:neon-glow-cyan hover:scale-105 active:scale-95 transition-all group/play"
              >
                {isPlaying ? (
                  <Pause size={32} fill="black" className="group-hover/play:neon-icon-cyan transition-all" />
                ) : (
                  <Play size={32} fill="black" className="ml-1 group-hover/play:neon-icon-cyan transition-all" />
                )}
              </button>
              <button 
                onClick={() => skipTrack(1)} 
                className="text-slate-500 hover:text-cyan-400 transition-all hover:scale-110 active:scale-90 group/btn"
              >
                <SkipForward size={32} fill="currentColor" className="group-hover/btn:neon-icon-cyan transition-all" />
              </button>
            </div>
          </div>

          {/* Track List */}
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-700/30 rounded-2xl overflow-hidden divide-y divide-slate-800/50">
            {TRACKS.map((t, i) => (
              <button 
                key={t.id}
                className={`w-full p-4 text-[10px] font-bold cursor-pointer flex justify-between items-center transition-all group font-digital ${trackIndex === i ? 'bg-cyan-500/10 text-cyan-400' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}
                onClick={() => {
                  if (trackIndex === i) {
                    togglePlay();
                  } else {
                    setTrackIndex(i);
                    setIsPlaying(true);
                    if (audioRef.current) {
                      audioRef.current.pause();
                      audioRef.current.src = t.url;
                      audioRef.current.play().catch(e => console.log("Playback failed:", e));
                    }
                  }
                }}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-1 h-1 rounded-full ${trackIndex === i ? 'bg-cyan-400 shadow-[0_0_5px_#22d3ee]' : 'bg-slate-700 group-hover:bg-slate-400'}`} />
                  <span className="truncate max-w-[140px] tracking-wide">{t.title}</span>
                </div>
                {trackIndex === i && isPlaying && (
                  <div className="flex gap-0.5">
                    <div className="w-0.5 h-3 bg-cyan-400 animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-0.5 h-3 bg-cyan-400 animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <div className="w-0.5 h-3 bg-cyan-400 animate-bounce" style={{ animationDelay: '0.3s' }} />
                  </div>
                )}
              </button>
            ))}
          </div>
          
          <div className="bg-pink-500/5 border border-pink-500/20 p-4 rounded-2xl">
            <p className="text-[7px] text-pink-500/60 uppercase tracking-widest text-center leading-relaxed font-digital">
              ERR_LOG: HIGH_DB_VALS_DETECTED // TEMPORAL_STABILITY_UNCHECKED
            </p>
          </div>
        </div>

      </div>
      
      {/* Footer Instructions */}
      <footer className="mt-12 flex flex-col items-center gap-4 opacity-40 hover:opacity-100 transition-opacity font-digital">
        <p className="text-slate-500 text-[8px] uppercase tracking-[0.4em]">
          TERMINAL_LINK // STABLE_CONNECTION
        </p>
        <div className="flex gap-6 text-[7px] text-slate-500 uppercase tracking-widest">
          <span>DIR_VECTORS: UP/DN/LT/RT</span>
          <span>•</span>
          <span>INIT_SYS: SPACE</span>
        </div>
      </footer>
    </div>
  );
}
