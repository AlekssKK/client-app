import { isAuthenticated } from './api/auth';
import { renderLoginPage } from './pages/login';
import { renderApartmentsPage } from './pages/apartments';

const routes: Record<string, (container: HTMLElement) => void> = {
  '/login': renderLoginPage,
  '/apartments': renderApartmentsPage,
};

export function navigate(hash: string): void {
  window.location.hash = hash;
}

export function initRouter(container: HTMLElement): void {
  function applyRoute(): void {
    const hash = window.location.hash || '#/login';
    const path = hash.slice(1);

    if (!isAuthenticated() && path !== '/login') {
      navigate('/login');
      return;
    }

    const render = routes[path] ?? renderLoginPage;
    container.innerHTML = '';
    render(container);
  }

  window.addEventListener('hashchange', applyRoute);
  applyRoute();
}
