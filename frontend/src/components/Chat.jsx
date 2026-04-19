// frontend/src/components/Chat.jsx
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Send } from "lucide-react";

const API_BASE = "http://localhost:8000";

export default function Chat({ dealId }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const chatRef = useRef(null);

  const token = localStorage.getItem("token");

  const fetchMessages = async () => {
    try {
      const res = await axios.get(`${API_BASE}/deals/${dealId}/messages`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(res.data);
    } catch (err) {
      console.error("Ошибка загрузки сообщений", err);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 2500); // обновление каждые 2.5 сек
    return () => clearInterval(interval);
  }, [dealId]);

  useEffect(() => {
    chatRef.current?.scrollTo({
      top: chatRef.current.scrollHeight,
      behavior: "smooth"
    });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setLoading(true);
    try {
      await axios.post(
        `${API_BASE}/deals/${dealId}/messages`,
        { text: newMessage.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewMessage("");
      fetchMessages();
    } catch (err) {
      alert("Не удалось отправить сообщение");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-12 bg-white rounded-3xl shadow-xl border overflow-hidden">
      <div className="bg-gray-100 px-6 py-4 border-b font-semibold flex items-center gap-3">
         Чат сделки (поддержка)
      </div>

      <div 
        ref={chatRef}
        className="h-96 overflow-y-auto p-6 space-y-4 bg-gray-50"
      >
        {messages.length === 0 ? (
          <p className="text-center text-gray-400 py-12">
            Чат пока пуст. Напишите первое сообщение.
          </p>
        ) : (
          messages.map((msg) => {
            const isAdmin = msg.sender_username?.toLowerCase().includes("admin") || 
                           msg.sender_username === "admin123"; // можно расширить позже

            return (
              <div key={msg.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] px-4 py-3 rounded-2xl ${isAdmin 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-white border rounded-tl-none'}`}>
                  <div className="text-xs opacity-75 mb-1">
                    {msg.sender_username} {isAdmin && "👑"}
                  </div>
                  <div>{msg.text}</div>
                  <div className="text-[10px] opacity-60 mt-1 text-right">
                    {new Date(msg.created_at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={sendMessage} className="p-4 border-t bg-white flex gap-3">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Напишите сообщение..."
          className="flex-1 px-5 py-3 border rounded-3xl focus:outline-none focus:border-blue-600"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !newMessage.trim()}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white p-3.5 rounded-3xl transition"
        >
          <Send size={22} />
        </button>
      </form>
    </div>
  );
}