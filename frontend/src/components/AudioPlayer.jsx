 const AudioPlayer = ({ 
  content, 
  isPlaying, 
  currentTime, 
  duration, 
  volume, 
  isMuted,
  onPlayPause, 
  onSkipForward, 
  onSkipBack, 
  onSeek, 
  onVolumeChange, 
  onToggleMute 
}) => {
  if (!content) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-blue-900/95 to-indigo-900/95 backdrop-blur-xl border-t border-cyan-500/30 shadow-2xl z-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 max-w-7xl">
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <img
              src={content.image_url}
              alt={content.title}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover shadow-lg"
            />
            <div className="flex-1 sm:flex-initial min-w-0">
              <h4 className="font-semibold text-cyan-300 truncate text-sm sm:text-base">
                {content.title}
              </h4>
              <p className="text-xs sm:text-sm text-blue-300 truncate">
                {content.description}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:gap-3 flex-1 w-full">
            <div className="flex items-center justify-center gap-3 sm:gap-6">
              <button
                onClick={onSkipBack}
                className="p-2 rounded-full hover:bg-blue-800/50 transition-all"
              >
                <SkipBack className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              <button
                onClick={onPlayPause}
                className="p-3 sm:p-4 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/50"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 sm:w-8 sm:h-8" />
                ) : (
                  <Play className="w-6 h-6 sm:w-8 sm:h-8" />
                )}
              </button>

              <button
                onClick={onSkipForward}
                className="p-2 rounded-full hover:bg-blue-800/50 transition-all"
              >
                <SkipForward className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>

            <div className="flex items-center gap-3 w-full">
              <span className="text-xs sm:text-sm text-blue-300 min-w-[40px] text-right">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={onSeek}
                className="flex-1 h-1 sm:h-2 bg-blue-800/50 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 sm:[&::-webkit-slider-thumb]:w-4 sm:[&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-cyan-500/50"
              />
              <span className="text-xs sm:text-sm text-blue-300 min-w-[40px]">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onToggleMute}
              className="p-2 rounded-full hover:bg-blue-800/50 transition-all"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={onVolumeChange}
              className="w-20 sm:w-24 h-1 sm:h-2 bg-blue-800/50 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 sm:[&::-webkit-slider-thumb]:w-4 sm:[&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};