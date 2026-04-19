// frontend/src/pages/ViewDeal.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Stepper from "../components/Stepper";
import Chat from "../components/Chat";

const API_BASE = "http://localhost:8000";

export default function ViewDeal() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(null);

  const token = localStorage.getItem("token");

  const fetchDeal = async () => {
    try {
      const res = await axios.get(`${API_BASE}/deals/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDeal(res.data);
    } catch (err) {
      alert("Сделка не найдена или доступ запрещён");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  // Получаем ID текущего пользователя из токена (простой способ)
  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setCurrentUserId(payload.sub); // username хранится в sub
      } catch (e) {
        console.error("Не удалось прочитать токен");
      }
    }
  }, [token]);

  useEffect(() => {
    fetchDeal();
  }, [id]);

  const isSeller = deal && currentUserId && deal.seller_id === currentUserId; // сравниваем username
  const isBuyer = deal && deal.buyer_id && deal.buyer_id === currentUserId;

  const confirmParticipation = async () => {
    try {
      await axios.post(`${API_BASE}/deals/${id}/confirm`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Вы подтвердили участие!");
      fetchDeal();
    } catch (err) {
      alert(err.response?.data?.detail || "Ошибка подтверждения участия");
    }
  };

  const markAsShipped = async () => {
    try {
      await axios.patch(`${API_BASE}/deals/${id}/status`, 
        { status: "SHIPPED" }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Товар отмечен как отправленный");
      fetchDeal();
    } catch (err) {
      alert("Не удалось изменить статус");
    }
  };

  if (loading) return <div className="text-center py-20 text-xl">Загрузка сделки...</div>;
  if (!deal) return <div className="text-center py-20 text-red-500">Сделка не найдена</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-3xl shadow-xl p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold">Сделка #{deal.id.slice(0, 8)}</h1>
            <p className="text-gray-500">Создано: {new Date(deal.created_at).toLocaleString("ru-RU")}</p>
          </div>
          <span className="px-5 py-2 bg-blue-100 text-blue-700 rounded-2xl font-semibold">
            {deal.status}
          </span>
        </div>

        <Stepper currentStatus={deal.status} />

        {/* Информация о сделке */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
          <div><span className="font-medium">Продавец:</span> {deal.seller_fio}</div>
          <div><span className="font-medium">Телефон:</span> {deal.seller_phone}</div>
          <div><span className="font-medium">Товар:</span> {deal.product}</div>
          <div><span className="font-medium">Цена:</span> {deal.price} ₽</div>
          <div><span className="font-medium">Комиссия:</span> {deal.commission} ₽</div>
          <div>
            <span className="font-medium">Авито:</span>{" "}
            <a href={deal.avito_link} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
              открыть ссылку
            </a>
          </div>
        </div>

        {/* Действия */}
        <div className="mt-12 flex flex-wrap gap-4">
          {/* Покупатель подтверждает участие */}
          {deal.status === "CREATED" && !isSeller && (
            <button
              onClick={confirmParticipation}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-4 rounded-3xl text-lg font-semibold transition"
            >
               Подтвердить участие в сделке
            </button>
          )}

          {/* Продавец отправляет товар */}
          {(deal.status === "CONFIRMED" || deal.status === "PAID") && isSeller && (
            <button
              onClick={markAsShipped}
              className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-4 rounded-3xl text-lg font-semibold transition"
            >
               Я отправил товар (SHIPPED)
            </button>
          )}
        </div>

        {/* Чат */}
        <Chat dealId={id} />
      </div>
    </div>
  );
}