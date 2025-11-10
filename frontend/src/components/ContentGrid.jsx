const ContentGrid = ({ 
  contents, 
  loading, 
  error, 
  currentCategory,
  onSelectContent, 
  onOpenChat 
}) => {
  const categories = [
    { id: 'all', name: 'ทั้งหมด', icon: Moon },
    { id: 'fairy_tales', name: 'นิทาน', icon: Book },
    { id: 'articles', name: 'บทความ', icon: FileText },
  ];

  const filteredContents = currentCategory === 'all' 
    ? contents 
    : contents.filter(item => item.type === currentCategory);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-blue-200">กำลังโหลดเนื้อหา...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-400 text-lg">{error}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-24">
      {filteredContents.map((content) => (
        <div
          key={content._id}
          className="group bg-blue-900/30 backdrop-blur-lg rounded-2xl overflow-hidden border border-cyan-500/20 hover:border-cyan-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/30 cursor-pointer"
        >
          <div
            className="relative h-48 sm:h-56 overflow-hidden"
            onClick={() => onSelectContent(content)}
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
                onClick={() => onSelectContent(content)}
                className="flex-1 flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/30 text-sm sm:text-base"
              >
                <Volume2 className="w-4 h-4" />
                <span>เล่น</span>
              </button>

              <button
                onClick={() => onOpenChat(content)}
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
  );
};