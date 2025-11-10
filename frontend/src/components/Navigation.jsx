const Navigation = ({ isLoggedIn, currentUser, onLogin, onLogout }) => (
  <div className="relative z-50 bg-blue-900/30 backdrop-blur-lg border-b border-cyan-500/20">
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 max-w-7xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Moon className="w-8 h-8 text-cyan-400" />
          <span className="text-xl font-bold bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">
            PleaseSleep.
          </span>
        </div>

        {isLoggedIn ? (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <User className="w-5 h-5 text-cyan-400" />
              <span className="hidden sm:inline text-blue-200">{currentUser?.name}</span>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/20 hover:bg-red-500/30 transition-all text-sm"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">ออกจากระบบ</span>
            </button>
          </div>
        ) : (
          <button
            onClick={onLogin}
            className="px-6 py-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/30"
          >
            เข้าสู่ระบบ
          </button>
        )}
      </div>
    </div>
  </div>
);