import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Settings, LogOut, Home, Archive, Zap, Clock, Network, Share2, Trash2, X, Send, Loader, MapPin, Eye } from 'lucide-react';

const SecondBrain = () => {
  const [currentPage, setCurrentPage] = useState('landing');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState('');
  const [memories, setMemories] = useState([
    {
      id: 1,
      title: 'Website Redesign Concept',
      content: 'Minimalist portfolio site with dark mode, smooth transitions, and dynamic gradient backgrounds. Focus on typography hierarchy.',
      type: 'text',
      tags: ['design', 'web', 'portfolio'],
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      relatedTo: [2, 5],
      summary: 'Portfolio redesign idea with dark aesthetic',
      source: 'voice memo'
    },
    {
      id: 2,
      title: 'Motion Design Reference - Apple Keynote',
      content: 'Watched the latest Apple event. The transition between product reveals uses a combination of scale + opacity easing. The timing is crucial - around 600ms for the reveal.',
      type: 'link',
      tags: ['motion', 'design', 'reference'],
      timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      relatedTo: [1, 6],
      summary: 'Apple motion design technique study',
      source: 'video note'
    },
    {
      id: 3,
      title: 'React Performance Optimization',
      content: 'Learned about React.memo and useCallback. Prevents unnecessary re-renders. Key insight: only memoize expensive components or those receiving frequently-changing props.',
      type: 'text',
      tags: ['coding', 'javascript', 'react'],
      timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      relatedTo: [4],
      summary: 'React performance with memo and callbacks',
      source: 'learning note'
    },
    {
      id: 4,
      title: 'Next.js Project Setup',
      content: 'Starting new project. Using Next.js 13+ with App Router, TypeScript, Tailwind. Environment setup: node_modules, .env.local for API keys, public folder for assets.',
      type: 'text',
      tags: ['coding', 'nextjs', 'setup'],
      timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      relatedTo: [3],
      summary: 'Next.js project initialization checklist',
      source: 'project note'
    },
    {
      id: 5,
      title: 'Color Psychology for UI Design',
      content: 'Deep blacks and dark grays reduce eye strain and feel premium. Soft whites (#f5f5f5 not #ffffff) are easier on the eyes. Accent colors should be used sparingly - 5% of interface max.',
      type: 'text',
      tags: ['design', 'color', 'psychology'],
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      relatedTo: [1, 2],
      summary: 'Premium color theory for interfaces',
      source: 'research note'
    },
    {
      id: 6,
      title: 'Micro-interactions Best Practices',
      content: 'Hover effects should be subtle. Use 200-400ms duration for most interactions. Avoid animation on every action - reserve it for meaningful moments. Loading states matter.',
      type: 'text',
      tags: ['design', 'ux', 'animation'],
      timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      relatedTo: [2],
      summary: 'Animation timing and micro-interaction guidelines',
      source: 'ux note'
    }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [captureMode, setCaptureMode] = useState(null);
  const [captureInput, setCaptureInput] = useState('');
  const [currentView, setCurrentView] = useState('search');
  const inputRef = useRef(null);

  // Semantic search using keyword and relationship matching
  const performSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    
    // Simulate API call with realistic delay
    setTimeout(() => {
      const queryLower = query.toLowerCase();
      const queryWords = queryLower.split(' ');

      // Score memories based on relevance
      const scoredResults = memories.map(memory => {
        let score = 0;
        const textToSearch = `${memory.title} ${memory.content} ${memory.tags.join(' ')}`.toLowerCase();

        // Exact phrase match gets highest score
        if (textToSearch.includes(query.toLowerCase())) score += 10;

        // Individual word matches
        queryWords.forEach(word => {
          if (word.length > 2) {
            const matches = (textToSearch.match(new RegExp(word, 'g')) || []).length;
            score += matches * 2;
          }
        });

        // Tag matches
        memory.tags.forEach(tag => {
          if (tag.includes(queryLower)) score += 3;
        });

        return { ...memory, relevanceScore: score };
      });

      const results = scoredResults
        .filter(m => m.relevanceScore > 0)
        .sort((a, b) => b.relevanceScore - a.relevanceScore)
        .slice(0, 8);

      setSearchResults(results);
      setIsSearching(false);
    }, 400);
  };

  const handleCapture = (content) => {
    const newMemory = {
      id: Math.max(...memories.map(m => m.id), 0) + 1,
      title: captureInput.substring(0, 50) || 'Untitled Memory',
      content: captureInput,
      type: captureMode,
      tags: extractTags(captureInput),
      timestamp: new Date(),
      relatedTo: findRelatedMemories(captureInput),
      summary: captureInput.substring(0, 60) + '...',
      source: `${captureMode} capture`
    };

    setMemories([newMemory, ...memories]);
    setCaptureInput('');
    setCaptureMode(null);
    setCurrentPage('home');
    setCurrentView('search');
  };

  const extractTags = (content) => {
    const commonTags = ['design', 'coding', 'motion', 'javascript', 'react', 'web', 'ux', 'api', 'portfolio', 'learning'];
    return commonTags.filter(tag => content.toLowerCase().includes(tag)).slice(0, 3);
  };

  const findRelatedMemories = (content) => {
    const tags = extractTags(content);
    return memories
      .filter(m => m.tags.some(t => tags.includes(t)))
      .map(m => m.id)
      .slice(0, 3);
  };

  const deleteMemory = (id) => {
    setMemories(memories.filter(m => m.id !== id));
    setSelectedMemory(null);
  };

  const navigateTo = (page) => {
    setCurrentPage(page);
    setSelectedMemory(null);
    setSearchResults([]);
  };

  // Landing Page
  if (currentPage === 'landing' && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white overflow-hidden">
        {/* Animated gradient background */}
        <div className="fixed inset-0 opacity-30">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 via-transparent to-cyan-500/20 blur-3xl animate-pulse"></div>
        </div>

        <div className="relative z-10">
          {/* Header */}
          <header className="border-b border-slate-800/50 backdrop-blur-xl bg-slate-900/20">
            <div className="max-w-6xl mx-auto px-6 py-6 flex justify-between items-center">
              <div className="text-2xl font-light tracking-tight">
                <span className="text-indigo-400">✦</span> Second Brain
              </div>
              <button
                onClick={() => setCurrentPage('login')}
                className="px-6 py-2 text-sm font-medium text-white border border-slate-700 rounded-full hover:bg-slate-800/50 transition-all"
              >
                Sign In
              </button>
            </div>
          </header>

          {/* Hero */}
          <main className="max-w-6xl mx-auto px-6 py-24">
            <div className="text-center mb-20">
              <h1 className="text-6xl md:text-7xl font-light mb-6 tracking-tight">
                Your mind,
                <br />
                <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                  remembered.
                </span>
              </h1>
              <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto leading-relaxed font-light">
                Capture anything. Forget nothing. Ask your Second Brain.
              </p>
              <button
                onClick={() => setCurrentPage('signup')}
                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-full font-medium transition-all shadow-lg shadow-indigo-500/20"
              >
                Get Started Free
              </button>
            </div>

            {/* Interactive Demo */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-12 backdrop-blur-xl">
              <div className="mb-6">
                <p className="text-sm text-slate-400 uppercase tracking-wide mb-4">Try it:</p>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Find the design idea I had last month..."
                    className="w-full px-6 py-4 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        performSearch(e.target.value);
                      }
                    }}
                  />
                  <Search className="absolute right-4 top-4 text-slate-500" size={20} />
                </div>
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-3 gap-8 mt-20">
              {[
                { icon: '🧠', title: 'Capture Everything', desc: 'Text, voice, images, links, files—everything feeds your Second Brain.' },
                { icon: '🔍', title: 'Find Anything', desc: 'Semantic search understands context. "That design idea from summer" just works.' },
                { icon: '🔗', title: 'See Connections', desc: 'Your brain automatically maps relationships between ideas you forgot were connected.' }
              ].map((feature, i) => (
                <div key={i} className="p-8 border border-slate-700/30 rounded-xl bg-slate-800/20 backdrop-blur-sm hover:bg-slate-800/40 transition-all">
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="text-lg font-medium mb-2">{feature.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>
    );
  }

  // Auth Pages
  if (currentPage === 'login' || currentPage === 'signup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black flex items-center justify-center text-white p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-12">
            <div className="text-3xl font-light tracking-tight mb-8">
              <span className="text-indigo-400">✦</span> Second Brain
            </div>
            <h2 className="text-2xl font-light mb-2">
              {currentPage === 'login' ? 'Welcome back' : 'Create your Second Brain'}
            </h2>
            <p className="text-slate-400">{currentPage === 'login' ? 'Sign in to your memories' : 'Your memories start here'}</p>
          </div>

          <div className="space-y-4 mb-8">
            <input
              type="email"
              placeholder="you@example.com"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            {currentPage === 'signup' && (
              <input
                type="text"
                placeholder="What should we call you?"
                onChange={(e) => setUserName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            )}
          </div>

          <button
            onClick={() => {
              setIsAuthenticated(true);
              setCurrentPage('home');
            }}
            className="w-full px-4 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium transition-all mb-4"
          >
            {currentPage === 'login' ? 'Sign In' : 'Create Account'}
          </button>

          <button
            onClick={() => navigateTo('landing')}
            className="w-full px-4 py-3 border border-slate-700 hover:bg-slate-800/50 rounded-lg font-medium transition-all"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  // Main App
  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white">
        {/* Mobile Navigation */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 border-t border-slate-800 bg-slate-900/95 backdrop-blur-xl">
          <div className="flex justify-around items-center">
            {[
              { icon: Home, label: 'Home', view: 'search' },
              { icon: Plus, label: 'Capture', action: 'capture' },
              { icon: Archive, label: 'Memories', view: 'memories' },
              { icon: Network, label: 'Graph', view: 'graph' },
              { icon: Settings, label: 'Settings', page: 'settings' }
            ].map((item, i) => (
              <button
                key={i}
                onClick={() => {
                  if (item.page) navigateTo(item.page);
                  else if (item.action === 'capture') setCaptureMode('text');
                  else if (item.view) setCurrentView(item.view);
                }}
                className="flex-1 py-4 flex flex-col items-center gap-1 hover:bg-slate-800/30 transition-colors"
              >
                <item.icon size={20} />
                <span className="text-xs">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="pb-20 md:pb-0">
          {/* Header */}
          <header className="border-b border-slate-800/50 backdrop-blur-xl bg-slate-900/20 sticky top-0 z-40">
            <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
              <div className="hidden md:block text-xl font-light tracking-tight">
                <span className="text-indigo-400">✦</span> Second Brain
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-slate-400">{userName || 'Guest'}</span>
                <button
                  onClick={() => {
                    setIsAuthenticated(false);
                    setCurrentPage('landing');
                  }}
                  className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors"
                >
                  <LogOut size={18} />
                </button>
              </div>
            </div>
          </header>

          {/* Capture Modal */}
          {captureMode && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl md:rounded-xl w-full md:max-w-lg p-6 animate-in">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-medium">
                    {captureMode === 'text' && 'Write a note'}
                    {captureMode === 'image' && 'Describe an image'}
                    {captureMode === 'link' && 'Save a link'}
                    {captureMode === 'voice' && 'Transcribe voice'}
                  </h3>
                  <button
                    onClick={() => {
                      setCaptureMode(null);
                      setCaptureInput('');
                    }}
                    className="p-1 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <textarea
                  ref={inputRef}
                  value={captureInput}
                  onChange={(e) => setCaptureInput(e.target.value)}
                  placeholder={captureMode === 'voice' ? 'Your voice memo will appear here...' : 'What do you want to remember?'}
                  className="w-full h-32 p-4 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none mb-6"
                  autoFocus
                />

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setCaptureMode(null);
                      setCaptureInput('');
                    }}
                    className="flex-1 px-4 py-2 border border-slate-700 rounded-lg hover:bg-slate-800/50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleCapture(captureInput)}
                    disabled={!captureInput.trim()}
                    className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Send size={16} />
                    Save to Brain
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Content Area */}
          <main className="max-w-6xl mx-auto px-4 md:px-6 py-8">
            {/* Search View */}
            {currentView === 'search' && (
              <div>
                {/* AI Search Interface */}
                <div className="mb-16">
                  <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-light tracking-tight mb-4">
                      What do you want to
                      <br />
                      <span className="text-indigo-400">remember?</span>
                    </h1>
                  </div>

                  {/* Search Input */}
                  <div className="max-w-3xl mx-auto relative mb-12">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Find the coding idea I had last month... Show everything related to my website project..."
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          performSearch(e.target.value);
                        }}
                        className="w-full px-6 py-4 bg-slate-800/60 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-800 transition-all"
                      />
                      {isSearching ? (
                        <Loader className="absolute right-4 top-4 text-slate-500 animate-spin" size={20} />
                      ) : (
                        <Search className="absolute right-4 top-4 text-slate-500" size={20} />
                      )}
                    </div>
                  </div>

                  {/* Capture Buttons */}
                  <div className="max-w-3xl mx-auto grid grid-cols-2 md:grid-cols-6 gap-3">
                    {[
                      { icon: '📝', label: 'Text', type: 'text' },
                      { icon: '🎙️', label: 'Voice', type: 'voice' },
                      { icon: '🖼️', label: 'Image', type: 'image' },
                      { icon: '📸', label: 'Screenshot', type: 'screenshot' },
                      { icon: '🔗', label: 'Link', type: 'link' },
                      { icon: '📎', label: 'File', type: 'file' }
                    ].map((item) => (
                      <button
                        key={item.type}
                        onClick={() => {
                          setCaptureMode(item.type);
                          setTimeout(() => inputRef.current?.focus(), 0);
                        }}
                        className="p-4 bg-slate-800/40 border border-slate-700/50 rounded-lg hover:bg-slate-800/60 hover:border-slate-600 transition-all text-center"
                      >
                        <div className="text-2xl mb-2">{item.icon}</div>
                        <div className="text-xs font-medium">{item.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Search Results */}
                {searchResults.length > 0 && (
                  <div className="max-w-3xl mx-auto">
                    <div className="mb-6">
                      <p className="text-sm text-slate-400 mb-4">
                        {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found
                      </p>
                    </div>

                    <div className="space-y-4">
                      {searchResults.map((result) => (
                        <div
                          key={result.id}
                          onClick={() => setSelectedMemory(result)}
                          className="p-6 bg-slate-800/40 border border-slate-700/50 rounded-lg hover:bg-slate-800/60 cursor-pointer transition-all group"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-medium text-lg group-hover:text-indigo-400 transition-colors">
                              {result.title}
                            </h3>
                            <span className="text-xs text-slate-500 whitespace-nowrap ml-2">
                              {result.timestamp.toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-slate-400 text-sm mb-4 line-clamp-2">{result.content}</p>
                          <div className="flex flex-wrap gap-2">
                            {result.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-1 text-xs bg-slate-700/50 text-slate-300 rounded-full"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <div className="mt-3 pt-3 border-t border-slate-700/30">
                            <p className="text-xs text-slate-500 flex items-center gap-1">
                              <Eye size={12} />
                              Why this result? Matched keywords: {result.tags.slice(0, 2).join(', ')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty State */}
                {!searchQuery && searchResults.length === 0 && (
                  <div className="max-w-3xl mx-auto text-center py-12">
                    <Zap className="mx-auto mb-4 text-slate-700" size={40} />
                    <p className="text-slate-400 mb-6">Start capturing to build your Second Brain</p>
                    <div className="inline-flex gap-2">
                      <button
                        onClick={() => setCaptureMode('text')}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium transition-all"
                      >
                        Capture Your First Memory
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Memory Detail Modal */}
            {selectedMemory && (
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h2 className="text-2xl font-medium mb-2">{selectedMemory.title}</h2>
                      <div className="flex gap-4 text-sm text-slate-400">
                        <span>{selectedMemory.timestamp.toLocaleDateString()}</span>
                        <span>•</span>
                        <span className="capitalize">{selectedMemory.type}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedMemory(null)}
                      className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <p className="text-slate-300 mb-8 leading-relaxed">{selectedMemory.content}</p>

                  <div className="mb-8 pb-8 border-b border-slate-700/30">
                    <h4 className="text-sm font-medium text-slate-400 mb-3">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedMemory.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 bg-slate-700/50 text-slate-300 rounded-full text-sm"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {selectedMemory.relatedTo.length > 0 && (
                    <div className="mb-8 pb-8 border-b border-slate-700/30">
                      <h4 className="text-sm font-medium text-slate-400 mb-3">Connected Memories</h4>
                      <div className="space-y-2">
                        {selectedMemory.relatedTo.map((id) => {
                          const related = memories.find(m => m.id === id);
                          return related ? (
                            <div key={id} className="p-3 bg-slate-800/40 rounded-lg hover:bg-slate-800/60 cursor-pointer transition-colors">
                              <p className="text-sm font-medium">{related.title}</p>
                              <p className="text-xs text-slate-500 mt-1">via shared tags: {related.tags.slice(0, 2).join(', ')}</p>
                            </div>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={() => setSelectedMemory(null)}
                      className="flex-1 px-4 py-2 border border-slate-700 rounded-lg hover:bg-slate-800/50 transition-colors"
                    >
                      Close
                    </button>
                    <button
                      onClick={() => {
                        deleteMemory(selectedMemory.id);
                        setSelectedMemory(null);
                      }}
                      className="px-4 py-2 text-red-400 hover:bg-red-500/10 border border-red-500/30 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Memories View */}
            {currentView === 'memories' && (
              <div>
                <h2 className="text-3xl font-light mb-8">All Memories</h2>
                <div className="space-y-4">
                  {memories.map((memory) => (
                    <div
                      key={memory.id}
                      onClick={() => setSelectedMemory(memory)}
                      className="p-6 bg-slate-800/40 border border-slate-700/50 rounded-lg hover:bg-slate-800/60 cursor-pointer transition-all"
                    >
                      <h3 className="font-medium mb-2">{memory.title}</h3>
                      <p className="text-slate-400 text-sm mb-3 line-clamp-2">{memory.content}</p>
                      <div className="flex justify-between items-center">
                        <div className="flex flex-wrap gap-2">
                          {memory.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="px-2 py-1 text-xs bg-slate-700/50 text-slate-300 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <span className="text-xs text-slate-500">{memory.timestamp.toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Memory Graph View */}
            {currentView === 'graph' && (
              <div>
                <h2 className="text-3xl font-light mb-8">Memory Network</h2>
                <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-12 text-center min-h-96 flex items-center justify-center flex-col">
                  <Network className="text-slate-600 mb-4" size={48} />
                  <p className="text-slate-400 mb-4">
                    {memories.length} memories in your network
                  </p>
                  <p className="text-slate-500 text-sm mb-6">
                    Showing {memories.reduce((sum, m) => sum + m.relatedTo.length, 0)} connections
                  </p>
                  
                  {/* Simple relationship visualization */}
                  <div className="w-full max-w-md">
                    {memories.slice(0, 4).map((memory) => (
                      <div key={memory.id} className="py-2">
                        <div className="text-sm font-medium text-slate-300">{memory.title.substring(0, 30)}</div>
                        {memory.relatedTo.length > 0 && (
                          <div className="text-xs text-slate-500 ml-4 mt-1">
                            → Connected to {memory.relatedTo.length} idea{memory.relatedTo.length !== 1 ? 's' : ''}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Settings */}
            {currentPage === 'settings' && (
              <div>
                <h2 className="text-3xl font-light mb-8">Settings</h2>
                <div className="max-w-2xl space-y-6">
                  <div className="p-6 bg-slate-800/40 border border-slate-700/50 rounded-lg">
                    <h3 className="font-medium mb-4">Privacy & Security</h3>
                    <p className="text-slate-400 text-sm mb-4">Your memories are encrypted and belong to you. We never share your data.</p>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded" />
                        <span className="text-sm">Enable end-to-end encryption</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded" />
                        <span className="text-sm">Two-factor authentication</span>
                      </label>
                    </div>
                  </div>

                  <div className="p-6 bg-slate-800/40 border border-slate-700/50 rounded-lg">
                    <h3 className="font-medium mb-4">Data Management</h3>
                    <button className="w-full px-4 py-2 border border-slate-700 rounded-lg hover:bg-slate-800/50 transition-colors text-sm mb-2">
                      Export All Memories
                    </button>
                    <button className="w-full px-4 py-2 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/10 transition-colors text-sm">
                      Delete All Memories
                    </button>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    );
  }

  return null;
};

export default SecondBrain;
