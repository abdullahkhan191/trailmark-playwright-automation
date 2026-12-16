// public/js/main.js - runs on every page (loaded by views/layout.ejs).
// 1. Opens/closes the mobile menu.
// 2. "Add to cart" buttons: sends a fetch() POST request with a JSON body (Lecture 10, Lab 8).

// ---------- 1. Mobile menu ----------
const menuButton = document.getElementById('menuButton');
const navLinks = document.getElementById('navLinks');
menuButton.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

// ---------- 2. Add to cart ----------
// Shows a small message for 2.5 seconds. setTimeout puts the "hide" task
// in the task queue; the event loop runs it later (Lecture 9).
function showToast(text, isError = false) {
  const toast = document.getElementById('toast');
  toast.textContent = text;                  // textContent is safe: it never runs HTML
  toast.classList.toggle('error', isError);
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { toast.hidden = true; }, 2500);
}

// async function: "await" waits for each Promise to finish (Lecture 10).
async function addToCart(productId) {
  try {
    const response = await fetch('/cart/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ productId, quantity: 1 })   // JS object -> JSON text
    });
    const result = await response.json();                // JSON text -> JS object

    // fetch() does not fail on 400/404, so we check response.ok ourselves.
    if (!response.ok) throw new Error(result.error || `HTTP ${response.status}`);

    document.getElementById('cartCount').textContent = result.cartCount;
    showToast(result.message);
  } catch (err) {
    showToast(err.message, true);
  }
}

// Event delegation (Lab 8): ONE listener on the whole document handles every
// "Add to cart" button, even buttons that shop.js creates later.
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-add-to-cart]');
  if (!button) return;
  addToCart(button.dataset.addToCart);
});
