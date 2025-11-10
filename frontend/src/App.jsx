import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, Moon, Book, FileText, Volume2, SkipForward, SkipBack, Send, X, MessageCircle, LogOut, User, VolumeX } from 'lucide-react';

const convertGoogleDriveLink = (link, apiBase) => {
  if (!link) return '';
  const fileId = link.match(/(?:id=|\/d\/)([a-zA-Z0-9_-]+)/)?.[1];
  return fileId ? `${apiBase}/api/audio/stream?file_id=${fileId}` : link;
};

const convertGoogleDriveImageLink = (link) => {
  if (!link) {
    console.warn('⚠️ No image URL provided, using fallback');
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="400" height="300" fill="%23334155"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="24" fill="%2394a3b8"%3EPleaseSleep%3C/text%3E%3C/svg%3E';
  }
  
  let fileId = null;
  
  // Pattern 1: /d/FILE_ID
  let match = link.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match) {
    fileId = match[1];
  }
  
  // Pattern 2: id=FILE_ID
  if (!fileId) {
    match = link.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (match) {
      fileId = match[1];
    }
  }
  
  if (!fileId) {
    console.warn('Cannot extract file ID from:', link);
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="400" height="300" fill="%23334155"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="24" fill="%2394a3b8"%3EPleaseSleep%3C/text%3E%3C/svg%3E';
  }
  
  // ใช้ proxy ผ่าน backend
  const imageUrl = `http://localhost:8000/api/image/proxy?file_id=${fileId}`;
  console.log('✅ Converted image URL:', imageUrl);
  return imageUrl;
};

