// ============================================
// Main App Component
// ============================================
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

  const API_BASE = 'http://localhost:8000';

  const categories = [
    { id: 'all', name: 'ทั้งหมด', icon: Moon },
    { id: 'fairy_tales', name: 'นิทาน', icon: Book },
    { id: 'articles', name: 'บทความ', icon: FileText },
  ];

  // Check authentication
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

  // Fetch contents
  useEffect(() => {
    const controller = new AbortController();
    const fetchContents = async () => {
      try {
        setLoading(true);
        
        let url = `${API_BASE}/api/contents`;
        if (currentCategory !== 'all') {
          url += `?type=${currentCategory}`;
        }
        
        const response = await fetch(url, { signal: controller.signal });
        
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.status}`);
        }
        
        const data = await response.json();
        
        const contentsWithUrls = data.map(content => ({
          ...content,
          audio_url: convertGoogleDriveLink(content.audio_link, API_BASE),
          image_url: convertGoogleDriveImageLink(content.image_url) || "https://via.placeholder.com/400x300?text=PleaseSleep"
        }));

        setContents(contentsWithUrls);
        setError(contentsWithUrls.length === 0 ? 'ไม่พบเนื้อหา' : '');
      } catch (err) {
        if (err.name !== 'AbortError') {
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

  // Audio handlers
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

  const playNextContent = useCallback(() => {
    if (!selectedContent || contents.length === 0) return;
    const currentIndex = contents.findIndex(c => c._id === selectedContent._id);
    const nextIndex = (currentIndex + 1) % contents.length;
    if (contents[nextIndex]) selectContentAndPlay(contents[nextIndex]);
  }, [selectedContent, contents, selectContentAndPlay]);

  const playPreviousContent = useCallback(() => {
    if (!selectedContent || contents.length === 0) return;
    const currentIndex = contents.findIndex(c => c._id === selectedContent._id);
    const prevIndex = currentIndex - 1 < 0 ? contents.length - 1 : currentIndex - 1;
    if (contents[prevIndex]) selectContentAndPlay(contents[prevIndex]);
  }, [selectedContent, contents, selectContentAndPlay]);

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

  // Auth handlers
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
      if (!response.ok) throw new Error(data.detail || 'Registration failed');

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
      if (!response.ok) throw new Error(data.detail || 'Login failed');

      if (data.user.role === 'admin') {
        window.location.href = '/AdminDashboard';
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

  // Player controls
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

  const toggleMute = () => setIsMuted(!isMuted);

  // Chat handlers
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
      <AnimatedBackground />

      {selectedContent && selectedContent.audio_url && (
        <audio ref={audioRef} src={selectedContent.audio_url} />
      )}

      <Navigation 
        isLoggedIn={isLoggedIn}
        currentUser={currentUser}
        onLogin={() => setShowLogin(true)}
        onLogout={handleLogout}
      />

      <AuthModals
        showLogin={showLogin}
        showRegister={showRegister}
        error={error}
        loginForm={loginForm}
        registerForm={registerForm}
        onLoginSubmit={handleLogin}
        onRegisterSubmit={handleRegister}
        onLoginChange={setLoginForm}
        onRegisterChange={setRegisterForm}
        onCloseLogin={() => { setShowLogin(false); setError(''); }}
        onCloseRegister={() => { setShowRegister(false); setError(''); }}
        onSwitchToRegister={() => { setShowLogin(false); setShowRegister(true); setError(''); }}
        onSwitchToLogin={() => { setShowRegister(false); setShowLogin(true); setError(''); }}
      />

      <Chatbot
        show={showChatbot}
        content={selectedContent}
        messages={chatMessages}
        input={chatInput}
        onClose={() => { setShowChatbot(false); setChatMessages([]); }}
        onInputChange={setChatInput}
        onSend={handleSendMessage}
      />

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

        <div className="flex justify-center gap-2 sm:gap-4 mb-8 sm:mb-12 flex-wrap px-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setCurrentCategory(cat.id)}
                className={`flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 rounded-full transition-all duration-300 text-sm sm:text-base ${
                  currentCategory === cat.id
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

        <ContentGrid
          contents={contents}
          loading={loading}
          error={error}
          currentCategory={currentCategory}
          onSelectContent={selectContent}
          onOpenChat={openChatbot}
        />
      </div>

      <AudioPlayer
        content={selectedContent}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        isMuted={isMuted}
        onPlayPause={togglePlayPause}
        onSkipForward={handleSkipForward}
        onSkipBack={handleSkipBack}
        onSeek={(e) => {
          const time = parseFloat(e.target.value);
          setCurrentTime(time);
          if (audioRef.current) audioRef.current.currentTime = time;
        }}
        onVolumeChange={(e) => {
          const newVolume = parseFloat(e.target.value);
          setVolume(newVolume);
          if (newVolume > 0) setIsMuted(false);
        }}
        onToggleMute={toggleMute}
      />
    </div>
  );
};

export default PleaseSleepWebsite;