import { login } from '../api/auth';
import { navigate } from '../router';

export function renderLoginPage(container: HTMLElement): void {
  container.innerHTML = `
    <form id="login-form" class="login-form">
      <h1>Вход</h1>
      <label>Логин <input id="login-username" required /></label>
      <label>Пароль <input id="login-password" type="password" required /></label>
      <p id="login-error" class="error" hidden></p>
      <button type="submit">Войти</button>
    </form>
  `;

  const form = container.querySelector<HTMLFormElement>('#login-form')!;
  const error = container.querySelector<HTMLParagraphElement>('#login-error')!;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const username = (container.querySelector('#login-username') as HTMLInputElement).value;
    const password = (container.querySelector('#login-password') as HTMLInputElement).value;
    try {
      await login(username, password);
      navigate('/apartments');
    } catch (e: unknown) {
      error.textContent = e instanceof Error ? e.message : 'Ошибка входа';
      error.hidden = false;
    }
  });
}
