import { X } from "lucide-react";

const AuthModals = ({
  showLogin,
  showRegister,
  error,
  loginForm,
  registerForm,
  onLoginSubmit,
  onRegisterSubmit,
  onLoginChange,
  onRegisterChange,
  onCloseLogin,
  onCloseRegister,
  onSwitchToRegister,
  onSwitchToLogin
}) => (
  <>
    {/* Modal: Login */}
    {showLogin && (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-gradient-to-br from-blue-900 to-indigo-900 rounded-2xl p-8 max-w-md w-full border border-cyan-500/30 shadow-2xl shadow-cyan-500/20">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-cyan-300">เข้าสู่ระบบ</h2>
            <button onClick={onCloseLogin} className="text-blue-300 hover:text-white transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={onLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-blue-200 mb-2">อีเมล</label>
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) => onLoginChange({ ...loginForm, email: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-blue-700/50 focus:border-cyan-500 focus:outline-none text-white placeholder-blue-300"
                placeholder="your@email.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-blue-200 mb-2">รหัสผ่าน</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => onLoginChange({ ...loginForm, password: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-blue-700/50 focus:border-cyan-500 focus:outline-none text-white placeholder-blue-300"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/50 font-medium"
            >
              เข้าสู่ระบบ
            </button>

            <p className="text-center text-sm text-blue-300">
              ยังไม่มีบัญชี?{" "}
              <span className="text-cyan-400 cursor-pointer hover:underline" onClick={onSwitchToRegister}>
                สมัครสมาชิก
              </span>
            </p>
          </form>
        </div>
      </div>
    )}

    {/* Modal: Register */}
    {showRegister && (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-gradient-to-br from-blue-900 to-indigo-900 rounded-2xl p-8 max-w-md w-full border border-cyan-500/30 shadow-2xl shadow-cyan-500/20">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-cyan-300">สมัครสมาชิก</h2>
            <button onClick={onCloseRegister} className="text-blue-300 hover:text-white transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={onRegisterSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-blue-200 mb-2">ชื่อ</label>
              <input
                type="text"
                value={registerForm.name}
                onChange={(e) => onRegisterChange({ ...registerForm, name: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-blue-700/50 focus:border-cyan-500 focus:outline-none text-white placeholder-blue-300"
                placeholder="ชื่อของคุณ"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-blue-200 mb-2">อีเมล</label>
              <input
                type="email"
                value={registerForm.email}
                onChange={(e) => onRegisterChange({ ...registerForm, email: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-blue-700/50 focus:border-cyan-500 focus:outline-none text-white placeholder-blue-300"
                placeholder="your@email.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-blue-200 mb-2">รหัสผ่าน</label>
              <input
                type="password"
                value={registerForm.password}
                onChange={(e) => onRegisterChange({ ...registerForm, password: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-blue-800/50 border border-blue-700/50 focus:border-cyan-500 focus:outline-none text-white placeholder-blue-300"
                placeholder="••••••••"
                required
                minLength={6}
              />
              <p className="text-xs text-blue-300 mt-1">รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร</p>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/50 font-medium"
            >
              สมัครสมาชิก
            </button>

            <p className="text-center text-sm text-blue-300">
              มีบัญชีอยู่แล้ว?{" "}
              <span className="text-cyan-400 cursor-pointer hover:underline" onClick={onSwitchToLogin}>
                เข้าสู่ระบบ
              </span>
            </p>
          </form>
        </div>
      </div>
    )}
  </>
);

export default AuthModals;
