import { getCurrentUser, logout } from '../api/auth';
import { getAllApartments } from '../api/apartments';
import { navigate } from '../router';
import type { Apartment } from '../types/models';

export function renderApartmentsPage(container: HTMLElement): void {
  container.innerHTML = `
    <header class="page-header">
      <h1>Квартиры</h1>
      <div>
        <span>${getCurrentUser() ?? ''}</span>
        <button id="logout-btn">Выйти</button>
      </div>
    </header>
    <table class="apartments-table">
      <thead>
        <tr><th>ID</th><th>Улица</th><th>Дом</th><th>Кв.</th><th>Площадь</th><th>Комнат</th><th>Цена</th></tr>
      </thead>
      <tbody id="apartments-body"><tr><td colspan="7">Загрузка…</td></tr></tbody>
    </table>
  `;

  const body = container.querySelector<HTMLTableSectionElement>('#apartments-body')!;
  container.querySelector('#logout-btn')?.addEventListener('click', async () => {
    await logout();
    navigate('/login');
  });

  getAllApartments()
    .then((apartments: Apartment[]) => {
      if (apartments.length === 0) {
        body.innerHTML = '<tr><td colspan="7">Пока пусто</td></tr>';
        return;
      }
      body.innerHTML = apartments
        .map(
          (a) => `
        <tr>
          <td>${a.id}</td>
          <td>${a.street?.name ?? '—'}</td>
          <td>${a.houseNumber}</td>
          <td>${a.apartmentNumber}</td>
          <td>${a.area}</td>
          <td>${a.rooms}</td>
          <td>${a.price}</td>
        </tr>`,
        )
        .join('');
    })
    .catch((e: unknown) => {
      body.innerHTML = `<tr><td colspan="7">${e instanceof Error ? e.message : 'Ошибка загрузки'}</td></tr>`;
    });
}
