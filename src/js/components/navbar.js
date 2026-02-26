const navItems = [
  { href: '/index.html', label: 'Discover' },
  { href: '/pages/ngo-registration.html', label: 'Register NGO' },
  { href: '/pages/donation.html', label: 'Donate' },
  { href: '/pages/volunteer.html', label: 'Volunteer' },
  { href: '/pages/admin-login.html', label: 'Admin' }
];

function normalize(pathname) {
  return pathname.replace(/\\/g, '/').toLowerCase();
}

export function renderNavbar(pathname) {
  const current = normalize(pathname === '/' ? '/index.html' : pathname);

  const links = navItems
    .map((item) => {
      const active = current.endsWith(item.href.toLowerCase()) ? 'active' : '';
      return `<a class="nav__link ${active}" href="${item.href}">${item.label}</a>`;
    })
    .join('');

  return `
    <header class="topbar">
      <div class="container topbar__inner">
        <a href="/index.html" class="brand">NGO Nexus</a>
        <nav class="nav">${links}</nav>
      </div>
    </header>
  `;
}
