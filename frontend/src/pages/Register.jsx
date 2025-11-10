import { useState } from "react";

const Register = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Registered:", form);
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-blue-900/30 rounded-lg border border-blue-700/50 text-white">
      <h2 className="text-2xl font-bold mb-4 text-cyan-400">สมัครสมาชิก</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="ชื่อ"
          className="w-full p-3 rounded bg-blue-800/50 border border-blue-600 focus:border-cyan-400"
          required
        />
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="อีเมล"
          className="w-full p-3 rounded bg-blue-800/50 border border-blue-600 focus:border-cyan-400"
          required
        />
        <input
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          placeholder="รหัสผ่าน"
          className="w-full p-3 rounded bg-blue-800/50 border border-blue-600 focus:border-cyan-400"
          required
        />
        <button className="w-full py-2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg hover:from-cyan-400 hover:to-blue-400">
          สมัครสมาชิก
        </button>
      </form>
    </div>
  );
};

export default Register;
