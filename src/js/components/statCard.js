export function statCard(item) {
  return `
    <article class="card stat-card">
      <span class="stat-card__label">${item.label}</span>
      <strong class="stat-card__value">${item.value}</strong>
    </article>
  `;
}
