const AnimatedBackground = () => (
  <>
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"
        style={{ animationDuration: '8s' }} />
      <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-cyan-500/15 rounded-full blur-3xl animate-pulse"
        style={{ animationDuration: '10s', animationDelay: '2s' }} />
      <div className="absolute bottom-1/4 left-1/3 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-3xl animate-pulse"
        style={{ animationDuration: '12s', animationDelay: '4s' }} />
      <div className="absolute bottom-0 right-1/3 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl animate-pulse"
        style={{ animationDuration: '9s', animationDelay: '1s' }} />
    </div>

    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(100)].map((_, i) => (
        <div
          key={i}
          className="absolute bg-white rounded-full"
          style={{
            width: Math.random() * 2 + 0.5 + 'px',
            height: Math.random() * 2 + 0.5 + 'px',
            top: Math.random() * 100 + '%',
            left: Math.random() * 100 + '%',
            opacity: Math.random() * 0.7 + 0.3,
            animationName: 'twinkle',
            animationDuration: `${Math.random() * 3 + 2}s`,
            animationTimingFunction: 'ease-in-out',
            animationIterationCount: 'infinite',
            animationDelay: `${Math.random() * 3}s`,
          }}
        />
      ))}
    </div>

    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(5)].map((_, i) => {
        const duration = 6 + Math.random() * 3;
        const delay = i * 4;
        return (
          <div
            key={`shooting-${i}`}
            className="absolute"
            style={{
              top: `${10 + Math.random() * 40}%`,
              left: `-50vh`,
              animationName: 'shoot',
              animationDuration: `${duration}s`,
              animationTimingFunction: 'linear',
              animationIterationCount: 'infinite',
              animationDelay: `${delay}s`,
            }}
          >
            <div className="relative w-32 h-1">
              <div
                className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-cyan-200/20 to-white/40 rounded-full"
                style={{
                  boxShadow: '0 0 4px rgba(255, 255, 255, 0.2), 0 0 6px rgba(6, 182, 212, 0.15)',
                }}
              />
              <div
                className="absolute top-1/2 right-0 w-2 h-2 bg-white/60 rounded-full -translate-y-1/2"
                style={{
                  boxShadow: '0 0 6px rgba(255, 255, 255, 0.4), 0 0 10px rgba(6, 182, 212, 0.2)',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>

    <style>{`
      @keyframes twinkle {
        0%, 100% { opacity: 0.3; transform: scale(1); }
        50% { opacity: 1; transform: scale(1.2); }
      }
      @keyframes shoot {
        0% { transform: translate(0, 0) rotate(25deg); opacity: 0; }
        10% { opacity: 1; }
        90% { opacity: 1; }
        100% { transform: translate(calc(100vw + 200px), calc(60vh)) rotate(25deg); opacity: 0; }
      }
    `}</style>
  </>
);
