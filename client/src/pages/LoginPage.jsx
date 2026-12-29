import { useState } from 'react';
import { Button, Input } from 'antd';
import { ArrowRight } from 'lucide-react';

export default function LoginPage({ nickname = '', onLogin }) {
  const [name, setName] = useState(nickname);

  function handleSubmit(event) {
    event.preventDefault();
    if (name.trim()) onLogin(name.trim());
  }

  return (
    <main className="login">
      <section className="login-form">
        <form onSubmit={handleSubmit}>
          <label htmlFor="nickname">Your nickname</label>
          <Input id="nickname" size="large" autoFocus maxLength={24} autoComplete="nickname" value={name}
            onChange={(event) => setName(event.target.value)} />
          <Button type="primary" size="large" htmlType="submit" disabled={!name.trim()} icon={<ArrowRight size={18} />}
            iconPlacement="end">
            Open boards
          </Button>
        </form>
        <small>No registration. Your nickname is shown on the boards you create.</small>
      </section>
    </main>
  );
}
