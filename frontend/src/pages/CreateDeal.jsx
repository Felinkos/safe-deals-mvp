// frontend/src/pages/CreateDeal.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_BASE = "http://localhost:8000";

export default function CreateDeal() {
  const [form, setForm] = useState({
    seller_fio: "",
    seller_phone: "",
    avito_link: "",
    product: "",
    price: "",
  });
  const [commission, setCommission] = useState(0);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const handlePriceChange = (e) => {
    const price = parseFloat(e.target.value) || 0;
    setForm({ ...form, price: e.target.value });
    setCommission((price * 0.1).toFixed(2));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE}/deals/`, form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(`✅ Сделка создана! ID: ${res.data.id}`);
      navigate(`/deal/${res.data.id}`);
    } catch (err) {
      alert(err.response?.data?.detail || "Ошибка создания сделки");
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8 text-center">Создать безопасную сделку</h1>
      {/* ... остальной код формы без изменений ... */}
      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-3xl shadow-xl">
        {/* Все поля формы остаются точно такими же, как раньше */}
        <div>
          <label className="block text-sm font-medium mb-1">ФИО продавца</label>
          <input type="text" required value={form.seller_fio} onChange={(e) => setForm({ ...form, seller_fio: e.target.value })} className="w-full px-4 py-3 border rounded-2xl" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Телефон продавца</label>
          <input type="tel" required value={form.seller_phone} onChange={(e) => setForm({ ...form, seller_phone: e.target.value })} className="w-full px-4 py-3 border rounded-2xl" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Ссылка на Авито</label>
          <input type="url" required value={form.avito_link} onChange={(e) => setForm({ ...form, avito_link: e.target.value })} className="w-full px-4 py-3 border rounded-2xl" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Название товара</label>
          <input type="text" required value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} className="w-full px-4 py-3 border rounded-2xl" />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-1">Цена (₽)</label>
            <input type="number" required step="0.01" value={form.price} onChange={handlePriceChange} className="w-full px-4 py-3 border rounded-2xl" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Комиссия (10%)</label>
            <div className="px-4 py-3 bg-gray-100 rounded-2xl text-xl font-semibold">{commission} ₽</div>
          </div>
        </div>

        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-3xl text-lg font-semibold">
          Создать сделку
        </button>
      </form>
    </div>
  );
}