import { renderNavbar } from '../components/navbar.js';
import { html, qs } from '../core/dom.js';
import { initNGODetails } from '../modules/ngo-details/index.js';

const params = new URLSearchParams(window.location.search);
const ngoId = params.get('id');

html(document.body, `<div class="page-shell" id="app-shell"></div>`);
const shell = qs('#app-shell');

shell.innerHTML = `${renderNavbar(window.location.pathname)}<main id="app-root"></main>`;
initNGODetails(qs('#app-root'), ngoId);
