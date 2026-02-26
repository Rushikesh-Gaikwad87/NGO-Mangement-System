import { renderNavbar } from '../components/navbar.js';
import { html, qs } from '../core/dom.js';
import { initDonation } from '../modules/donation/index.js';

const params = new URLSearchParams(window.location.search);
const selectedNgoId = params.get('ngo') || '';

html(document.body, `<div class="page-shell" id="app-shell"></div>`);
const shell = qs('#app-shell');

shell.innerHTML = `${renderNavbar(window.location.pathname)}<main id="app-root"></main>`;
initDonation(qs('#app-root'), selectedNgoId);
