import { useEffect, useRef, useState } from "react";
import ChatMessage from "./components/ChatMessage";

function App() {
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem("messages");
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 1,
            role: "assistant",
            content: "سلام! من یک مترجم ساده هستم. متنی وارد کن.",
            time: new Date().toLocaleTimeString(),
          },
        ];
  });

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
    localStorage.setItem("messages", JSON.stringify(messages));
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = {
      id: Date.now(),
      role: "user",
      content: input,
      time: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    const reply = await fetchGptResponse(userMsg.content);

    const botMsg = {
      id: Date.now() + 1,
      role: "assistant",
      content: reply,
      time: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, botMsg]);
    setIsLoading(false);
    setInput("");
  };

  const fetchGptResponse = async (input) => {
    try {
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.REACT_APP_API_KEY}`,
          },
          body: JSON.stringify({
            model: "meta-llama/llama-4-maverick-17b-128e-instruct",
            messages: [
              {
                role: "system",
                content:
                  "You are a translation assistant. Your ONLY task is to translate text between English and Persian. Do not answer questions, do not explain, just translate. Always output only the translated text without any extra words.",
              },
              {
                role: "user",
                content: input,
              },
            ],
            temperature: 0.3,
          }),
        }
      );
      const data = await response.json();
      return data.choices[0].message.content.trim();
    } catch (error) {
      console.error(error);
      return "مشکلی در ترجمه رخ داد!";
    }
  };

  return (
    <div className="bg-gray-100 h-screen flex flex-col">
      {/* هدر */}
      <header className="bg-blue-600 text-white text-center py-4 shadow-md">
        <h1 className="text-2xl font-bold">🗣️ مترجم هوشمند GPT</h1>
        <p className="text-sm opacity-80">انگلیسی ↔ فارسی</p>
      </header>

      {/* بخش گفتگو */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.map((m) => (
          <ChatMessage
            key={m.id}
            role={m.role}
            content={m.content}
            time={m.time}
          />
        ))}

        {isLoading && (
          <div className="bg-gray-200 text-gray-700 px-4 py-2 rounded-xl w-fit mb-2 animate-pulse">
            در حال ترجمه...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* فرم ورودی */}
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg p-3 flex gap-2 border-t"
      >
        <textarea
          className="flex-1 border rounded-lg p-2 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={2}
          placeholder="متن خود را وارد کنید..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition disabled:opacity-50"
          disabled={isLoading}
        >
          ارسال
        </button>
      </form>
    </div>
  );
}

export default App;
