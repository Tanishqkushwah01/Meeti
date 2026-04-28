// components/meeting/ChatPanel.tsx
// Side panel chat drawer — real-time messaging via Socket.IO

"use client";

import { useState, useRef, useEffect } from "react";
import { Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useMeetingStore } from "@/store/meetingStore";
import { useChatStore } from "@/store/chatStore";
import { getInitials, formatRelativeTime } from "@/lib/utils";
import { Socket } from "socket.io-client";

interface ChatPanelProps {
  socket: Socket | null;
  userId: string;
  userName: string;
  meetingId: string;
}

export default function ChatPanel({ socket, userId, userName, meetingId }: ChatPanelProps) {
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { isChatOpen, toggleChat } = useMeetingStore();
  const { messages, addMessage, clearUnread } = useChatStore();

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Clear unread when panel opens
  useEffect(() => {
    if (isChatOpen) {
      clearUnread();
    }
  }, [isChatOpen, clearUnread]);

  function handleSend() {
    if (!message.trim() || !socket) return;

    socket.emit("send-message", {
      roomId: meetingId,
      message: message.trim(),
      senderId: userId,
      senderName: userName,
      timestamp: new Date().toISOString(),
    });

    setMessage("");
  }

  if (!isChatOpen) return null;

  return (
    <div className="fixed right-0 top-0 bottom-20 w-80 z-30 animate-slide-right">
      <div className="h-full flex flex-col glass-heavy rounded-l-2xl border-l border-zinc-800">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
          <h3 className="font-semibold text-white">Chat</h3>
          <Button variant="ghost" size="icon-sm" onClick={toggleChat} id="close-chat">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <p className="text-sm text-zinc-500">No messages yet</p>
              <p className="text-xs text-zinc-600 mt-1">Send a message to the group</p>
            </div>
          ) : (
            messages.map((msg, i) => {
              const isOwn = msg.senderId === userId;
              return (
                <div key={msg._id || i} className={`flex gap-2 ${isOwn ? "flex-row-reverse" : ""}`}>
                  {!isOwn && (
                    <Avatar className="w-7 h-7 shrink-0">
                      <AvatarFallback className="text-[10px]">
                        {getInitials(msg.senderName)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div className={`max-w-[75%] ${isOwn ? "text-right" : ""}`}>
                    {!isOwn && (
                      <p className="text-[11px] text-zinc-500 mb-0.5">{msg.senderName}</p>
                    )}
                    <div
                      className={`px-3 py-2 rounded-xl text-sm ${
                        isOwn
                          ? "bg-blue-600 text-white rounded-br-sm"
                          : "bg-zinc-800 text-zinc-200 rounded-bl-sm"
                      }`}
                    >
                      {msg.message}
                    </div>
                    <p className="text-[10px] text-zinc-600 mt-0.5">
                      {formatRelativeTime(msg.timestamp)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="px-3 py-3 border-t border-zinc-800">
          <div className="flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Type a message..."
              className="bg-zinc-800 border-zinc-700 text-sm"
              maxLength={1000}
              id="chat-input"
            />
            <Button
              size="icon"
              onClick={handleSend}
              disabled={!message.trim()}
              className="bg-blue-600 hover:bg-blue-700 shrink-0"
              id="send-message-btn"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
