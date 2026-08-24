import React, { useState } from 'react';
import { Send, Phone, Paperclip, Image as ImageIcon, Shield } from 'lucide-react';
import { caseService } from '../../services/caseService';

export const ChatPanel = ({ caseId, chatMessages, onNewMessage }) => {
  const [text, setText] = useState('');

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const msg = await caseService.addChatMessage(caseId, text, 'Dr. Arun Kumar', true);
    if (msg && onNewMessage) {
      onNewMessage(msg);
    }
    setText('');
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-slate-200 flex flex-col h-[480px] overflow-hidden">
      {/* Chat Header */}
      <div className="p-3 bg-[#012d1d] text-white flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-bold">Live Field Agent Relay (Pashu Sakhi Meena)</span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => alert('Initiating Direct Voice Call with Pashu Sakhi Meena (+91 98421 00123)...')}
            className="p-1.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg text-xs flex items-center space-x-1 transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span className="text-[11px] font-semibold">Voice Call</span>
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
        {(chatMessages || []).map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.isVet ? 'items-end' : 'items-start'}`}
          >
            <div className="text-[10px] text-slate-400 mb-1 px-1">{msg.sender} • {msg.timestamp}</div>
            <div
              className={`max-w-[85%] p-3 rounded-xl text-xs shadow-sm ${
                msg.isVet
                  ? 'bg-[#012d1d] text-white rounded-br-none'
                  : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
              }`}
            >
              <p>{msg.text}</p>
              {msg.images && msg.images.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {msg.images.map((img, i) => (
                    <div key={i} className="rounded-lg overflow-hidden border border-slate-300 relative group">
                      <div className="w-full h-24 bg-slate-200 flex items-center justify-center text-slate-500 text-[10px] font-bold p-2 text-center">
                        📷 {img.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Send triage instructions or request clearer photo..."
          className="flex-1 py-2 px-3 bg-slate-100 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          className="p-2 bg-[#012d1d] hover:bg-[#1b4332] text-white rounded-lg transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
