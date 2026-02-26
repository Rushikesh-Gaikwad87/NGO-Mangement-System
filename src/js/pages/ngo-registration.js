import { renderNavbar } from '../components/navbar.js';
import { html, qs } from '../core/dom.js';
import { initRegistration } from '../modules/registration/index.js';

html(document.body, `<div class="page-shell" id="app-shell"></div>`);
const shell = qs('#app-shell');

shell.innerHTML = `${renderNavbar(window.location.pathname)}<main id="app-root"></main>`;
initRegistration(qs('#app-root'));
