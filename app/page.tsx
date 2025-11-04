"use client";

import { useState, useEffect, FormEvent } from "react";
import ReactMarkdown from "react-markdown";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
}

export default function Home() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>("");

  // ✅ Load all chats from localStorage
  useEffect(() => {
    const storedChats = localStorage.getItem("chatSessions");
    if (storedChats) {
      const parsedChats: Chat[] = JSON.parse(storedChats);
      setChats(parsedChats);
      if (parsedChats.length > 0) setActiveChatId(parsedChats[0].id);
    }
  }, []);

  // ✅ Save all chats whenever they change
  useEffect(() => {
    localStorage.setItem("chatSessions", JSON.stringify(chats));
  }, [chats]);

  const activeChat = chats.find((chat) => chat.id === activeChatId);

  // 🟢 Create a new chat
  const handleNewChat = () => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: `New Chat ${chats.length + 1}`,
      messages: [],
      createdAt: new Date().toISOString(),
    };
    const updatedChats = [newChat, ...chats];
    setChats(updatedChats);
    setActiveChatId(newChat.id);
  };

  // 🟢 Handle sending message
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !activeChat) return;

    const updatedChats = chats.map((chat) =>
      chat.id === activeChat.id
        ? { ...chat, messages: [...chat.messages, { role: "user", content: prompt } as Message] }
        : chat
    );
    setChats(updatedChats);
    const userPrompt = prompt;
    setPrompt("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: userPrompt }),
      });
      const data = await res.json();
      const reply = data.message || "No response received.";
      setChats((prevChats) =>
        prevChats.map((chat) =>
          chat.id === activeChat.id
            ? {
                ...chat,
                messages: [...chat.messages, { role: "assistant", content: reply } as Message],
                title:
                  chat.messages.length > 0
                    ? chat.messages?.[0]?.content?.slice(0, 30) + "..."
                    : chat.title,
              }
            : chat
        )
      );
    } catch (error) {
      console.error("Error fetching response:", error);
    }
  };

  console.log(prompt, "prompt");

  console.log(chats, "chats")

  return (
    <main className="flex min-h-screen bg-gray-50">
      {/* 🧭 Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 p-4 flex flex-col">
        <button
          onClick={handleNewChat}
          className="bg-blue-500 text-white rounded-lg py-2 mb-4 hover:bg-blue-600 transition cursor-pointer"
        >
          + New Chat
        </button>

        <div className="flex-1 overflow-y-auto space-y-2">
          {chats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => setActiveChatId(chat.id)}
              className={`p-2 rounded-lg cursor-pointer truncate ${
                activeChatId === chat.id
                  ? "bg-blue-100 font-semibold text-gray-900"
                  : "hover:bg-gray-100 text-gray-500"
              }`}
            >
              {chat.title}
            </div>
          ))}
        </div>
      </aside>

      {/* 💬 Chat Window */}
      <section className="flex-1 flex flex-col items-center justify-between p-6">
        {activeChat ? (
          <div className="w-full max-w-2xl flex flex-col flex-1">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4 bg-white rounded-xl shadow p-4">
              {activeChat.messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl ${
                    msg.role === "user"
                      ? "bg-blue-100 self-end text-right text-black"
                      : "bg-gray-100 self-start text-left text-black"
                  }`}
                >
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex space-x-2">
              <input
                type="text"
                className="flex-1 border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-400 text-black"
                placeholder="Ask something..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              <button
                type="submit"
                className="bg-blue-500 text-white rounded-xl px-6 py-2 font-medium hover:bg-blue-600 transition cursor-pointer"
              >
                Send
              </button>
            </form>
          </div>
        ) : (
          <div className="text-gray-500 mt-20 text-lg">Select or start a new chat</div>
        )}
      </section>
    </main>
  );
}
