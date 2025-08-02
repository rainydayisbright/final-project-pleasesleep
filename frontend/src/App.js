import React, { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [msg, setMsg] = useState('');

  useEffect(() => {
    axios
      .get(`${process.env.REACT_APP_API_URL}/hello`)
      .then((res) => {
        setMsg(res.data.message);
      })
      .catch((err) => {
        console.error('API error:', err);
      });
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold">ข้อความจาก Laravel API:</h1>
      <p className="mt-2">{msg}</p>
    </div>
  );
}

export default App;
