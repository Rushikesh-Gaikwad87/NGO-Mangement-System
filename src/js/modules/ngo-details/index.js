import { html } from '../../core/dom.js';
import { ngos } from '../../data/mockData.js';
import { currency, percent } from '../../utils/formatters.js';

function ngoInitials(name) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function processImageUrl(imageUrl, apiBase, defaultImage) {
  if (!imageUrl) return defaultImage;
  
  // If it's already a full URL, return as is
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  
  // If it starts with relative path like ./images/, convert to backend URL
  if (imageUrl.startsWith('./images/')) {
    return `${apiBase}/images/${imageUrl.replace('./images/', '')}`;
  }
  
  // If it starts with /images/, convert to backend URL
  if (imageUrl.startsWith('/images/')) {
    return `${apiBase}${imageUrl}`;
  }
  
  // Default fallback
  return defaultImage;
}

async function fetchNgoById(id) {
  const apiBase = window.__API_BASE__ || 'http://localhost:8081';
  
  try {
    // Try to fetch from backend NGOs first
    const ngoResponse = await fetch(`${apiBase}/api/ngos/${id}`);
    if (ngoResponse.ok) {
      return await ngoResponse.json();
    }
  } catch (error) {
    console.warn('Failed to fetch NGO from /api/ngos:', error);
  }

  try {
    // Try to fetch from registrations and find matching NGO
    const registrationsResponse = await fetch(`${apiBase}/api/ngo-registrations`);
    if (registrationsResponse.ok) {
      const registrations = await registrationsResponse.json();
      const registration = registrations.find(reg => 
        String(reg.id) === String(id) || 
        String(reg.ngo?.id) === String(id)
      );
      
      if (registration && registration.ngo) {
        // Map registration data to expected NGO format
        return {
          id: registration.ngo.id || registration.id,
          name: registration.ngo.name || registration.ngoName,
          category: registration.ngo.category || registration.category,
          description: registration.ngo.description || registration.description,
          fullDescription: registration.ngo.description || registration.description,
          location: registration.ngo.location || registration.address,
          logoUrl: registration.ngo.logoUrl || registration.logoUrl,
          logo: registration.ngo.logoUrl || registration.logoUrl,
          verifiedStatus: registration.ngo.verificationStatus === 'VERIFIED',
          verified: registration.ngo.verificationStatus === 'VERIFIED',
          impact: `Registered ${registration.category} NGO`,
          raised: 0,
          target: 100000,
          volunteers: 0,
          services: ['Community service', 'Volunteer programs'],
          updates: ['Recently registered NGO'],
          contact: {
            email: registration.email,
            phone: registration.phoneNumber,
            website: null
          }
        };
      }
    }
  } catch (error) {
    console.warn('Failed to fetch from registrations:', error);
  }

  // Fall back to mock data
  const mockNgo = ngos.find((item) => String(item.id) === String(id));
  if (mockNgo) {
    return mockNgo;
  }

  return null;
}

export async function initNGODetails(root, ngoId) {
  if (!ngoId) {
    html(
      root,
      `<section class="container section">
        <article class="card">
          <h2>NGO Details</h2>
          <p>No NGO ID provided. <a class="btn btn--outline" href="/index.html">Back to discovery</a></p>
        </article>
      </section>`
    );
    return;
  }

  // Show loading state
  html(
    root,
    `<section class="container section">
      <article class="card">
        <h2>Loading NGO details...</h2>
        <div class="loading-spinner"></div>
      </article>
    </section>`
  );

  try {
    const ngo = await fetchNgoById(ngoId);

    if (!ngo) {
      html(
        root,
        `<section class="container section">
          <article class="card">
            <h2>NGO Not Found</h2>
            <p>The NGO with ID "${ngoId}" could not be found.</p>
            <a class="btn btn--primary" href="/index.html">Back to Discovery</a>
          </article>
        </section>`
      );
      return;
    }

    const apiBase = window.__API_BASE__ || 'http://localhost:8081';
    const defaultImage = `${apiBase}/images/default.png`;

    const progress = percent(ngo.raised || 0, ngo.target || 100000);
    const isVerified = ngo.verifiedStatus ?? ngo.verified;
    
    // Process logo URL with fallback
    const logoUrl = processImageUrl(ngo.logo || ngo.logoUrl, apiBase, defaultImage);
    const heroLogo = logoUrl
      ? `<img src="${logoUrl}" alt="${ngo.name} logo" loading="lazy" onerror="this.onerror=null; this.src='${defaultImage}'" />`
      : `<div class="ngo-logo-initials">${ngoInitials(ngo.name)}</div>`;
      
    const services = ngo.services || ['General NGO services'];
    const contact = ngo.contact || {};
    const description = ngo.fullDescription || ngo.description || ngo.mission || 'No description available.';
    const updates = ngo.updates || ['No recent updates available.'];

    html(
      root,
      `
        <section class="hero">
          <div class="container hero__panel">
            <div class="ngo-hero">
              <div class="ngo-hero__logo">${heroLogo}</div>
              <div class="ngo-hero__content">
                <h1>${ngo.name}</h1>
                <div class="ngo-hero__meta">
                  <span class="badge">${ngo.category}</span>
                  <span class="badge">${ngo.location}</span>
                  ${isVerified ? '<span class="badge badge--verified">Verified NGO</span>' : '<span class="badge badge--warning">Review Pending</span>'}
                </div>
                <p>${ngo.impact || 'Making a positive impact in the community'}</p>
              </div>
            </div>
            <div class="btn-row">
              <a class="btn btn--primary" href="/pages/donation.html?ngo=${ngo.id}">Donate</a>
              <a class="btn btn--secondary" href="/pages/volunteer.html?ngo=${ngo.id}">Volunteer</a>
              <a class="btn btn--outline" href="/index.html">Back to Discover</a>
            </div>
          </div>
        </section>

        <section class="container detail-layout">
          <article class="card">
            <h3>About</h3>
            <p class="detail-content">${description}</p>

            <h3>Services Offered</h3>
            <ul class="detail-list">
              ${services.map((service) => `<li>${service}</li>`).join('')}
            </ul>

            <h3>Recent Updates</h3>
            <ul class="detail-list">
              ${updates.map((update) => `<li>${update}</li>`).join('')}
            </ul>
          </article>

          <aside class="card">
            <h3>Contact Details</h3>
            <p><strong>Email:</strong> ${contact.email || 'Not available'}</p>
            <p><strong>Phone:</strong> ${contact.phone || contact.phoneNumber || 'Not available'}</p>
            <p><strong>Website:</strong> ${contact.website ? `<a class="link-btn" href="${contact.website}" target="_blank" rel="noreferrer">${contact.website}</a>` : 'Not available'}</p>
            <p><strong>Location:</strong> ${ngo.location || 'Not specified'}</p>

            <hr class="detail-divider" />

            <h3>Funding Progress</h3>
            <p><strong>${currency(ngo.raised || 0)}</strong> of ${currency(ngo.target || 100000)}</p>
            <div class="progress-track"><span style="width:${progress}%"></span></div>
            <p>${progress}% completed</p>
            <p><strong>${ngo.volunteers || 0}</strong> active volunteers</p>
          </aside>
        </section>
      `
    );

  } catch (error) {
    console.error('Error fetching NGO details:', error);
    html(
      root,
      `<section class="container section">
        <article class="card">
          <h2>Error Loading NGO</h2>
          <p>There was an error loading the NGO details. Please try again later.</p>
          <a class="btn btn--primary" href="/index.html">Back to Discovery</a>
        </article>
      </section>`
    );
  }
}
