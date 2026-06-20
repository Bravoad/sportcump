import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sport Camps — агрегатор спортивных лагерей',
  description: 'Поиск спортивных лагерей по городу, направлению и возрасту.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>
        {children}
      </body>
    </html>
  );
}