const PleaseSleepWebsite = () => {
  const [selectedContent, setSelectedContent] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentCategory, setCurrentCategory] = useState('all');
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ email: '', password: '', name: '' });
  const [currentUser, setCurrentUser] = useState(null);
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState('');
  const audioRef = useRef(null);
  const chatEndRef = useRef(null);

  const API_BASE = 'http://localhost:8000';

  const filteredContents = currentCategory === 'all' 
    ? contents 
    : contents.filter(item => item.type === currentCategory);

  const categories = [
    { id: 'all', name: 'ทั้งหมด', icon: Moon },
    { id: 'fairy_tales', name: 'นิทาน', icon: Book },
    { id: 'articles', name: 'บทความ', icon: FileText },
  ];

  // Check if user is already logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/auth/me`, {
          credentials: 'include'
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data && data.user) {
            setCurrentUser(data.user);
            setIsLoggedIn(true);
          }
        }
      } catch (err) {
        console.error('Auth check failed:', err.message);
      }
    };
    checkAuth();
  }, [API_BASE]);

  // Fetch contents based on current category
  useEffect(() => {
    const controller = new AbortController();
    const fetchContents = async () => {
      try {
        setLoading(true);
        
        let url = `${API_BASE}/api/contents`;
        if (currentCategory !== 'all') {
          url += `?type=${currentCategory}`;
        }
        
        console.log(`📡 Fetching from: ${url}`);
        
        const response = await fetch(url, { 
          signal: controller.signal 
        });
        
        console.log(`✅ Response status: ${response.status}`);
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to fetch: ${response.status} - ${errorText}`);
        }
        
        const data = await response.json();
        console.log('📦 Fetched data:', data);
        
        const contentsWithUrls = data.map(content => ({
          ...content,
          audio_url: convertGoogleDriveLink(content.audio_link, API_BASE),
          image_url: convertGoogleDriveImageLink(content.image_url) || "https://via.placeholder.com/400x300?text=PleaseSleep"
        }));

        console.log('🎨 Contents with URLs:', contentsWithUrls);
        setContents(contentsWithUrls);
        
        if (contentsWithUrls.length === 0) {
          setError('ไม่พบเนื้อหา กรุณาเพิ่มข้อมูลในฐานข้อมูล');
        } else {
          setError('');
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('❌ Fetch error:', err);
          setError("ไม่สามารถโหลดเนื้อหาได้: " + err.message);
          setContents([]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchContents();
    return () => controller.abort();
  }, [currentCategory, API_BASE]);

  const selectContentAndPlay = useCallback(async (content) => {
    setSelectedContent(content);
    setCurrentTime(0);
    
    if (audioRef.current) {
      audioRef.current.load();
      
      try {
        await audioRef.current.play();
        setIsPlaying(true);
      } catch (error) {
        console.error('Play error:', error);
        setIsPlaying(false);
      }
    }
  }, []);

  // ฟังก์ชันเล่นเรื่องถัดไป
  const playNextContent = useCallback(() => {
    if (!selectedContent || contents.length === 0) return;
    
    const currentIndex = contents.findIndex(c => c._id === selectedContent._id);
    const nextIndex = (currentIndex + 1) % contents.length;
    
    if (contents[nextIndex]) {
      selectContentAndPlay(contents[nextIndex]);
    }
  }, [selectedContent, contents, selectContentAndPlay]);

  // ฟังก์ชันเล่นเรื่องก่อนหน้า
  const playPreviousContent = useCallback(() => {
    if (!selectedContent || contents.length === 0) return;
    
    const currentIndex = contents.findIndex(c => c._id === selectedContent._id);
    const prevIndex = currentIndex - 1 < 0 ? contents.length - 1 : currentIndex - 1;
    
    if (contents[prevIndex]) {
      selectContentAndPlay(contents[prevIndex]);
    }
  }, [selectedContent, contents, selectContentAndPlay]);

  // Audio player handlers
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      if(contents.length > 0) playNextContent();
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [playNextContent, contents.length]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  // Log selected content image URL for debugging
  useEffect(() => {
    if (selectedContent) {
      console.log('🖼️ Selected Content Image URL:', selectedContent.image_url);
    }
  }, [selectedContent]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(registerForm)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Registration failed');
      }

      setCurrentUser(data.user);
      setIsLoggedIn(true);
      setShowRegister(false);
      setRegisterForm({ email: '', password: '', name: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const formData = new FormData();
      formData.append('username', loginForm.email);
      formData.append('password', loginForm.password);

      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Login failed');
      }

      // ✨ เพิ่มตรงนี้ - เช็ค role
      if (data.user.role === 'admin') {
        // ถ้าเป็น admin ให้เปิด Admin Dashboard แทน
        window.location.href = '/AdminDashboard'; // หรือ path ที่คุณใช้
        return;
      }

      setCurrentUser(data.user);
      setIsLoggedIn(true);
      setShowLogin(false);
      setLoginForm({ email: '', password: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
      setIsLoggedIn(false);
      setCurrentUser(null);
      setSelectedContent(null);
      setShowChatbot(false);
      setChatMessages([]);
      setIsPlaying(false);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSkipForward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.min(audioRef.current.currentTime + 10, duration);
    }
  };

  const handleSkipBack = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(audioRef.current.currentTime - 10, 0);
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendMessage = async () => {
    if (chatInput.trim() && selectedContent) {
      const newMessage = {
        id: Date.now(),
        text: chatInput,
        sender: 'user',
        timestamp: new Date()
      };

      setChatMessages([...chatMessages, newMessage]);
      const userInput = chatInput;
      setChatInput('');

      try {
        const response = await fetch(`${API_BASE}/api/chat/message`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            content_id: selectedContent._id,
            message: userInput
          })
        });

        const data = await response.json();

        const botResponse = {
          id: Date.now() + 1,
          text: data.response,
          sender: 'bot',
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, botResponse]);
      } catch (err) {
        console.error('Chat error:', err);
        const errorResponse = {
          id: Date.now() + 1,
          text: 'ขออภัยค่ะ เกิดข้อผิดพลาดในการตอบกลับ',
          sender: 'bot',
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, errorResponse]);
      }
    }
  };

  const openChatbot = (content) => {
    if (!isLoggedIn) {
      setShowLogin(true);
      return;
    }
    setSelectedContent(content);
    setShowChatbot(true);
    setChatMessages([{
      id: Date.now(),
      text: `สวัสดีค่ะคุณ ${currentUser?.name}! ยินดีต้อนรับสู่ "${content.title}"\n\nฉันพร้อมที่จะคุยเกี่ยวกับเรื่องนี้กับคุณแล้ว คุณอยากรู้อะไรเกี่ยวกับเรื่องนี้ไหมคะ? ลองถามได้เลยนะคะ`,
      sender: 'bot',
      timestamp: new Date()
    }]);
  };

  const selectContent = (content) => {
    setSelectedContent(content);
    setIsPlaying(false);
    setCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.load();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-950 text-white relative overflow-hidden">
      {/* Animated gradient orbs */}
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

      {/* Animated stars background */}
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
      {/* Shooting stars */}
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
          0% { 
            transform: translate(0, 0) rotate(25deg); 
            opacity: 0; 
          }
          10% { 
            opacity: 1; 
          }
          90% { 
            opacity: 1; 
          }
          100% { 
            transform: translate(calc(100vw + 200px), calc(60vh)) rotate(25deg); 
            opacity: 0; 
          }
        }
      `}</style>

      {selectedContent && selectedContent.audio_url && (
        <audio 
          ref={audioRef} 
          src={selectedContent.audio_url}
          onError={(e) => {
            console.error('Audio error:', e);
            console.error('Audio URL:', selectedContent.audio_url);
            console.error('Error details:', audioRef.current?.error);
          }}
          onLoadStart={() => console.log('Audio loading started')}
          onCanPlay={() => console.log('Audio can play')}
        />
      )}

      {/* Top Navigation Bar */}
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
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/20 hover:bg-red-500/30 transition-all text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">ออกจากระบบ</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLogin(true)}
                className="px-6 py-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/30"
              >
                เข้าสู่ระบบ
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-blue-900 to-indigo-900 rounded-2xl p-8 max-w-md w-full border border-cyan-500/30 shadow-2xl shadow-cyan-500/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-cyan-300">เข้าสู่ระบบ</h2>
              <button
                onClick={() => {
                  setShowLogin(false);
                  setError('');
                }}
                className="text-blue-300 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm text-blue-200 mb-2">อีเมล</label>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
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
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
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
                ยังไม่มีบัญชี? <span
                  className="text-cyan-400 cursor-pointer hover:underline"
                  onClick={() => {
                    setShowLogin(false);
                    setShowRegister(true);
                    setError('');
                  }}
                >
                  สมัครสมาชิก
                </span>
              </p>
            </form>
          </div>
        </div>
      )}

      {/* Register Modal */}
      {showRegister && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-blue-900 to-indigo-900 rounded-2xl p-8 max-w-md w-full border border-cyan-500/30 shadow-2xl shadow-cyan-500/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-cyan-300">สมัครสมาชิก</h2>
              <button
                onClick={() => {
                  setShowRegister(false);
                  setError('');
                }}
                className="text-blue-300 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm text-blue-200 mb-2">ชื่อ</label>
                <input
                  type="text"
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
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
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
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
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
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
                มีบัญชีอยู่แล้ว? <span
                  className="text-cyan-400 cursor-pointer hover:underline"
                  onClick={() => {
                    setShowRegister(false);
                    setShowLogin(true);
                    setError('');
                  }}
                >
                  เข้าสู่ระบบ
                </span>
              </p>
            </form>
          </div>
        </div>
      )}
      {/* Chatbot Modal */}
      {showChatbot && selectedContent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-blue-900 to-indigo-900 rounded-2xl w-full max-w-2xl h-[600px] border border-cyan-500/30 shadow-2xl shadow-cyan-500/20 flex flex-col">
            <div className="p-6 border-b border-cyan-500/20 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg overflow-hidden">
                  <img src={selectedContent.image_url} alt={selectedContent.title} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-cyan-300">{selectedContent.title}</h3>
                  <p className="text-sm text-blue-300">AI ผู้ช่วยเล่านิทาน</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowChatbot(false);
                  setChatMessages([]);
                }}
                className="text-blue-300 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-3 ${message.sender === 'user'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
                      : 'bg-blue-800/50 text-blue-100'
                      }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <div className="p-6 border-t border-cyan-500/20">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="พิมพ์ข้อความของคุณ..."
                  className="flex-1 px-4 py-3 rounded-lg bg-blue-800/50 border border-blue-700/50 focus:border-cyan-500 focus:outline-none text-white placeholder-blue-300"
                />
                <button
                  onClick={handleSendMessage}
                  className="px-6 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/50"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 max-w-7xl">
        <div className="text-center mb-8 sm:mb-12 lg:mb-16">
          <div className="flex items-center justify-center mb-4 sm:mb-6">
            <Moon className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 text-cyan-400 animate-pulse" />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-3 sm:mb-4 bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">
            PleaseSleep.
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-blue-200 max-w-2xl mx-auto px-4">
            พาคุณเข้าสู่โลกแห่งความฝันด้วยเสียงเล่านิทานและบทความผ่อนคลาย
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex justify-center gap-2 sm:gap-4 mb-8 sm:mb-12 flex-wrap px-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setCurrentCategory(cat.id)}
                className={`flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 rounded-full transition-all duration-300 text-sm sm:text-base ${currentCategory === cat.id
                  ? 'bg-cyan-500 shadow-lg shadow-cyan-500/50 scale-105'
                  : 'bg-blue-800/50 hover:bg-blue-700/50 backdrop-blur-sm'
                  }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Content Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-blue-200">กำลังโหลดเนื้อหา...</p>
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-400 text-lg">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-24">
            {filteredContents.map((content) => (
              <div
                key={content._id}
                className="group bg-blue-900/30 backdrop-blur-lg rounded-2xl overflow-hidden border border-cyan-500/20 hover:border-cyan-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/30 cursor-pointer"
              >
                <div
                  className="relative h-48 sm:h-56 overflow-hidden"
                  onClick={() => selectContent(content)}
                >
                  <img
                    src={content.image_url}
                    alt={content.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-blue-900 via-transparent to-transparent opacity-60"></div>
                </div>

                <div className="p-4 sm:p-6">
                  <h3 className="text-lg sm:text-xl font-bold mb-2 text-cyan-300 group-hover:text-cyan-200 transition-colors">
                    {content.title}
                  </h3>
                  <p className="text-sm text-blue-200 mb-4 line-clamp-2">
                    {content.description}
                  </p>

                  <div className="flex gap-2 sm:gap-3">
                    <button
                      onClick={() => selectContent(content)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/30 text-sm sm:text-base"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>เล่น</span>
                    </button>

                    <button
                      onClick={() => openChatbot(content)}
                      className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 transition-all border border-purple-500/30 text-sm sm:text-base"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span className="hidden sm:inline">แชท</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Audio Player */}
        {selectedContent && (
          <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-blue-900/95 to-indigo-900/95 backdrop-blur-xl border-t border-cyan-500/30 shadow-2xl z-40">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 max-w-7xl">
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
                  <img
                    src={selectedContent.image_url}
                    alt={selectedContent.title}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover shadow-lg"
                  />
                  <div className="flex-1 sm:flex-initial min-w-0">
                    <h4 className="font-semibold text-cyan-300 truncate text-sm sm:text-base">
                      {selectedContent.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-blue-300 truncate">
                      {selectedContent.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:gap-3 flex-1 w-full">
                  <div className="flex items-center justify-center gap-3 sm:gap-6">
                    <button
                      onClick={handleSkipBack}
                      className="p-2 rounded-full hover:bg-blue-800/50 transition-all"
                    >
                      <SkipBack className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>

                    <button
                      onClick={togglePlayPause}
                      className="p-3 sm:p-4 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/50"
                    >
                      {isPlaying ? (
                        <Pause className="w-6 h-6 sm:w-8 sm:h-8" />
                      ) : (
                        <Play className="w-6 h-6 sm:w-8 sm:h-8" />
                      )}
                    </button>

                    <button
                      onClick={handleSkipForward}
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
                      onChange={(e) => {
                        const time = parseFloat(e.target.value);
                        setCurrentTime(time);
                        if (audioRef.current) {
                          audioRef.current.currentTime = time;
                        }
                      }}
                      className="flex-1 h-1 sm:h-2 bg-blue-800/50 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 sm:[&::-webkit-slider-thumb]:w-4 sm:[&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-cyan-500/50"
                    />
                    <span className="text-xs sm:text-sm text-blue-300 min-w-[40px]">
                      {formatTime(duration)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                  <button
                    onClick={toggleMute}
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
                    onChange={(e) => {
                      const newVolume = parseFloat(e.target.value);
                      setVolume(newVolume);
                      if (newVolume > 0) setIsMuted(false);
                    }}
                    className="w-20 sm:w-24 h-1 sm:h-2 bg-blue-800/50 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 sm:[&::-webkit-slider-thumb]:w-4 sm:[&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PleaseSleepWebsite;