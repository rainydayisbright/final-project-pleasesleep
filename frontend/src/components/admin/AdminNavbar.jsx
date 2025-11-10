const AdminNavbar = () => (
  <nav className="flex justify-between items-center bg-blue-950 px-6 py-4 border-b border-cyan-500/30">
    <h1 className="text-xl font-bold text-cyan-400">Admin Panel</h1>
    <div className="space-x-4">
      <button className="text-cyan-400 hover:text-white">Dashboard</button>
      <button className="text-cyan-400 hover:text-white">Users</button>
      <button className="text-cyan-400 hover:text-white">Settings</button>
    </div>
  </nav>
);

export default AdminNavbar;
