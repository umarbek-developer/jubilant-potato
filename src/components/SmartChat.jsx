import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import {
  Send,
  MessageSquare,
  X,
  Bot,
  User,
  Sparkles,
  Lightbulb,
  Thermometer,
  Lock,
  Zap,
} from "lucide-react";

// Custom animation for the AI button gradient
const style = document.createElement("style");
style.textContent = `
  @keyframes gradient-x {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  .animate-gradient-x {
    background-size: 200% 200%;
    animation: gradient-x 3s ease infinite;
  }
`;
document.head.appendChild(style);

const API_URL = "http://127.0.0.1:8000/api/ai/assistant/";

const SmartChat = ({ onCommandExecute }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I am your Smart Home AI. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const sessionId = useRef(
    `session-${Math.random().toString(36).substr(2, 9)}`,
  );

  const exampleCommands = [
    { text: "Turn on all lights", icon: Lightbulb },
    { text: "Lock all doors", icon: Lock },
    { text: "Set temperature to 22°C", icon: Thermometer },
    { text: "Turn off everything", icon: Zap },
  ];

  const quickCommands = [
    "Turn on living room light",
    "Lock front door",
    "Set thermostat to 24 degrees",
    "Dim the lights",
    "Show device status",
    "Unlock garage door",
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e, commandText = null) => {
    if (e) e.preventDefault();
    const userMessage = (commandText || input).trim();
    if (!userMessage || isLoading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await axios.post(API_URL, {
        command: userMessage,
        session_id: sessionId.current,
      });

      const { message, success, action, device } = response.data;

      let botReply = message || "Command processed.";

      if (!success) {
        botReply = message || "I encountered an error. Please try again.";
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: botReply,
        },
      ]);

      if (success && onCommandExecute) {
        setTimeout(() => onCommandExecute(), 500);
      }
    } catch (error) {
      console.error("Error sending command:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, I am having trouble connecting to the home server right now. Please make sure the backend is running.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(null);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="relative bg-slate-900 overflow-hidden group rounded-full p-0.5 transition-all transform hover:scale-110 shadow-[0_10px_40px_rgba(79,70,229,0.4)]"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-500 to-indigo-600 animate-gradient-x opacity-100"></div>
          <div className="relative bg-slate-900 rounded-full px-5 py-4 flex items-center gap-3 group-hover:bg-slate-900/40 transition-colors">
            <Sparkles className="w-6 h-6 text-indigo-400 group-hover:scale-125 transition-transform" />
            <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 font-bold text-slate-100 whitespace-nowrap">
              Smart AI Control
            </span>
          </div>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="bg-slate-900 border border-slate-700 w-80 sm:w-96 h-[500px] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-500/20 p-2 rounded-lg">
                <Bot className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  AI Home Assistant
                </h3>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span className="text-[10px] text-slate-400">
                    Online & Ready
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-700">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white rounded-tr-none"
                      : "bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-800 border border-slate-700 p-3 rounded-2xl rounded-tl-none flex gap-1">
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
            {/* Example Commands - Show only when chat is first opened */}
            {messages.length === 1 && (
              <div className="space-y-2">
                <p className="text-xs text-slate-400 font-medium">
                  Try these commands:
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {exampleCommands.map((cmd, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(null, cmd.text)}
                      className="flex items-center gap-2 p-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-xl text-left text-xs text-slate-300 transition"
                    >
                      <cmd.icon size={14} className="text-indigo-400" />
                      {cmd.text}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSend}
            className="p-4 bg-slate-800 border-t border-slate-700"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ask me to control any device..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white p-2 rounded-xl transition-colors"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            {/* Quick command suggestions */}
            {messages.length <= 2 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {quickCommands.slice(0, 4).map((cmd, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(null, cmd)}
                    className="text-[10px] px-2 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-full transition"
                  >
                    {cmd}
                  </button>
                ))}
              </div>
            )}
            <p className="text-[10px] text-slate-500 mt-2 text-center">
              Works with lights, locks, climate & all devices
            </p>
          </form>
        </div>
      )}
    </div>
  );
};

export default SmartChat;
