import React from "react";

function ChatMessage({ role, content, time }) {
  const isUser = role === "user";
  return (
    <div
      className={`flex flex-col mb-3 ${isUser ? "items-end" : "items-start"}`}
    >
      <div
        className={`px-4 py-2 rounded-2xl shadow-md max-w-xs animate-fadeIn ${
          isUser
            ? "bg-blue-500 text-white rounded-br-none"
            : "bg-gray-200 text-gray-900 rounded-bl-none"
        }`}
      >
        <p className="whitespace-pre-line">{content}</p>
      </div>
      <span className="text-xs text-gray-500 mt-1">{time}</span>
    </div>
  );
}

export default ChatMessage;
