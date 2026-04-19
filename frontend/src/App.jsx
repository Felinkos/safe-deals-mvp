// frontend/src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import CreateDeal from "./pages/CreateDeal";
import ViewDeal from "./pages/ViewDeal";
import AdminPanel from "./pages/AdminPanel";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (token) {
      // Можно добавить запрос текущего пользователя, но для MVP пока просто храним token
      setUser({ token });
    }
  }, [token]);

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-blue-600">SafeDeal</h1>
            <div className="flex gap-4 items-center">
              {token ? (
                <>
                  <a href="/create" className="text-sm font-medium">Создать сделку</a>
                  <a href="/admin" className="text-sm font-medium">Админка</a>
                  <button
                    onClick={logout}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    Выйти
                  </button>
                </>
              ) : (
                <>
                  <a href="/login" className="text-sm font-medium">Войти</a>
                  <a href="/register" className="text-sm font-medium">Регистрация</a>
                </>
              )}
            </div>
          </div>
        </nav>

        <Routes>
          <Route path="/login" element={<Login setToken={setToken} />} />
          <Route path="/register" element={<Register setToken={setToken} />} />
          
          <Route 
            path="/" 
            element={token ? <CreateDeal /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/create" 
            element={token ? <CreateDeal /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/deal/:id" 
            element={token ? <ViewDeal /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin" 
            element={token ? <AdminPanel /> : <Navigate to="/login" />} 
          />

          <Route path="*" element={<Navigate to={token ? "/" : "/login"} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;