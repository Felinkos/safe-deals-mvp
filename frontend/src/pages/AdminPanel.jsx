// frontend/src/pages/AdminPanel.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { MessageCircle } from "lucide-react";

const API_BASE = "http://localhost:8000";

const statusOptions = [
  "CREATED", "CONFIRMED", "PAID", "SHIPPED", 
  "RECEIVED", "BY_RECEIVER_OK", "PAYOUT_OK", 
  "COMPLETED", "DISPUTE"
];

export default function AdminPanel() {
  const [deals, setDeals] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const fetchDeals = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE}/deals/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDeals(res.data);
      setError("");
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        setError("Нет прав доступа. Только администратор может видеть эту страницу.");
      } else {
        setError("Не удалось загрузить сделки");
      }
    }
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  const changeStatus = async (id, newStatus) => {
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`${API_BASE}/deals/${id}/status`, 
        { status: newStatus }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchDeals();
    } catch (err) {
      alert("Не удалось изменить статус");
    }
  };

  const openChat = (dealId) => {
    navigate(`/deal/${dealId}`);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Админ-панель — все сделки</h1>
        <button 
          onClick={fetchDeals}
          className="px-6 py-3 bg-gray-200 hover:bg-gray-300 rounded-2xl text-sm font-medium flex items-center gap-2"
        >
          Обновить список
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-2xl mb-6">
          {error}
        </div>
      )}

      <div className="bg-white rounded-3xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 text-left">ID сделки</th>
              <th className="p-4 text-left">Статус</th>
              <th className="p-4 text-left">Продавец</th>
              <th className="p-4 text-left">Товар</th>
              <th className="p-4 text-left">Цена</th>
              <th className="p-4 text-center">Действия</th>
              <th className="p-4 text-center">Чат</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {deals.length === 0 ? (
              <tr>
                <td colSpan="7" className="p-12 text-center text-gray-500">
                  Пока нет созданных сделок
                </td>
              </tr>
            ) : (
              deals.map((deal) => (
                <tr key={deal.id} className="hover:bg-gray-50">
                  <td className="p-4 font-mono text-xs">{deal.id.slice(0, 8)}...</td>
                  <td className="p-4">
                    <span className="px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-700 font-medium">
                      {deal.status}
                    </span>
                  </td>
                  <td className="p-4">{deal.seller_fio}</td>
                  <td className="p-4">{deal.product}</td>
                  <td className="p-4 font-medium">{deal.price} ₽</td>

                  {/* Смена статуса */}
                  <td className="p-4">
                    <select
                      value={deal.status}
                      onChange={(e) => changeStatus(deal.id, e.target.value)}
                      className="border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-blue-600"
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* Кнопка чата */}
                  <td className="p-4 text-center">
                    <button
                      onClick={() => openChat(deal.id)}
                      className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-2xl text-sm font-medium transition"
                    >
                      <MessageCircle size={18} />
                      Открыть чат
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}