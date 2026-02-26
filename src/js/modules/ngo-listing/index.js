import { html, qs } from '../../core/dom.js';
import { dashboardStats, ngos as mockNgos } from '../../data/mockData.js';
import { renderNGOCards } from '../../components/ngoCard.js';
import { statCard } from '../../components/statCard.js';

function optionMarkup(collection, label) {
  const values = [...new Set(collection.filter(Boolean))].sort((a, b) => a.localeCompare(b));
  return [`<option value="all">All ${label}</option>`, ...values.map((value) => `<option value="${value}">${value}</option>`)].join('');
}

function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

function extractNgoCollection(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload && typeof payload === 'object') {
    if (Array.isArray(payload.data)) {
      return payload.data;
    }

    if (Array.isArray(payload.items)) {
      return payload.items;
    }

    if (Array.isArray(payload.content)) {
      return payload.content;
    }
  }

  return [];
}

function normalizeNgoRecord(ngo) {
  return {
    ...ngo,
    name: ngo?.name || ngo?.ngoName || 'Unknown NGO',
    category: ngo?.category || ngo?.focusArea || 'General',
    location: ngo?.location || ngo?.city || ngo?.address || 'Unknown location',
    description: ngo?.description || ngo?.mission || '',
    verifiedStatus: ngo?.verifiedStatus || ngo?.verificationStatus || ngo?.status || 'PENDING'
  };
}

function normalizeRegistrationToNgoRecord(registration) {
  const linkedNgo = registration?.ngo || {};
  return normalizeNgoRecord({
    id: linkedNgo.id || registration?.id,
    name: linkedNgo.name || registration?.ngoName,
    category: linkedNgo.category || registration?.category,
    location: linkedNgo.location || registration?.address,
    description: linkedNgo.description || registration?.description,
    logoUrl: linkedNgo.logoUrl || registration?.logoUrl,
    verificationStatus: linkedNgo.verificationStatus || (registration?.approved ? 'VERIFIED' : 'PENDING')
  });
}

function uniqueNgoKey(ngo) {
  // Use ID if available for exact matching
  if (ngo?.id !== undefined && ngo?.id !== null) {
    return `id:${ngo.id}`;
  }
  
  // For new registrations or NGOs without IDs, use name + category combination
  const namePart = normalize(ngo?.name || '');
  const categoryPart = normalize(ngo?.category || '');
  const locationPart = normalize(ngo?.location || '');
  
  // Use more specific key to avoid over-deduplication
  return `name:${namePart}|cat:${categoryPart}|loc:${locationPart}`;
}

async function fetchCollection(url) {
  const response = await fetch(url);
  if (!response.ok) {
    return [];
  }

  const payload = await response.json();
  return extractNgoCollection(payload);
}

function buildFilterOptions(records) {
  return {
    categoryOptions: optionMarkup(
      records.map((ngo) => ngo.category),
      'categories'
    ),
    locationOptions: optionMarkup(
      records.map((ngo) => ngo.location),
      'locations'
    )
  };
}

async function fetchNgos() {
  const apiBase = window.__API_BASE__ || 'http://localhost:8081';
  // Clear any cache to ensure fresh data
  const cacheBreaker = Date.now();
  
  // Always start with default/mock NGOs as the base
  const defaultNgos = mockNgos.map(normalizeNgoRecord);
  
  // Fetch new data from API
  const ngoRecords = (await fetchCollection(`${apiBase}/api/ngos?_=${cacheBreaker}`)).map(normalizeNgoRecord);
  const registrationRecords = (await fetchCollection(`${apiBase}/api/ngo-registrations?_=${cacheBreaker}`)).map(normalizeRegistrationToNgoRecord);

  // Merge: new registrations first, then API NGOs, then default NGOs as fallback
  const mergedRecords = [...registrationRecords, ...ngoRecords, ...defaultNgos];
  const deduped = [];
  const seen = new Set();

  mergedRecords.forEach((record) => {
    const key = uniqueNgoKey(record);
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(record);
    }
  });

  // Always return deduplicated records (never empty due to default NGOs)
  const records = deduped;

  console.debug('[Discover] NGO dataset loaded', {
    total: records.length,
    registrations: registrationRecords.length,
    apiNgos: ngoRecords.length,
    defaultNgos: defaultNgos.length,
    finalMerged: records.length
  });

  return records;
}

function smoothRender(container, records) {
  container.classList.add('is-updating');
  window.setTimeout(() => {
    renderNGOCards(container, records);
    requestAnimationFrame(() => {
      container.classList.remove('is-updating');
    });
  }, 120);
}

