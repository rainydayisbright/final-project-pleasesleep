import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="flex justify-between items-center bg-blue-950 px-6 py-4 border-b border-cyan-500/30">
      <Link to="/" className="text-xl font-bold text-cyan-400">
        MyApp
      </Link>
      <div className="space-x-4">
        {!user ? (
          <>
            <Link to="/login" className="text-cyan-300 hover:text-white">เข้าสู่ระบบ</Link>
            <Link to="/register" className="text-cyan-300 hover:text-white">สมัครสมาชิก</Link>
          </>
        ) : (
          <>
            {user.role === "admin" && (
              <Link to="/admin" className="text-cyan-300 hover:text-white">แดชบอร์ด</Link>
            )}
            <button onClick={logout} className="text-cyan-300 hover:text-white">
              ออกจากระบบ
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
