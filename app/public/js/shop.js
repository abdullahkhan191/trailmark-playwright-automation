// public/js/shop.js - builds the shop page in the BROWSER (Client-Side Rendering, Lecture 14).
// It asks our REST API for data with fetch() and creates the product cards with the DOM.

const grid = document.getElementById('productGrid');
const filterForm = document.getElementById('filters');
const searchInput = document.getElementById('searchInput');
const categorySelect = document.getElementById('categorySelect');
const sortSelect = document.getElementById('sortSelect');

let currentPage = 1;

// Small helper: GET a URL and return the JSON body, or throw an error.
async function getJSON(url) {
  const response = await fetch(url);
  if (response.status === 401) window.location.assign('/login');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

// Builds one product card with createElement + textContent (safe DOM creation, Lab 8).
function createCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';

  if (product.badge) {
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = product.badge;
    card.append(badge);
  }

  const img = document.createElement('img');
  img.src = product.image;
  img.alt = product.name;
  img.loading = 'lazy';

  const info = document.createElement('div');
  info.className = 'product-info';

  const title = document.createElement('h3');
  const link = document.createElement('a');
  link.href = `/products/${product._id}`;
  link.textContent = product.name;
  title.append(link);

  const text = document.createElement('p');
  text.textContent = product.description;

  const meta = document.createElement('div');
  meta.className = 'product-meta';
  const price = document.createElement('span');
  price.className = 'price';
  price.textContent = `$${product.price.toFixed(2)}`;
  const button = document.createElement('button');
  button.className = 'add-button';
  if (product.stock === 0) {
    button.textContent = 'Sold out';
    button.disabled = true;
  } else {
    button.textContent = 'Add to cart';
    button.dataset.addToCart = product._id;   // main.js handles the click (event delegation)
  }
  meta.append(price, button);

  info.append(title, text, meta);
  card.append(img, info);
  return card;
}

// Builds the API URL from the form, e.g. /api/v1/products?search=tent&category=Camp&sort=name&page=1&limit=6
function buildUrl() {
  const params = new URLSearchParams({
    search: searchInput.value.trim(),
    category: categorySelect.value,
    sort: sortSelect.value,
    page: currentPage,
    limit: 6
  });
  return `/api/v1/products?${params}`;
}

// Loads one page of products and shows them.
async function loadProducts() {
  const resultsLine = document.getElementById('resultsLine');
  resultsLine.textContent = 'Loading products...';
  try {
    const { data, meta } = await getJSON(buildUrl());   // destructuring the JSON envelope

    grid.replaceChildren(...data.map(createCard));       // map: product -> card element
    document.getElementById('emptyState').hidden = data.length > 0;
    resultsLine.textContent = `Showing ${data.length} of ${meta.total} products`;

    // Pagination buttons
    document.getElementById('pager').hidden = meta.totalPages <= 1;
    document.getElementById('pageInfo').textContent = `Page ${meta.page} of ${meta.totalPages}`;
    document.getElementById('prevPage').disabled = meta.page <= 1;
    document.getElementById('nextPage').disabled = meta.page >= meta.totalPages;
  } catch (err) {
    resultsLine.textContent = `Could not load products (${err.message}). Is the server running?`;
  }
}

// First load: get the categories AND the first page of products at the same time (Promise.all).
async function init() {
  // If the page was opened as /shop?search=...&category=..., copy those values into the form.
  const query = new URLSearchParams(window.location.search);
  searchInput.value = query.get('search') || '';
  sortSelect.value = query.get('sort') || 'featured';

  try {
    const [categories] = await Promise.all([
      getJSON('/api/v1/products/categories'),
      loadProducts()
    ]);
    categories.data.forEach((name) => categorySelect.append(new Option(name, name)));
    if (query.get('category')) {
      categorySelect.value = query.get('category');
      loadProducts();
    }
  } catch (err) {
    document.getElementById('resultsLine').textContent = `Could not load categories: ${err.message}`;
  }
}

// The form is a normal GET form. We stop the full page reload (preventDefault)
// and load the matching products with fetch instead (AJAX).
filterForm.addEventListener('submit', (event) => {
  event.preventDefault();
  currentPage = 1;
  loadProducts();
});

// Changing a dropdown applies the filter straight away.
[categorySelect, sortSelect].forEach((select) => {
  select.addEventListener('change', () => { currentPage = 1; loadProducts(); });
});

document.getElementById('resetFilters').addEventListener('click', () => {
  filterForm.reset();
  currentPage = 1;
  loadProducts();
});

document.getElementById('prevPage').addEventListener('click', () => { currentPage--; loadProducts(); });
document.getElementById('nextPage').addEventListener('click', () => { currentPage++; loadProducts(); });

document.getElementById('filterButton').addEventListener('click', (event) => {
  const isOpen = filterForm.classList.toggle('open');
  event.currentTarget.setAttribute('aria-expanded', String(isOpen));
});

init();
