import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Card } from '../common/Components';
import { Send, Users, ArrowLeft, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import io from 'socket.io-client';

const socket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || window.location.origin);

const ChatWindow = () => {
  const { ideaId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [chatData, setChatData] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const fetchChatAndJoin = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/chat/${ideaId}`);
        setChatData(res.data);
        setMessages(res.data.messages || []);

        // Join socket room
        socket.emit('join_room', ideaId);
      } catch (err) {
        console.error("Failed to fetch chat", err);
        setError(err.response?.data?.message || "Chat not found");
      } finally {
        setLoading(false);
      }
    };

    if (ideaId) {
      fetchChatAndJoin();
    }

    // Socket listeners
    socket.on('receive_message', (data) => {
      if (data.ideaId === ideaId) {
        setMessages(prev => [...prev, data]);
      }
    });

    return () => {
      socket.off('receive_message');
    };
  }, [ideaId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !chatData) return;
    if (chatData.idea?.status === 'Completed') return;

    const messagePayload = {
      ideaId,
      senderId: user._id,
      senderName: user.name,
      text: newMessage,
      timestamp: new Date().toISOString()
    };

    try {
      await api.post('/chat/send', { ideaId, text: newMessage });

      // Emit to others
      socket.emit('send_message', messagePayload);

      // Add to local state
      setMessages(prev => [...prev, messagePayload]);
      setNewMessage('');
    } catch (error) {
      console.error("Failed to send message", error);
      alert(error.response?.data?.message || "Failed to send message");
    }
  };

  if (loading) return <div className="flex items-center justify-center h-full text-gray-500">Loading chat room...</div>;

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center">
        <Card className="p-8">
          <Lock className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Access Restricted</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full bg-blue-600 text-white rounded-lg py-3 font-semibold"
          >
            Back to Dashboard
          </button>
        </Card>
      </div>
    );
  }

  const isCompleted = chatData?.idea?.status === 'Completed';

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col">
      <Card className="flex-1 flex flex-col p-0 overflow-hidden shadow-xl border-none">
        {/* Header */}
        <div className="p-4 border-b bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h2 className="font-bold text-gray-900 text-lg leading-tight">{chatData?.idea?.title}</h2>
              <div className="flex items-center text-xs text-gray-500 mt-0.5">
                <Users className="w-3 h-3 mr-1" />
                {chatData?.participants?.length} Participants
              </div>
            </div>
          </div>
          {isCompleted && (
            <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">
              READ ONLY
            </span>
          )}
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
          {messages.map((msg, index) => {
            if (msg.isSystemMessage) {
              return (
                <div key={index} className="flex justify-center">
                  <span className="px-4 py-1.5 bg-gray-200 text-gray-600 text-xs font-medium rounded-full">
                    {msg.text}
                  </span>
                </div>
              );
            }

            const senderId = msg.senderId?._id || msg.senderId;
            const isMe = senderId === user._id;

            return (
              <div key={index} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                {!isMe && (
                  <span className="text-xs font-semibold text-gray-500 mb-1 ml-1">
                    {msg.senderName || 'Unknown Student'}
                  </span>
                )}
                <div className={`max-w-[75%] rounded-2xl px-5 py-3 shadow-sm ${isMe
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                  }`}>
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                  <p className={`text-[10px] mt-1 ${isMe ? 'text-blue-100' : 'text-gray-400'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Action input */}
        <div className="p-4 bg-white border-t">
          {isCompleted ? (
            <div className="text-center py-2 text-gray-500 text-sm italic">
              Ideas marked as completed have read-only chats.
            </div>
          ) : (
            <form onSubmit={handleSend} className="flex gap-3">
              <input
                type="text"
                className="flex-1 border border-gray-200 rounded-xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                placeholder="Message your team..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <button
                type="submit"
                className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-200 disabled:opacity-50"
                disabled={!newMessage.trim()}
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ChatWindow;
