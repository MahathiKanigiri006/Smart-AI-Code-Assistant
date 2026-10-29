import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Trash2, 
  Bot, 
  User, 
  Sparkles, 
  Terminal, 
  Code2, 
  Copy, 
  Check, 
  RefreshCw,
  Lightbulb
} from 'lucide-react';
import { sendChatMessage } from '../services/api';

const STARTER_QUESTIONS = [
  "How do I prevent memory leaks when using static collections in Java?",
  "What is the difference between O(N) and O(log N) complexity with examples?",
  "How does RAII work in modern C++ compared to raw pointers?",
  "How should I write an isolated unit test for an asynchronous function in JavaScript?",
];

export default function ChatPage() {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hello! I am your **Smart AI Code Assistant**.\n\nI can help you understand algorithms, debug tricky compiler errors, explain concurrency patterns, or suggest test suites.\n\nTry clicking one of the suggested questions below, or ask your own question!`,
      timestamp: new Date().toISOString(),
      model: 'Smart AI Assistant'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (messageText) => {
    const text = (messageText || input).trim();
    if (!text || loading) return;

    const userMessage = {
      id: 'usr_' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await sendChatMessage(text, messages, 'java');
      const botMessage = {
        id: 'bot_' + Date.now(),
        role: 'assistant',
        content: response.reply,
        timestamp: new Date().toISOString(),
        model: response.modelUsed || (response.isDemo ? 'Demo Mode Engine' : 'Google Gemini')
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (err) {
      const errorMessage = {
        id: 'err_' + Date.now(),
        role: 'assistant',
        content: `Error: Unable to connect to the assistant backend. Running in demo mode.`,
        timestamp: new Date().toISOString(),
        model: 'System'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: 'welcome_reset',
        role: 'assistant',
        content: "Conversation history cleared. How can I assist you with your code today?",
        timestamp: new Date().toISOString(),
        model: 'Smart AI Assistant'
      }
    ]);
  };

  const handleCopy = (content, id) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] max-w-5xl mx-auto rounded-2xl border border-slate-800 bg-[#0d1322] shadow-2xl overflow-hidden">
      
      {/* Chat Header */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Coding Assistant Chat</span>
              <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-400 border border-indigo-500/20">
                Interactive
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Context-aware developer guidance with transparent AI/Demo status
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClear}
          className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:text-rose-400 hover:bg-rose-950/20 transition-colors"
          title="Clear conversation"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Clear Chat</span>
        </button>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold shadow-sm ${
                  isUser
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 border border-slate-700 text-indigo-400'
                }`}
              >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`relative max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-md ${
                  isUser
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-slate-900/90 text-slate-200 border border-slate-800 rounded-tl-none'
                }`}
              >
                {/* Header for assistant message */}
                {!isUser && (
                  <div className="flex items-center justify-between gap-4 mb-2 pb-1.5 border-b border-slate-800/80 text-[10px] text-slate-400">
                    <span className="font-semibold text-indigo-300">{msg.model || 'Smart Assistant'}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.content, msg.id)}
                      className="hover:text-white transition-colors"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <Check className="h-3 w-3 text-emerald-400 inline" />
                      ) : (
                        <Copy className="h-3 w-3 inline" />
                      )}
                    </button>
                  </div>
                )}

                {/* Message Body with markdown formatting */}
                <div className="whitespace-pre-wrap font-sans">
                  {msg.content}
                </div>

                {/* Timestamp */}
                <div className={`mt-1.5 text-[9px] text-right opacity-60 ${isUser ? 'text-white' : 'text-slate-400'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading Bubble */}
        {loading && (
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-indigo-400 text-xs font-semibold">
              <Bot className="h-4 w-4" />
            </div>
            <div className="rounded-2xl rounded-tl-none bg-slate-900 border border-slate-800 px-4 py-3 text-xs text-slate-400 flex items-center gap-2">
              <div className="flex space-x-1">
                <div className="h-2 w-2 rounded-full bg-indigo-500 animate-bounce"></div>
                <div className="h-2 w-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.2s]"></div>
                <div className="h-2 w-2 rounded-full bg-indigo-300 animate-bounce [animation-delay:0.4s]"></div>
              </div>
              <span className="text-[11px] text-slate-400">Thinking and synthesizing response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Starter Prompts Bar (when only welcome message) */}
      {messages.length <= 2 && (
        <div className="px-4 py-2 bg-slate-900/60 border-t border-slate-800/80">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 mb-2">
            <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
            <span>Suggested Questions:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {STARTER_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(q)}
                className="rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-[11px] text-slate-300 hover:border-indigo-500 hover:text-white transition-all text-left"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Box Bar */}
      <div className="border-t border-slate-800 bg-slate-900/90 p-4">
        <div className="relative flex items-center">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a programming question, algorithm doubt, or architecture concept... (Press Enter to send)"
            className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 pr-12 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
          />
          <button
            type="button"
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="absolute right-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-md hover:bg-indigo-500 disabled:opacity-40 transition-colors"
            title="Send Message"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400 px-1">
          <span>Shift + Enter for new line • Enter to send</span>
          <span>Never executes submitted code on server</span>
        </div>
      </div>

    </div>
  );
}