export async function initNGOListing(root) {
  let ngoRecords = [];
  let categoryOptions = '<option value="all">All categories</option>';
  let locationOptions = '<option value="all">All locations</option>';

  try {
    ngoRecords = await fetchNgos();
    const options = buildFilterOptions(ngoRecords);
    categoryOptions = options.categoryOptions;
    locationOptions = options.locationOptions;
  } catch {
    html(
      root,
      `
        <section class="container section">
          <article class="card">Unable to load NGO data from backend API. Ensure backend is running on <strong>http://localhost:8081</strong>.</article>
        </section>
      `
    );
    return;
  }

  html(
    root,
    `
      <section class="hero">
        <div class="container hero__panel">
          <div class="hero__content">
            <span class="hero__eyebrow">Trusted Social Impact Platform</span>
            <h1>Discover verified NGOs and fund meaningful impact</h1>
            <p>Support transparent causes, connect with trusted organizations, and grow community-driven change with confidence.</p>
            <div class="btn-row">
              <a class="btn btn--primary" href="/pages/donation.html">Start Donating</a>
              <a class="btn btn--outline" href="/pages/volunteer.html">Become a Volunteer</a>
            </div>
          </div>

          <div class="grid grid--cards" id="stats-grid"></div>
        </div>
      </section>

      <section class="container section">
        <div class="search-bar">
          <input id="search-input" placeholder="Search by NGO name" />
          <select id="category-filter">${categoryOptions}</select>
          <select id="location-filter">${locationOptions}</select>
        </div>
      </section>

      <section class="container section">
        <div class="ngo-grid" id="ngo-grid"></div>
      </section>
    `
  );

  const statsGrid = qs('#stats-grid', root);
  statsGrid.innerHTML = dashboardStats.map(statCard).join('');

  const searchInput = qs('#search-input', root);
  const categoryFilter = qs('#category-filter', root);
  const locationFilter = qs('#location-filter', root);
  const ngoGrid = qs('#ngo-grid', root);

  const renderList = () => {
    if (!ngoRecords.length) {
      console.debug('[Discover] NGO filtered results', {
        totalDataset: 0,
        filteredCount: 0,
        filteredRecords: []
      });
      smoothRender(ngoGrid, []);
      return;
    }

    const query = normalize(searchInput.value);
    const selectedCategory = normalize(categoryFilter.value);
    const selectedLocation = normalize(locationFilter.value);

    const noSearch = query.length === 0;
    const noCategoryFilter = selectedCategory === 'all' || selectedCategory.length === 0;
    const noLocationFilter = selectedLocation === 'all' || selectedLocation.length === 0;
    const noFiltersSelected = noSearch && noCategoryFilter && noLocationFilter;

    if (noFiltersSelected) {
      console.debug('[Discover] NGO filtered results', {
        totalDataset: ngoRecords.length,
        filteredCount: ngoRecords.length,
        filters: {
          query,
          category: selectedCategory,
          location: selectedLocation
        },
        filteredRecords: ngoRecords
      });
      smoothRender(ngoGrid, ngoRecords);
      return;
    }

    const filtered = ngoRecords.filter((ngo) => {
      const ngoName = normalize(ngo.name);
      const ngoCategory = normalize(ngo.category);
      const ngoLocation = normalize(ngo.location);

      const searchMatch = noSearch || ngoName.includes(query);
      const categoryMatch = noCategoryFilter || ngoCategory === selectedCategory;
      const locationMatch = noLocationFilter || ngoLocation === selectedLocation;

      return searchMatch && categoryMatch && locationMatch;
    });

    console.debug('[Discover] NGO filtered results', {
      totalDataset: ngoRecords.length,
      filteredCount: filtered.length,
      filters: {
        query,
        category: selectedCategory,
        location: selectedLocation
      },
      filteredRecords: filtered
    });

    smoothRender(ngoGrid, filtered);
  };

  searchInput.addEventListener('input', renderList);
  categoryFilter.addEventListener('change', renderList);
  locationFilter.addEventListener('change', renderList);
  renderList();

  // Return refresh function for external use
  return {
    refresh: async () => {
      try {
        ngoRecords = await fetchNgos();
        const options = buildFilterOptions(ngoRecords);
        categoryFilter.innerHTML = options.categoryOptions;
        locationFilter.innerHTML = options.locationOptions;
        renderList();
        console.debug('[Discover] NGO listing refreshed');
      } catch (error) {
        console.error('[Discover] Failed to refresh NGO listing:', error);
      }
    }
  };
}
