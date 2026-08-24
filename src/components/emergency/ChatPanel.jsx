import React, { useState } from 'react';
import { Send, PhoneCall, Image as ImageIcon, Paperclip, CheckCheck, User } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const ChatPanel = ({ initialMessages = [] }) => {
  const [messages, setMessages] = useState(initialMessages);
  const [inputText, setInputText] = useState('');
  const { addToast } = useToast();

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMessage = {
      id: Date.now(),
      sender: "Dr. Arun Kumar (You)",
      isVet: true,
      text: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText('');
    addToast("Message dispatched to field worker Meena.", "success");
  };

  const handleCall = () => {
    addToast("Calling Pashu Sakhi Meena (+91 98765 43210)...", "info");
  };

  const handlePhotoClick = (label) => {
    addToast(`Viewing high-res field photo: ${label}`, "info");
  };

  return (
    <div className="bg-white rounded-2xl border border-[#e5e2e1] overflow-hidden shadow-xs flex flex-col h-[480px]">
      {/* Header */}
      <div className="p-4 bg-white border-b border-[#e5e2e1] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#cce6d0] text-[#012d1d] rounded-full flex items-center justify-center font-bold text-sm shadow-xs">
            👩‍⚕️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-sm text-[#012d1d]">
                Meena (Pashu Sakhi)
              </h3>
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            </div>
            <p className="text-xs text-[#717973] font-medium">
              On-site at Kumar Farm • Field Agent
            </p>
          </div>
        </div>

        <button
          onClick={handleCall}
          className="p-2.5 rounded-xl bg-[#f6f3f2] hover:bg-[#cce6d0] text-[#012d1d] transition-colors"
          title="Call Pashu Sakhi"
        >
          <PhoneCall className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Scroll Body */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto bg-[#fcf9f8]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.isVet ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] p-3.5 rounded-2xl shadow-2xs text-xs md:text-sm ${
                msg.isVet
                  ? 'bg-[#012d1d] text-white rounded-br-none'
                  : 'bg-[#f6f3f2] border border-[#e5e2e1] text-[#1b1b1b] rounded-bl-none'
              }`}
            >
              <p className="leading-relaxed">{msg.text}</p>

              {/* Photo attachments preview if any */}
              {msg.images && msg.images.length > 0 && (
                <div className="mt-3 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-[#717973] block">
                    Uploaded Photos by Meena:
                  </span>
                  <div className="flex gap-2">
                    {msg.images.map((img, idx) => (
                      <div
                        key={idx}
                        onClick={() => handlePhotoClick(img.label)}
                        className="w-20 h-20 bg-emerald-950/10 border border-[#e5e2e1] rounded-xl flex flex-col items-center justify-center p-2 cursor-pointer hover:opacity-90 transition-opacity text-center group"
                      >
                        <span className="text-xl group-hover:scale-110 transition-transform">🖼️</span>
                        <span className="text-[9px] font-bold text-[#012d1d] mt-1 line-clamp-1">
                          {img.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <span className="text-[10px] text-[#717973] font-medium mt-1 px-1 flex items-center gap-1">
              {msg.timestamp}
              {msg.isVet && <CheckCheck className="w-3 h-3 text-emerald-600 inline" />}
            </span>
          </div>
        ))}
      </div>

      {/* Input Box */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-[#e5e2e1] bg-white flex items-center gap-2">
        <button
          type="button"
          onClick={() => addToast("Photo attachment options open", "info")}
          className="p-2 rounded-full hover:bg-[#f6f3f2] text-[#717973]"
        >
          <Paperclip className="w-4 h-4" />
        </button>

        <input
          id="messageInput"
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Message Meena..."
          className="flex-1 bg-[#f6f3f2] rounded-full px-4 py-2 text-xs md:text-sm outline-none border border-[#e5e2e1] focus:border-[#012d1d] focus:bg-white transition-all"
        />

        <button
          type="submit"
          className="w-9 h-9 rounded-full bg-[#012d1d] text-white hover:bg-[#1b4332] flex items-center justify-center shadow-xs transition-colors shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
