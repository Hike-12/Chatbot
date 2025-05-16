'use client';
import { useState, useEffect, useRef } from 'react';
import { personalities } from '@/app/lib/personalities';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ChevronDown, Loader,Trash2 } from 'lucide-react';

import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';


export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedPersonality, setSelectedPersonality] = useState('friendly');
  const [isClient, setIsClient] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  const clearChat = () => {
  sessionStorage.removeItem('chatHistory');
  setMessages([]);
};

  useEffect(() => {
    setIsClient(true);
    const storedMessages = sessionStorage.getItem('chatHistory');
    if (storedMessages) {
      setMessages(JSON.parse(storedMessages));
    }
  }, []);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
    
    // Save messages to sessionStorage whenever they change
    if (isClient && messages.length > 0) {
      sessionStorage.setItem('chatHistory', JSON.stringify(messages));
    }
  }, [messages, isClient]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { id: Date.now(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // Get all messages for context
    const limitedHistory = [...messages, userMsg].slice(-10);

    const res = await fetch('/api/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: input,
        personality: personalities[selectedPersonality],
        history: limitedHistory // Send the conversation history
      }),
    });

    const data = await res.json();
    const botMsg = { id: Date.now() + 1, role: 'assistant', content: data.reply };
    setMessages(prev => [...prev, botMsg]);
    setLoading(false);
  };

  const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);

  return (
    <div className="min-h-screen bg-black text-gray-300 flex flex-col">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-zinc-950 border-b border-zinc-800 p-4 flex justify-between items-center fixed top-0 w-full z-10"
      >
        <h1 className="text-xl font-medium text-gray-100">Cognita</h1>
        
        <div className="relative">
          <motion.button
            onClick={toggleDropdown}
            whileHover={{ backgroundColor: "rgba(39, 39, 42, 0.8)" }}
            className="flex items-center space-x-2 bg-zinc-900 px-3 py-2 rounded-md text-sm"
          >
            <span className="capitalize">{selectedPersonality}</span>
            <ChevronDown size={16} className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </motion.button>
          
          {isDropdownOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="absolute right-0 mt-2 w-48 bg-zinc-900 border border-zinc-800 rounded-md shadow-lg overflow-hidden"
            >
              {Object.keys(personalities).map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    setSelectedPersonality(key);
                    setIsDropdownOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-zinc-800 transition-colors duration-150 ${
                    selectedPersonality === key ? 'bg-zinc-800 text-blue-400' : ''
                  }`}
                >
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </motion.header>

      {/* Chat Area */}
      <div className="flex-grow overflow-hidden pt-16 pb-20">
        <div 
          ref={chatContainerRef}
          className="h-full overflow-y-auto px-4 py-6 space-y-6"
        >
          {isClient && messages.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <p className="text-zinc-600 text-center">
                Start a conversation with the {selectedPersonality} personality.
              </p>
            </div>
          )}
          
          {isClient && (
            <AnimatePresence>
              {messages.map((msg) => (
  <motion.div
    key={msg.id}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
  >
    <div 
      className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl ${
        msg.role === 'user'
          ? 'bg-blue-900 bg-opacity-50 text-blue-100'
          : 'bg-zinc-900 text-gray-200'
      }`}
    >
      {msg.role === 'assistant' ? (
  <div className="prose prose-invert prose-sm max-w-none">
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw, rehypeHighlight]}
    >
      {msg.content}
    </ReactMarkdown>
  </div>
) : (
  msg.content
)}
    </div>
  </motion.div>
))}
            </AnimatePresence>
          )}
          
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-zinc-900 px-4 py-3 rounded-2xl flex items-center space-x-2">
                <Loader size={16} className="animate-spin" />
                <span className="text-zinc-400 text-sm">Thinking...</span>
              </div>
            </motion.div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-zinc-950 border-t border-zinc-900 p-4 fixed bottom-0 w-full"
      >
        <div className="max-w-3xl mx-auto flex items-center">
          <textarea
            className="flex-1 p-3 rounded-l-lg bg-zinc-900 border-r border-zinc-800 text-gray-200 focus:outline-none"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }}
  rows={1}
  style={{ minHeight: '44px', maxHeight: '150px' }}
          />
          <motion.button
            onClick={sendMessage}
            whileHover={{ backgroundColor: "#1d4ed8" }}
            whileTap={{ scale: 0.95 }}
            className="bg-blue-800 p-3 rounded-r-lg text-white"
            disabled={loading || !input.trim()}
          >
            <Send size={20} />
          </motion.button>
          <motion.button
  onClick={clearChat}
  whileHover={{ backgroundColor: "rgba(39, 39, 42, 0.8)" }}
  whileTap={{ scale: 0.95 }}
  className="flex items-center space-x-1 m-2 bg-zinc-900 px-3 py-2 rounded-md text-sm text-red-400"
  title="Clear chat history"
>
  <Trash2 size={20} />
  <span>Clear</span>
</motion.button>
        </div>
      </motion.div>
    </div>
  );
}