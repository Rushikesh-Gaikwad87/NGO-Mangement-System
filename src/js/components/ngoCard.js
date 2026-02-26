export function ngoCard(ngo) {
  const initials = ngo.name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  const isVerified =
    (typeof ngo.verifiedStatus === 'string' && ngo.verifiedStatus.toUpperCase() === 'VERIFIED') ||
    ngo.verifiedStatus === true ||
    ngo.verified === true;
  const verifyBadge = isVerified
    ? '<span class="badge badge--verified">Verified NGO</span>'
    : '<span class="badge badge--warning">Review Pending</span>';

  const apiBase = window.__API_BASE__ || 'http://localhost:8081';
  const defaultImage = `${apiBase}/images/default.png`;
  
  // Defensive image handling with multiple fallback layers
  const logoUrl = ngo.logo || ngo.logoUrl || defaultImage;
  const processedLogoUrl = processImageUrl(logoUrl, apiBase, defaultImage);
  
  const logoMarkup = `<img src="${processedLogoUrl}" class="ngo-logo" alt="${ngo.name} logo" loading="lazy" onerror="this.onerror=null; this.src='${defaultImage}'; if(this.src==='${defaultImage}' && this.nextElementSibling) this.style.display='none';" /><div class="ngo-logo-initials" style="display: none;">${initials}</div>`;
    
  // Process cover image with fallback
  const coverUrl = ngo.coverImage || ngo.coverImageUrl || ngo.bannerUrl || ngo.imageUrl || logoUrl;
  const processedCoverUrl = processImageUrl(coverUrl, apiBase, defaultImage);
  
  const coverMarkup = processedCoverUrl 
    ? `<img src="${processedCoverUrl}" class="ngo-cover" alt="${ngo.name} cover" loading="lazy" onerror="this.onerror=null; this.src='${defaultImage}';" />`
    : `<div class="ngo-cover-placeholder"></div>`;

  // Ensure we have a valid ID for navigation
  const ngoId = ngo.id || ngo.ngoId || '';
  const detailsUrl = ngoId ? `/pages/ngo-details.html?id=${ngoId}` : '#';

  return `
    <article class="card ngo-card">
      <div class="ngo-card__cover">${coverMarkup}</div>

      <header class="ngo-card__header">
        <div class="ngo-card__logo" aria-hidden="true">${logoMarkup}</div>
        <div>
          <h3 class="ngo-card__title">${ngo.name}</h3>
          <div class="ngo-card__meta">
            <span class="badge">${ngo.category}</span>
            ${verifyBadge}
          </div>
        </div>
      </header>

      <p class="ngo-card__desc">${ngo.description || ngo.mission || 'No description available.'}</p>

      <p class="ngo-card__location">${ngo.location || 'Location not specified'}</p>

      <div class="ngo-card__meta">
        <a class="btn btn--primary" href="${detailsUrl}"${!ngoId ? ' onclick="alert(\'NGO details not available\'); return false;"' : ''}>View Details</a>
      </div>
    </article>
  `;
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

// Global image error handler
window.handleImageError = function(img, fallbackUrl, initials) {
  if (img.src !== fallbackUrl) {
    img.src = fallbackUrl;
  } else if (initials) {
    // Replace with initials if even fallback fails
    img.outerHTML = `<div class="ngo-logo-initials">${initials}</div>`;
  } else {
    img.style.display = 'none';
  }
};

export function renderNGOCards(container, collection) {
  container.innerHTML =
    collection.length > 0
      ? collection.map(ngoCard).join('')
      : '<article class="card">No NGOs match your filters yet.</article>';
}
