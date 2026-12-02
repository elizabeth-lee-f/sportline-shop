import { useState } from "react";

export function LoginView({ users, onLogin, onGuest }) {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const foundUser = users.find(
      (u) => u.login === login.trim() && u.password === password
    );

    if (!foundUser) {
      setError("Неверный логин или пароль");
      return;
    }

    onLogin(foundUser);
  }

  return (
    <div className="login-box">
      <h2>Вход в систему</h2>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Логин</label>
          <input
            type="text"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label>Пароль</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error && <p className="error-text">{error}</p>}
        <div className="login-actions">
          <button type="submit">Войти</button>
          <button type="button" className="btn-secondary" onClick={onGuest}>
            Продолжить как гость
          </button>
        </div>
      </form>
    </div>
  );
}
