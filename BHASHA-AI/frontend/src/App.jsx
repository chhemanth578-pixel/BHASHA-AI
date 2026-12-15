
import { useState, useEffect, useRef } from "react";
import "./App.css";
import { sendMessage } from "./services/api";

function App() {
  const [language, setLanguage] = useState("english");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState({});

  const [chatData, setChatData] = useState(() => {
    try {
      const saved = localStorage.getItem("bhasha_conversations");

      if (saved) {
        return JSON.parse(saved);
      }

      const oldMessages = JSON.parse(
        localStorage.getItem("bhasha_chat_history") || "[]"
      );

      const firstChat = {
        id: `chat-${Date.now()}`,
        title: "My First Chat",
        messages: oldMessages,
      };

      return {
        conversations: [firstChat],
        activeChatId: firstChat.id,
      };
    } catch {
      const firstChat = {
        id: `chat-${Date.now()}`,
        title: "New Chat",
        messages: [],
      };

      return {
        conversations: [firstChat],
        activeChatId: firstChat.id,
      };
    }
  });
  const [searchQuery, setSearchQuery] = useState("");

  const bottomRef = useRef(null);
 

  const activeChat = chatData.conversations.find(
    (chat) => chat.id === chatData.activeChatId
  );

  const messages = activeChat?.messages || [];

  useEffect(() => {
    localStorage.setItem(
      "bhasha_conversations",
      JSON.stringify(chatData)
    );
  }, [chatData]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  function setMessages(updater) {
    setChatData((previous) => ({
      ...previous,
      conversations: previous.conversations.map((chat) => {
        if (chat.id !== previous.activeChatId) {
          return chat;
        }

        const updatedMessages =
          typeof updater === "function"
            ? updater(chat.messages)
            : updater;

        const firstUserMessage = updatedMessages.find(
          (item) => item.role === "user"
        );

        const title =
          firstUserMessage &&
          ["New Chat", "My First Chat"].includes(chat.title)
            ? firstUserMessage.text.slice(0, 50)
            : chat.title;

        return {
          ...chat,
          messages: updatedMessages,
          title,
        };
      }),
    }));
  }
const welcomeMessages = {
  english: "Hello! I'm BHASHA AI. How can I help you today?",

  hindi: "नमस्ते! मैं भाषा AI हूँ। आज मैं आपकी कैसे मदद कर सकता हूँ?",

  telugu: "నమస్కారం! నేను భాష AI. ఈరోజు మీకు ఎలా సహాయపడగలను?",

  tamil: "வணக்கம்! நான் BHASHA AI. இன்று உங்களுக்கு எப்படி உதவ முடியும்?",

  kannada: "ನಮಸ್ಕಾರ! ನಾನು BHASHA AI. ಇಂದು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",

  malayalam: "നമസ്കാരം! ഞാൻ BHASHA AI. ഇന്ന് നിങ്ങളെ എങ്ങനെ സഹായിക്കാം?",

  bengali: "নমস্কার! আমি BHASHA AI। আজ আপনাকে কীভাবে সাহায্য করতে পারি?",

  marathi: "नमस्कार! मी BHASHA AI आहे. आज मी तुम्हाला कशी मदत करू शकते?",

  gujarati: "નમસ્તે! હું BHASHA AI છું. આજે હું તમને કેવી રીતે મદદ કરી શકું?",

  punjabi: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ BHASHA AI ਹਾਂ। ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?"
};


  async function copyMessage(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setError("Unable to copy. Please try again.");
    }
  }

  async function handleSend() {
    const text = message.trim();

    if (!text || loading) return;

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        text,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    setMessage("");
    setLoading(true);
    setError("");

    try {
      const result = await sendMessage(text, language);

      await new Promise((resolve) => setTimeout(resolve, 700));

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: result.reply,
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function startNewChat() {
    const newChat = {
      id: `chat-${Date.now()}`,
      title: "New Chat",
      messages: [],
    };

    setChatData((previous) => ({
      ...previous,
      conversations: [
        newChat,
        ...previous.conversations,
      ],
      activeChatId: newChat.id,
    }));

    setMessage("");
    setError("");
    setFeedback({});
  }

  function openChat(chatId) {
    setChatData((previous) => ({
      ...previous,
      activeChatId: chatId,
    }));

    setMessage("");
    setError("");
    setFeedback({});
  }

  function togglePinChat(chatId) {
  setChatData((previous) => ({
    ...previous,
    conversations: previous.conversations.map((chat) =>
      chat.id === chatId
        ? { ...chat, pinned: !chat.pinned }
        : chat
    ),
  }));
}

function renameChat(chatId) {
  const chat = chatData.conversations.find(
    (item) => item.id === chatId
  );

  const newTitle = window.prompt(
    "Enter a new conversation name:",
    chat.title
  );

  if (!newTitle || !newTitle.trim()) return;

  setChatData((previous) => ({
    ...previous,
    conversations: previous.conversations.map((item) =>
      item.id === chatId
        ? { ...item, title: newTitle.trim() }
        : item
    ),
  }));
}


  function deleteChat(chatId) {
    setChatData((previous) => {
      const remaining = previous.conversations.filter(
        (chat) => chat.id !== chatId
      );

      if (remaining.length === 0) {
        const newChat = {
          id: `chat-${Date.now()}`,
          title: "New Chat",
          messages: [],
        };

        return {
          conversations: [newChat],
          activeChatId: newChat.id,
        };
      }

      return {
        ...previous,
        conversations: remaining,
        activeChatId:
          previous.activeChatId === chatId
            ? remaining[0].id
            : previous.activeChatId,
      };
    });

    setMessage("");
    setError("");
    setFeedback({});
  }

  function clearAllChats() {
  if (
    !window.confirm(
      "Are you sure you want to delete ALL conversations? This cannot be undone."
    )
  ) {
    return;
  }

  const newChat = {
    id: `chat-${Date.now()}`,
    title: "New Chat",
    messages: [],
  };

  setChatData({
    conversations: [newChat],
    activeChatId: newChat.id,
  });

  setSearchQuery("");
  setMessage("");
  setError("");
  setFeedback({});
}
  function clearChat() {
    setMessages([]);
    setError("");
    setFeedback({});
  }

  return (
    <div className="dashboard">

      {/* LEFT SIDEBAR */}
      <aside className="sidebar">

        <div className="sidebar-brand">
          <div className="brand-icon">भ</div>

          <div>
            <h2>BHASHA AI</h2>
            <span>AI for everyone</span>
          </div>
        </div>

        <button
          className="new-chat-button"
          onClick={startNewChat}
        >
          <span>＋</span> New Chat
        </button>

        <div className="sidebar-heading">
          YOUR CONVERSATIONS
        </div>
        
    
   <div className="history-search-wrapper"></div>
  <input
    type="text"
    className="history-search"
    placeholder="🔍 Search conversations..."
    value={searchQuery}
    onChange={(event) => setSearchQuery(event.target.value)}
  />

  {searchQuery && (
    <button
      className="clear-search"
      onClick={() => setSearchQuery("")}
    >
      ×
    </button>
  )}

        <div className="sidebar-history">
        {[...chatData.conversations]
  .sort((a, b) => Number(b.pinned) - Number(a.pinned))
  .filter((chat) =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase())
  )
  .map((chat) => (
            <div
              className={`sidebar-chat ${
                chatData.activeChatId === chat.id
                  ? "selected-chat"
                  : ""
              }`}
              key={chat.id}
            >
              <button
                className="chat-title-button"
                onClick={() => openChat(chat.id)}
                title={chat.title}
              >
                <span>💬</span>
                <span className="chat-title-text">
                  {chat.title}
                </span>
              </button>

     <button
  className="sidebar-pin"
  title={chat.pinned ? "Unpin conversation" : "Pin conversation"}
  onClick={() => togglePinChat(chat.id)}
>
  {chat.pinned ? "📌" : "📍"}
</button>

<button
  className="sidebar-rename"
  title="Rename conversation"
  onClick={() => renameChat(chat.id)}
>
  ✏️
</button>
              <button
                className="sidebar-delete"
                title="Delete conversation"
                onClick={() => {
                  if (window.confirm("Delete this conversation?")) {
                    deleteChat(chat.id);
                  }
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>

<button
  className="clear-all-button"
  onClick={clearAllChats}
>
  🗑️ Clear All Conversations
</button> 

        <div className="sidebar-footer">
          <div className="sidebar-footer-icon">भ</div>
          <div>
            <strong>BHASHA AI</strong>
            <span>Multilingual Assistant</span>
          </div>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-panel">

        <header className="main-header">
          <div>
            <h1>BHASHA AI</h1>
            <p>Your multilingual AI assistant</p>
          </div>

          <div className="online-indicator">
            <span></span> Online
          </div>
        </header>

        {/* LANGUAGE SELECTOR */}
        <section className="language-section">
          <h2>Choose your language</h2>

          <div className="language-buttons">
           
{[
  "english",
  "hindi",
  "telugu",
  "tamil",
  "kannada",
  "malayalam",
  "bengali",
  "marathi",
  "gujarati",
  "punjabi"
].map((lang) => (
  <button
    key={lang}
    className={language === lang ? "active" : ""}
    onClick={() => setLanguage(lang)}
  >
    {lang === "english" ? "🇬🇧 " : "🇮🇳 "}
    {lang.charAt(0).toUpperCase() + lang.slice(1)}
  </button>
))}
          </div>
        </section>

        {/* CHAT WINDOW */}
        <section className="chat-box">

          {messages.length === 0 && (
            <div className="welcome-message">
              <div className="welcome-logo">भ</div>

              <span className="welcome-label">
                YOUR AI ASSISTANT
              </span>

              <h2>Welcome to BHASHA AI!</h2>

              <p>{welcomeMessages[language]}</p>

              <div className="welcome-languages">
                English · हिंदी · తెలుగు
              </div>
            </div>
          )}

          {messages.map((item, index) => (
            <div
              key={index}
              className={`message ${item.role}`}
            >
              <p>{item.text}</p>

              <small className="message-time">
                {item.time}
              </small>

              {item.role === "assistant" && (
                <div className="message-actions">

                  <button
                    onClick={() => copyMessage(item.text)}
                  >
                    Copy
                  </button>

                  <button
                    className={
                      feedback[index] === "helpful"
                        ? "selected"
                        : ""
                    }
                    onClick={() =>
                      setFeedback((previous) => ({
                        ...previous,
                        [index]: "helpful",
                      }))
                    }
                  >
                    👍 Helpful
                  </button>

                  <button
                    className={
                      feedback[index] === "not-helpful"
                        ? "selected"
                        : ""
                    }
                    onClick={() =>
                      setFeedback((previous) => ({
                        ...previous,
                        [index]: "not-helpful",
                      }))
                    }
                  >
                    👎 Not Helpful
                  </button>

                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="typing-indicator">
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
              <span className="typing-text">
                BHASHA AI is typing...
              </span>
            </div>
          )}

          {error && (
            <p className="error-message">{error}</p>
          )}

          <div ref={bottomRef}></div>

        </section>

        {/* MESSAGE INPUT */}
        <section className="input-section">

          <input
            type="text"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleSend();
              }
            }}
            placeholder="Message BHASHA AI..."
            disabled={loading}
          />

          <button
            onClick={handleSend}
            disabled={loading || !message.trim()}
          >
            {loading ? "..." : "➤"}
          </button>

        </section>

        <div className="input-footer">
          BHASHA AI can make mistakes. Check important information.
        </div>

        <button
          className="clear-button"
          onClick={clearChat}
        >
          Clear Current Chat
        </button>

      </main>
    </div>
  );
}

export default App;
