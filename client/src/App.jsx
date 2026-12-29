import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { request } from './utils/api.js';
import { getUser, saveUser } from './utils/user.js';
import LoginPage from './pages/LoginPage.jsx';
import BoardsPage from './pages/BoardsPage.jsx';
import BoardPage from './pages/BoardPage.jsx';

export default function App() {
  const [user, setUser] = useState(getUser);
  const [isChangingName, setIsChangingName] = useState(false);

  async function handleLogin(name) {
    const newUser = saveUser(name);
    await request('PUT', '/user', newUser).catch(() => {});
    setUser(newUser);
    setIsChangingName(false);
  }

  if (!user || isChangingName) return <LoginPage nickname={user?.name} onLogin={handleLogin} />;

  return (
    <Routes>
      <Route path="/" element={<BoardsPage user={user} onChangeName={() => setIsChangingName(true)} />} />
      <Route path="/board/:boardId" element={<BoardPage user={user} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
