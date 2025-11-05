"use client";

import { useState, useEffect, FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import { FiPlus, FiMenu } from "react-icons/fi"; // Icons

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
  const [drawerOpen, setDrawerOpen] = useState<boolean>(true);
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // ✅ Load chats + theme
  useEffect(() => {
    const storedChats = localStorage.getItem("chatSessions");
    const storedTheme = localStorage.getItem("theme");
    if (storedChats) {
      const parsedChats: Chat[] = JSON.parse(storedChats);
      setChats(parsedChats);
      if (parsedChats.length > 0) setActiveChatId(parsedChats[0].id);
    }
    if (storedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  // ✅ Persist chats & theme
  useEffect(() => {
    localStorage.setItem("chatSessions", JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem("theme", darkMode ? "dark" : "light");
    if (darkMode) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [darkMode]);

  const activeChat = chats.find((chat) => chat.id === activeChatId);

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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !activeChat) return;

    const userMessage: Message = { role: "user", content: prompt };
    const updatedChats = chats.map((chat) =>
      chat.id === activeChat.id
        ? { ...chat, messages: [...chat.messages, userMessage] }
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
      const assistantMessage: Message = { role: "assistant", content: reply };

      setChats((prevChats) =>
        prevChats.map((chat) =>
          chat.id === activeChat.id
            ? {
                ...chat,
                messages: [...chat.messages, assistantMessage],
                title:
                  chat.messages.length > 0
                    ? chat.messages?.[0]?.content.slice(0, 25) + "..."
                    : chat.title,
              }
            : chat
        )
      );
    } catch (error) {
      console.error("Error fetching chat response:", error);
    }
  };

  return (
    <main
      className={`flex min-h-screen transition-colors duration-300 ${
        darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
      }`}
    >
      {/* 🌙 Theme Toggle (Top Right) */}
      <button
        onClick={() => setDarkMode(!darkMode)}
        className="absolute top-4 right-4 bg-gray-200 dark:bg-gray-700 rounded-full p-2 text-sm"
      >
        {darkMode ? "🌞" : "🌙"}
      </button>

      {/* 🧭 Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full border-r border-gray-200 dark:border-gray-700 transition-all duration-300 ${
          drawerOpen ? "w-64" : "w-20"
        } ${darkMode ? "bg-gray-800" : "bg-white"} flex flex-col p-4`}
      >
        {/* 📁 Sidebar Header */}
        <div className="flex items-center justify-between mb-6">
          {drawerOpen && <h2 className="text-lg font-semibold">Chats</h2>}
          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="text-gray-600 dark:text-gray-300 hover:text-blue-400 transition"
          >
            <FiMenu size={22} />
          </button>
        </div>

        {/* ➕ New Chat Button */}
        <button
          onClick={handleNewChat}
          className={`flex items-center justify-center gap-2 bg-blue-500 text-white rounded-lg py-2 mb-4 hover:bg-blue-600 transition ${
            drawerOpen ? "px-3" : "px-0"
          }`}
        >
          <FiPlus size={18} />
          {drawerOpen && "New Chat"}
        </button>

        {/* 🕘 Chat List */}
        <div className="flex-1 overflow-y-auto space-y-2">
          {chats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => setActiveChatId(chat.id)}
              className={`p-2 rounded-lg cursor-pointer ${
                activeChatId === chat.id
                  ? "bg-blue-100 dark:bg-blue-900 font-semibold"
                  : "hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              {drawerOpen ? chat.title : "💬"}
            </div>
          ))}
        </div>
      </aside>

      {/* 💬 Chat Window */}
      <section
        className={`flex-1 flex flex-col items-center justify-between p-6 transition-all duration-300 ${
          drawerOpen ? "ml-64" : "ml-20"
        }`}
      >
        {activeChat ? (
          <div className="w-full max-w-2xl flex flex-col flex-1">
            <div
              className={`flex-1 overflow-y-auto space-y-4 mb-4 rounded-xl shadow p-4 ${
                darkMode ? "bg-gray-800" : "bg-white"
              }`}
            >
              {activeChat.messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl ${
                    msg.role === "user"
                      ? "bg-blue-500 text-white self-end text-right"
                      : darkMode
                      ? "bg-gray-700 text-gray-100"
                      : "bg-gray-100 text-gray-900"
                  }`}
                >
                  <div className="break-words overflow-hidden whitespace-pre-wrap max-w-full">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex space-x-2">
              <input
                type="text"
                className={`flex-1 border rounded-xl p-3 focus:outline-none focus:ring-2 ${
                  darkMode
                    ? "border-gray-600 bg-gray-800 focus:ring-blue-400 text-white"
                    : "border-gray-300 bg-white focus:ring-blue-400"
                }`}
                placeholder="Ask something..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              <button
                type="submit"
                className="bg-blue-500 text-white rounded-xl px-6 py-2 font-medium hover:bg-blue-600 transition"
              >
                Send
              </button>
            </form>
          </div>
        ) : (
          <div className="text-gray-400 mt-20 text-lg">
            Select or start a new chat
          </div>
        )}
      </section>
    </main>
  );
}
