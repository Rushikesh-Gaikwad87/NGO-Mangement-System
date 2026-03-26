# NGO Nexus - NGO Support & Discovery Platform

A premium, modern front-end platform built with vanilla HTML, CSS, and modular JavaScript.

## Run locally

Use any local static server so ES modules resolve correctly.

Example with VS Code Live Server:
- Open `index.html`
- Run **Open with Live Server**

## Professional folder structure

```text
NGO/
├─ index.html
├─ pages/
│  ├─ ngo-details.html
│  ├─ ngo-registration.html
│  ├─ donation.html
│  ├─ volunteer.html
│  └─ admin.html
├─ public/
│  └─ assets/
│     └─ images/
└─ src/
   ├─ css/
   │  ├─ main.css
   │  ├─ base/
   │  │  ├─ reset.css
   │  │  └─ variables.css
   │  ├─ components/
   │  │  ├─ buttons.css
   │  │  ├─ cards.css
   │  │  ├─ forms.css
   │  │  └─ layout.css
   │  └─ pages/
   │     ├─ admin.css
   │     ├─ details.css
   │     └─ listing.css
   └─ js/
      ├─ components/
      │  ├─ navbar.js
      │  ├─ ngoCard.js
      │  └─ statCard.js
      ├─ core/
      │  ├─ dom.js
      │  └─ storage.js
      ├─ data/
      │  └─ mockData.js
      ├─ modules/
      │  ├─ admin/
      │  ├─ donation/
      │  ├─ ngo-details/
      │  ├─ ngo-listing/
      │  ├─ registration/
      │  └─ volunteer/
      ├─ pages/
      │  ├─ admin.js
      │  ├─ donation.js
      │  ├─ home.js
      │  ├─ ngo-details.js
      │  ├─ ngo-registration.js
      │  └─ volunteer.js
      └─ utils/
         ├─ formatters.js
         └─ validators.js
```

## Implemented modules

- NGO Listing Page
- NGO Details Page
- NGO Registration Module (client-side validation)
- Donation Module (client-side validation)
- Volunteer Module (client-side validation)
- Admin Panel (reads demo + local submission data)

## Architecture notes

- **Separation of concerns**: data, UI components, modules, and utilities are isolated.
- **Reusable CSS**: design tokens and component-level styles avoid duplication.
- **Scalable modules**: each feature has independent logic and can be expanded safely.
- **Dynamic rendering**: UI is generated from demo data and browser storage.
**Spring boot for**
