export function Background3DScene() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Soft Ambient Gradient Wash */}
      <div className="absolute -top-32 right-[-10%] h-[460px] w-[460px] rounded-full bg-indigo-400/10 blur-3xl dark:bg-indigo-600/12" />
      <div className="absolute bottom-[-12%] left-[-8%] h-[440px] w-[440px] rounded-full bg-cyan-400/10 blur-3xl dark:bg-cyan-500/10" />

      {/* 1. Top-Right 3D Rotating Time-Credit Cube */}
      <div className="perspective-1000 absolute top-28 right-8 hidden opacity-35 sm:block lg:right-16 dark:opacity-25">
        <div className="animate-prism-3d relative h-24 w-24">
          {/* Front */}
          <div
            className="absolute inset-0 flex items-center justify-center rounded-2xl border border-indigo-400/50 bg-indigo-500/10 text-xs font-bold text-indigo-700 backdrop-blur-xs dark:border-indigo-400/35 dark:text-indigo-200"
            style={{ transform: 'translateZ(48px)' }}
          >
            1 Hr = 1 Cr
          </div>
          {/* Back */}
          <div
            className="absolute inset-0 flex items-center justify-center rounded-2xl border border-cyan-400/50 bg-cyan-500/10 text-xs font-bold text-cyan-700 backdrop-blur-xs dark:border-cyan-400/35 dark:text-cyan-200"
            style={{ transform: 'rotateY(180deg) translateZ(48px)' }}
          >
            Peer Swap
          </div>
          {/* Right */}
          <div
            className="absolute inset-0 flex items-center justify-center rounded-2xl border border-indigo-400/40 bg-indigo-500/10 text-sm font-bold text-indigo-700 dark:text-indigo-200"
            style={{ transform: 'rotateY(90deg) translateZ(48px)' }}
          >
            ⇄
          </div>
          {/* Left */}
          <div
            className="absolute inset-0 flex items-center justify-center rounded-2xl border border-cyan-400/40 bg-cyan-500/10 text-xs font-bold text-cyan-700 dark:text-cyan-200"
            style={{ transform: 'rotateY(-90deg) translateZ(48px)' }}
          >
            10 Cr
          </div>
          {/* Top */}
          <div
            className="absolute inset-0 rounded-2xl border border-indigo-300/40 bg-indigo-400/10"
            style={{ transform: 'rotateX(90deg) translateZ(48px)' }}
          />
          {/* Bottom */}
          <div
            className="absolute inset-0 rounded-2xl border border-cyan-300/40 bg-cyan-400/10"
            style={{ transform: 'rotateX(-90deg) translateZ(48px)' }}
          />
        </div>
      </div>

      {/* 2. Mid-Left 3D Orbital Exchange Rings */}
      <div className="perspective-1000 absolute top-1/2 -left-12 hidden -translate-y-1/2 opacity-40 md:block dark:opacity-30">
        <div className="preserve-3d relative flex h-56 w-56 items-center justify-center">
          <div className="animate-gyro-a absolute h-44 w-44 rounded-full border-2 border-dashed border-indigo-400/60 dark:border-indigo-400/40" />
          <div className="animate-gyro-b absolute h-36 w-36 rounded-full border-2 border-cyan-400/55 dark:border-cyan-400/40" />
          <div className="animate-float-3d-slow flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-300/60 bg-white/50 text-xs font-bold text-indigo-700 shadow-sm backdrop-blur-xs dark:border-indigo-700/60 dark:bg-slate-900/50 dark:text-indigo-200">
            ⇄
          </div>
        </div>
      </div>

      {/* 3. Bottom-Right Floating 3D Knowledge & Time Tokens */}
      <div className="perspective-1000 absolute right-10 bottom-14 hidden opacity-40 lg:block dark:opacity-30">
        <div className="animate-float-3d-alt flex items-center gap-3">
          <div className="rounded-2xl border border-cyan-300/60 bg-white/60 px-4 py-2.5 text-xs font-bold text-cyan-800 shadow-sm backdrop-blur-xs dark:border-cyan-800/60 dark:bg-slate-900/60 dark:text-cyan-200">
            30m / 60m Sessions
          </div>
          <div className="rounded-2xl border border-indigo-300/60 bg-white/60 px-3.5 py-2.5 text-xs font-bold text-indigo-800 shadow-sm backdrop-blur-xs dark:border-indigo-800/60 dark:bg-slate-900/60 dark:text-indigo-200">
            2h Fair Refund
          </div>
        </div>
      </div>
    </div>
  );
}
