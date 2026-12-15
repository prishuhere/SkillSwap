import { MouseEvent, useState } from 'react';
import { ArrowLeftRight, GraduationCap, Hourglass, Sparkles } from 'lucide-react';

export function Hero3DShowcase() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 14, y: nx * 16 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-hidden="true"
      className="perspective-1000 relative mx-auto flex h-72 w-full max-w-md items-center justify-center select-none sm:h-80"
    >
      <div
        className="preserve-3d relative flex h-full w-full items-center justify-center transition-transform duration-200 ease-out"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        {/* Background 3D Gyroscope Rings */}
        <div className="animate-gyro-a absolute h-60 w-60 rounded-full border border-indigo-400/35 dark:border-indigo-400/25" />
        <div className="animate-gyro-b absolute h-48 w-48 rounded-full border border-dashed border-cyan-400/45 dark:border-cyan-400/30" />

        {/* Central 3D Time-Credit Prism Cube */}
        <div
          className="animate-prism-3d relative h-28 w-28"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-indigo-300/70 bg-gradient-to-br from-indigo-600/90 to-cyan-500/90 text-white shadow-lg backdrop-blur-md"
            style={{ transform: 'translateZ(56px)' }}
          >
            <Hourglass className="mb-1 h-7 w-7" />
            <span className="text-[11px] font-bold tracking-wider uppercase">Time Credit</span>
          </div>
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-cyan-300/70 bg-gradient-to-br from-cyan-600/90 to-indigo-600/90 text-white shadow-lg backdrop-blur-md"
            style={{ transform: 'rotateY(180deg) translateZ(56px)' }}
          >
            <GraduationCap className="mb-1 h-7 w-7" />
            <span className="text-[11px] font-bold tracking-wider uppercase">Peer Mentor</span>
          </div>
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-indigo-200/70 bg-indigo-500/80 text-white backdrop-blur-md"
            style={{ transform: 'rotateY(90deg) translateZ(56px)' }}
          >
            <ArrowLeftRight className="mb-1 h-6 w-6" />
            <span className="text-[11px] font-bold">1 Hr = 1 Cr</span>
          </div>
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-cyan-200/70 bg-cyan-500/80 text-white backdrop-blur-md"
            style={{ transform: 'rotateY(-90deg) translateZ(56px)' }}
          >
            <Sparkles className="mb-1 h-6 w-6" />
            <span className="text-[11px] font-bold">10 Starter</span>
          </div>
          <div
            className="absolute inset-0 rounded-2xl border border-indigo-200/60 bg-indigo-400/50"
            style={{ transform: 'rotateX(90deg) translateZ(56px)' }}
          />
          <div
            className="absolute inset-0 rounded-2xl border border-cyan-200/60 bg-cyan-400/50"
            style={{ transform: 'rotateX(-90deg) translateZ(56px)' }}
          />
        </div>

        {/* Floating 3D Skill Swap Cards in Foreground Depth */}
        <div
          className="animate-float-3d-slow absolute top-5 left-2 rounded-xl border border-slate-200/90 bg-white/90 px-3.5 py-2.5 shadow-md backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/90"
          style={{ transform: 'translateZ(75px)' }}
        >
          <p className="text-[10px] font-bold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
            Teach
          </p>
          <p className="text-xs font-bold text-slate-900 dark:text-white">
            React &amp; Algorithms
          </p>
        </div>

        <div
          className="animate-float-3d-alt absolute right-2 bottom-6 rounded-xl border border-slate-200/90 bg-white/90 px-3.5 py-2.5 shadow-md backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/90"
          style={{ transform: 'translateZ(85px)' }}
        >
          <p className="text-[10px] font-bold tracking-wider text-cyan-600 uppercase dark:text-cyan-400">
            Learn
          </p>
          <p className="text-xs font-bold text-slate-900 dark:text-white">
            Figma &amp; Guitar
          </p>
        </div>
      </div>
    </div>
  );
}
