const Chatbot = ({ 
  show, 
  content, 
  messages, 
  input,
  onClose, 
  onInputChange, 
  onSend 
}) => {
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  if (!show || !content) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-blue-900 to-indigo-900 rounded-2xl w-full max-w-2xl h-[600px] border border-cyan-500/30 shadow-2xl shadow-cyan-500/20 flex flex-col">
        <div className="p-6 border-b border-cyan-500/20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg overflow-hidden">
              <img src={content.image_url} alt={content.title} className="w-full h-full object-cover" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-cyan-300">{content.title}</h3>
              <p className="text-sm text-blue-300">AI ผู้ช่วยเล่านิทาน</p>
            </div>
          </div>
          <button onClick={onClose} className="text-blue-300 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                  message.sender === 'user'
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
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && onSend()}
              placeholder="พิมพ์ข้อความของคุณ..."
              className="flex-1 px-4 py-3 rounded-lg bg-blue-800/50 border border-blue-700/50 focus:border-cyan-500 focus:outline-none text-white placeholder-blue-300"
            />
            <button
              onClick={onSend}
              className="px-6 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/50"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
