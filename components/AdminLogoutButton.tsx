'use client';

export function AdminLogoutButton() {
  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.reload();
  }

  return (
    <button className="button secondary" type="button" onClick={logout}>
      Выйти
    </button>
  );
}
