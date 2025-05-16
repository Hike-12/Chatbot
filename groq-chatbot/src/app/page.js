'use client';
import { useState } from 'react';
import { personalities } from '@/app/lib/personalities';

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedPersonality, setSelectedPersonality] = useState('friendly');

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const res = await fetch('/api/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: input,
        personality: personalities[selectedPersonality],
      }),
    });

    const data = await res.json();
    const botMsg = { role: 'assistant', content: data.reply };
    setMessages(prev => [...prev, botMsg]);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center p-6">
      <h1 className="text-3xl font-bold mb-4">🧠 Groq Chatbot</h1>

      <div className="mb-4">
        <label className="mr-2">Choose Personality:</label>
        <select
          value={selectedPersonality}
          onChange={(e) => setSelectedPersonality(e.target.value)}
          className="bg-slate-800 text-white p-2 rounded"
        >
          {Object.keys(personalities).map((key) => (
            <option key={key} value={key}>
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="w-full max-w-2xl bg-slate-800 p-4 rounded-md mb-4 h-[400px] overflow-y-auto">
        {messages.map((msg, i) => (
          <div key={i} className={`mb-2 ${msg.role === 'user' ? 'text-blue-400' : 'text-green-300'}`}>
            <strong>{msg.role === 'user' ? 'You' : 'Bot'}:</strong> {msg.content}
          </div>
        ))}
        {loading && <p className="text-yellow-300">Bot is typing...</p>}
      </div>

      <div className="flex w-full max-w-2xl">
        <input
          type="text"
          className="flex-1 p-2 rounded-l-md bg-slate-700 text-white"
          placeholder="Ask me anything..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
        />
        <button
          onClick={sendMessage}
          className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-r-md text-white"
        >
          Send
        </button>
      </div>
    </div>
  );
}
