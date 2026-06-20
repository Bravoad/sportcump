import { AdminCampForm } from '@/components/AdminCampForm';
import { AdminCampRow } from '@/components/AdminCampRow';
import { AdminLeadStatusSelect } from '@/components/AdminLeadStatusSelect';
import { AdminLoginForm } from '@/components/AdminLoginForm';
import { AdminLogoutButton } from '@/components/AdminLogoutButton';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { getCurrentUserRole, roleLabels } from '@/lib/auth';
import { listCamps } from '@/lib/repositories/camp-repository';
import { listLeads } from '@/lib/repositories/lead-repository';

export const metadata = {
  title: 'Админка — Sport Camps'
};

export default async function AdminPage() {
  const role = await getCurrentUserRole();

  if (!role) {
    return (
      <>
        <Header />
        <main className="container admin-layout">
          <AdminLoginForm />
        </main>
        <Footer />
      </>
    );
  }

  const canManageLeads = role === 'admin' || role === 'manager';
  const [camps, leads] = await Promise.all([listCamps({}, true), canManageLeads ? listLeads() : Promise.resolve([])]);

  return (
    <>
      <Header />
      <main className="container admin-layout">
        <div className="panel stack">
          <div className="header-inner" style={{ padding: 0 }}>
            <div>
              <h1 className="section-title">Админ-панель</h1>
              <p className="muted">Управление лагерями и заявками. Роль: {roleLabels[role]}.</p>
            </div>
            <AdminLogoutButton />
          </div>
        </div>

        <AdminCampForm />

        <section className="panel stack" aria-labelledby="camps-title">
          <h2 id="camps-title" className="section-title">Лагеря</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Название</th>
                  <th>Город</th>
                  <th>Направление</th>
                  <th>Цена</th>
                  <th>Статус</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {camps.map((camp) => (
                  <AdminCampRow key={camp.id} camp={camp} />
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {canManageLeads && (
          <section className="panel stack" aria-labelledby="leads-title">
            <h2 id="leads-title" className="section-title">Заявки</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Дата</th>
                    <th>Имя</th>
                    <th>Телефон</th>
                    <th>Email</th>
                    <th>Статус</th>
                    <th>Комментарий</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.length > 0 ? (
                    leads.map((lead) => (
                      <tr key={lead.id}>
                        <td>{new Date(lead.createdAt).toLocaleString('ru-RU')}</td>
                        <td>{lead.name}</td>
                        <td>{lead.phone}</td>
                        <td>{lead.email || '—'}</td>
                        <td>
                          <AdminLeadStatusSelect leadId={lead.id} status={lead.status} />
                        </td>
                        <td>{lead.comment || '—'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6}>Заявок пока нет.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
