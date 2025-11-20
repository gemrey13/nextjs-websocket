'use client';

import React, { useEffect, useState, FormEvent, ChangeEvent } from 'react';
import { io, Socket } from 'socket.io-client';

// 1. Define the possible events the client *sends* to the server
interface ClientToServerEvents {
  'chat message': (message: string) => void;
}

// 2. Define the possible events the client *receives* from the server
interface ServerToClientEvents {
  'chat message': (message: string) => void;
  'connect': () => void;
  'disconnect': () => void;
}

// Type the Socket.IO instance
type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

// 3. Initialize the Socket connection outside the component for persistence
const chatSocket: AppSocket = io();

// Component logic
export default function HomePage() {
  // FIX: Initialize isConnected to a constant value (false) to avoid hydration mismatch
  // The actual connection status will be set after mounting via useEffect/onConnect.
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState<string>('');

  useEffect(() => {
    // --- Event Handlers ---
    const onConnect = () => {
      // 1. When the client connects, set the state to true
      setIsConnected(true);
      console.log('Socket Connected:', chatSocket.id); 
    };
    
    const onDisconnect = () => {
      // 2. When the client disconnects, set the state to false
      setIsConnected(false);
      console.log('Socket Disconnected');
    };

    // Handler for incoming messages from the server (including broadcasts)
    const onMessage = (msg: string) => {
      // Prepend "Other:" to distinguish messages sent by others
      setMessages((prev) => [...prev, `Other: ${msg}`]);
    };

    // --- Attach Listeners ---
    // 3. Check current status immediately after mount for scenarios where the socket connects instantly
    if (chatSocket.connected) {
        setIsConnected(true);
    }

    chatSocket.on('connect', onConnect);
    chatSocket.on('disconnect', onDisconnect);
    chatSocket.on('chat message', onMessage);

    // --- Cleanup ---
    return () => {
      chatSocket.off('connect', onConnect);
      chatSocket.off('disconnect', onDisconnect);
      chatSocket.off('chat message', onMessage);
    };
  }, []); // Empty dependency array ensures listeners are set up once

  // Handler for sending messages
  const sendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim() && isConnected) {
      // Emit the message to the server
      chatSocket.emit('chat message', input.trim());
      
      // Update local state immediately with the sent message
      setMessages((prev) => [...prev, `You: ${input.trim()}`]);
      
      // Clear the input field
      setInput('');
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg bg-white shadow-xl rounded-xl p-6 flex flex-col h-[80vh]">
        <h1 className="text-3xl font-extrabold text-indigo-700 mb-2">
          Real-Time Chat 💬
        </h1>
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-200">
          <p className="text-sm font-medium">Connection Status:</p>
          <span 
            className={`px-3 py-1 text-xs font-semibold rounded-full shadow-sm 
              ${isConnected 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
              }`}
          >
            {isConnected ? 'LIVE' : 'DISCONNECTED'}
          </span>
        </div>

        {/* Messages Display Area */}
        <div className="grow overflow-y-auto space-y-3 p-3 bg-gray-50 rounded-lg border border-gray-100 mb-4 custom-scrollbar">
          {messages.length === 0 ? (
            <p className="text-gray-500 text-center italic mt-10">
              No messages yet. Start typing to send a message to other connected clients!
            </p>
          ) : (
            messages.map((msg, index) => {
              const isUser = msg.startsWith('You:');
              return (
                <div 
                  key={index} 
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div 
                    className={`max-w-xs sm:max-w-md p-3 rounded-xl shadow-md transition-all duration-150 
                      ${isUser 
                        ? 'bg-indigo-600 text-white rounded-br-none' 
                        : 'bg-white text-gray-800 rounded-tl-none border border-gray-200'
                      }`}
                  >
                    {/* Display message content, removing the prefix */}
                    {isUser ? msg.substring(4) : msg.substring(6)}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={sendMessage} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder={isConnected ? "Type a message..." : "Connecting..."}
            disabled={!isConnected}
            className="grow p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-200 transition duration-150"
          />
          <button
            type="submit"
            disabled={!isConnected || !input.trim()}
            className="p-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-indigo-300 transition duration-150 shrink-0"
          >
            Send
          </button>
        </form>
      </div>
    
    </div>
  );
}