import { getCurrentUser, logout } from '../api/auth';
import { getAllApartments, createApartment, updateApartment, deleteApartment } from '../api/apartments';
import { getStreets } from '../api/streets';
import { navigate } from '../router';
import type { Apartment, CreateApartmentPayload, Street } from '../types/models';

interface EditingState {
  apartment: Apartment | null;
}

const editing: EditingState = { apartment: null };

export function renderApartmentsPage(container: HTMLElement): void {
  container.innerHTML = `
    <header class="page-header">
      <h1>Квартиры</h1>
      <div>
        <span>${getCurrentUser() ?? ''}</span>
        <button id="logout-btn">Выйти</button>
      </div>
    </header>
    <button id="add-btn" class="primary-btn">Добавить квартиру</button>
    <div id="form-container"></div>
    <table class="apartments-table">
      <thead>
        <tr><th>ID</th><th>Улица</th><th>Дом</th><th>Кв.</th><th>Площадь</th><th>Комнат</th><th>Цена</th><th></th></tr>
      </thead>
      <tbody id="apartments-body"><tr><td colspan="8">Загрузка…</td></tr></tbody>
    </table>
  `;

  const body = container.querySelector<HTMLTableSectionElement>('#apartments-body')!;
  const formContainer = container.querySelector<HTMLDivElement>('#form-container')!;

  container.querySelector('#logout-btn')?.addEventListener('click', async () => {
    await logout();
    navigate('/login');
  });

  function hideForm(): void {
    formContainer.innerHTML = '';
    editing.apartment = null;
  }

  async function renderForm(apartment: Apartment | null): Promise<void> {
    editing.apartment = apartment;
    formContainer.innerHTML = '<p>Загрузка справочника улиц…</p>';

    let streets: Street[] = [];
    try {
      streets = await getStreets();
    } catch {
      formContainer.innerHTML = '<p class="error">Не удалось загрузить список улиц</p>';
      return;
    }

    formContainer.innerHTML = `
      <form id="apartment-form" class="apartment-form">
        <h2>${apartment === null ? 'Новая квартира' : `Редактирование №${apartment.id}`}</h2>
        <label>Улица
          <select id="f-street-id" required>
            ${streets
              .map(
                (s) =>
                  `<option value="${s.id}" ${apartment !== null && s.id === apartment.streetId ? 'selected' : ''}>${s.name}</option>`,
              )
              .join('')}
          </select>
        </label>
        <label>Дом <input id="f-house" value="${apartment?.houseNumber ?? ''}" required /></label>
        <label>Квартира <input id="f-apartment" value="${apartment?.apartmentNumber ?? ''}" required /></label>
        <label>Площадь <input id="f-area" type="number" step="0.01" value="${apartment?.area ?? ''}" required /></label>
        <label>Комнат <input id="f-rooms" type="number" value="${apartment?.rooms ?? 1}" required /></label>
        <label>Цена <input id="f-price" type="number" value="${apartment?.price ?? ''}" required /></label>
        <p id="form-error" class="error" hidden></p>
        <button type="submit">Сохранить</button>
        <button type="button" id="cancel-btn">Отмена</button>
      </form>
    `;

    formContainer.querySelector('#cancel-btn')?.addEventListener('click', hideForm);

    formContainer.querySelector('#apartment-form')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const error = formContainer.querySelector<HTMLParagraphElement>('#form-error')!;
      const payload: CreateApartmentPayload = {
        streetId: Number((formContainer.querySelector('#f-street-id') as HTMLSelectElement).value),
        houseNumber: (formContainer.querySelector('#f-house') as HTMLInputElement).value,
        apartmentNumber: (formContainer.querySelector('#f-apartment') as HTMLInputElement).value,
        area: Number((formContainer.querySelector('#f-area') as HTMLInputElement).value),
        rooms: Number((formContainer.querySelector('#f-rooms') as HTMLInputElement).value),
        price: Number((formContainer.querySelector('#f-price') as HTMLInputElement).value),
      };
      try {
        if (editing.apartment === null) {
          await createApartment(payload);
        } else {
          await updateApartment(editing.apartment.id, payload);
        }
        hideForm();
        await loadTable();
      } catch (e: unknown) {
        error.textContent = e instanceof Error ? e.message : 'Ошибка сохранения';
        error.hidden = false;
      }
    });
  }

  async function loadTable(): Promise<void> {
    body.innerHTML = '<tr><td colspan="8">Загрузка…</td></tr>';
    try {
      const apartments: Apartment[] = await getAllApartments();
      if (apartments.length === 0) {
        body.innerHTML = '<tr><td colspan="8">Пока пусто</td></tr>';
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
          <td>
            <button data-edit="${a.id}">Изм.</button>
            <button data-delete="${a.id}">Удал.</button>
          </td>
        </tr>`,
        )
        .join('');

      body.querySelectorAll<HTMLButtonElement>('[data-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const found = apartments.find((a) => a.id === Number(btn.dataset.edit)) ?? null;
          void renderForm(found);
        });
      });
      body.querySelectorAll<HTMLButtonElement>('[data-delete]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!window.confirm('Удалить эту квартиру?')) return;
          try {
            await deleteApartment(Number(btn.dataset.delete));
            await loadTable();
          } catch (e: unknown) {
            body.innerHTML = `<tr><td colspan="8">${e instanceof Error ? e.message : 'Ошибка удаления'}</td></tr>`;
          }
        });
      });
    } catch (e: unknown) {
      body.innerHTML = `<tr><td colspan="8">${e instanceof Error ? e.message : 'Ошибка загрузки'}</td></tr>`;
    }
  }

  container.querySelector('#add-btn')?.addEventListener('click', () => {
    void renderForm(null);
  });

  loadTable();
}
