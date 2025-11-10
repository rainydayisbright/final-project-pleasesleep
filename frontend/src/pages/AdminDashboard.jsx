import AdminNavbar from "../components/admin/AdminNavbar";

const AdminDashboard = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-950 to-blue-900 text-white">
      <AdminNavbar />
      <div className="p-8">
        <h1 className="text-3xl font-bold text-cyan-400 mb-6">Admin Dashboard</h1>
        <p className="text-blue-300">จัดการข้อมูลและผู้ใช้งานได้ที่นี่</p>
      </div>
    </div>
  );
};

export default AdminDashboard;
