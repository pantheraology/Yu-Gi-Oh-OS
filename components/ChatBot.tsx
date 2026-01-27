import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, Loader2, Swords, Minimize2, Terminal } from 'lucide-react';
import { getAgentResponse } from '../services/api';

interface Message {
  role: 'user' | 'model';
  text: string;
}

interface ChatBotProps {
  onExecuteTool: (toolName: string, args: any) => Promise<string>;
}

export const ChatBot: React.FC<ChatBotProps> = ({ onExecuteTool }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'model', 
      text: 'Duel Assistant Online. Systems Normal.\n\nI can edit your deck directly. Try asking:\n- **Add 3 "Blue-Eyes White Dragon"**\n- **Remove "Dark Magician"**\n- **Check deck stats**\n- **Clear my deck**' 
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    
    // Add user message
    const newMessages = [...messages, { role: 'user' as const, text: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    // Get AI response
    try {
      const response = await getAgentResponse(newMessages, userMessage);
      
      let botResponseText = response.text || "";

      // Handle Function Calls
      if (response.functionCalls && response.functionCalls.length > 0) {
        for (const call of response.functionCalls) {
          // Execute the tool locally in DeckBuilder
          const result = await onExecuteTool(call.name, call.args);
          // Append the result to the bot's response or simply confirm action
          botResponseText += `\n\n*${result}*`;
        }
      }

      // If no text but tool executed, ensure we say something
      if (!botResponseText && response.functionCalls?.length) {
         botResponseText = "Directives executed successfully.";
      }

      setMessages(prev => [...prev, { role: 'model', text: botResponseText }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', text: "Error connecting to Duel Academy servers." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Adjusted bottom position for mobile (above nav bar + safe area)
    <div className="fixed bottom-24 md:bottom-6 right-4 md:right-6 z-40 flex flex-col items-end pointer-events-none">
      {/* Chat Window */}
      {isOpen && (
        <div className="pointer-events-auto bg-gx-panel/95 backdrop-blur-xl border border-gx-ra/30 rounded-t-lg gx-panel shadow-[0_0_15px_rgba(234,179,8,0.3)] w-[90vw] sm:w-96 mb-4 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-gx-ra/20 to-gx-panel p-3 border-b border-gx-ra/30 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-gx-ra flex items-center justify-center shadow-[0_0_10px_rgba(234,179,8,0.6)]">
                <Swords size={20} className="text-black" />
              </div>
              <div>
                <h3 className="font-tech font-bold text-white text-sm tracking-wider">Duel Assistant</h3>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="text-gx-ra hover:text-white transition-colors p-1 hover:bg-white/10 rounded"
            >
              <Minimize2 size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="h-80 sm:h-96 overflow-y-auto p-4 bg-black/40 space-y-4 custom-scrollbar font-sans tracking-wide">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-[85%] px-4 py-2 text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-gx-cyber text-black clip-path-polygon-[10px_0,100%_0,100%_100%,0_100%,0_10px]' 
                      : 'bg-gx-panel border border-gx-ra/20 text-gx-ra clip-path-polygon-[0_0,100%_0,100%_calc(100%-10px),calc(100%-10px)_100%,0_100%]'
                  }`}
                  style={{
                     clipPath: msg.role === 'user' 
                       ? 'polygon(10px 0, 100% 0, 100% 100%, 0 100%, 0 10px)' 
                       : 'polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%)'
                  }}
                >
                  <div dangerouslySetInnerHTML={{ __html: msg.text.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, msg.role === 'user' ? '<strong class="text-black font-bold">$1</strong>' : '<strong class="text-white">$1</strong>').replace(/\*(.*?)\*/g, '<em class="text-gx-ra not-italic">$1</em>') }} />
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                 <div className="bg-gx-panel border border-gx-ra/20 px-4 py-3 flex items-center gap-2" style={{ clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%)' }}>
                   <Terminal size={14} className="text-gx-ra animate-pulse" />
                   <span className="text-xs text-gx-ra font-mono animate-pulse">PROCESSING...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-3 bg-gx-panel border-t border-gx-ra/30 flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Execute command..."
              className="flex-1 bg-black/50 border border-gx-ra/30 text-white text-sm px-4 py-2 focus:border-gx-ra outline-none transition-all font-tech placeholder-gx-ra/30"
              style={{ clipPath: 'polygon(10px 0, 100% 0, 100% 100%, 0 100%, 0 10px)' }}
            />
            <button 
              type="submit" 
              disabled={!inputValue.trim() || isLoading}
              className="bg-gx-ra/80 hover:bg-gx-ra text-black w-10 h-10 flex items-center justify-center transition-colors shadow-lg shadow-gx-ra/20"
              style={{ clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%)' }}
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} className="ml-0.5" />}
            </button>
          </form>
        </div>
      )}

      {/* FAB */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="pointer-events-auto bg-gx-ra hover:bg-yellow-400 text-black p-4 shadow-[0_0_15px_rgba(234,179,8,0.5)] hover:shadow-[0_0_25px_rgba(234,179,8,0.8)] transition-all group flex items-center gap-0 overflow-hidden gx-button animate-[pulse_3s_ease-in-out_infinite]"
        >
          <Swords size={28} />
          <span className="max-w-0 group-hover:max-w-[150px] transition-all duration-300 overflow-hidden whitespace-nowrap text-lg font-display ml-0 group-hover:ml-2">
            AI ASSIST
          </span>
        </button>
      )}
    </div>
  );
};