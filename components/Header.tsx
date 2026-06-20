import Link from 'next/link';

export function Header() {
  return (
    <header className="header">
      <div className="container header-inner">
        <Link href="/" className="logo" aria-label="Sport Camps на главную">
          Sport Camps
        </Link>
        <nav className="nav" aria-label="Основная навигация">
          <Link href="/#catalog">Каталог</Link>
          <Link href="/admin">Админка</Link>
        </nav>
      </div>
    </header>
  );
}
