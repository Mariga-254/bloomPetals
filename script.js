/* ============================================
   BLOOM & PETAL — MAIN JAVASCRIPT
   ============================================ */

'use strict';

/* ---------- PRODUCT DATA ---------- */
const PRODUCTS = [
  {
    id: 1, name: 'Scarlet Romance', category: 'roses',
    emoji: '🌹', price: 54.99, originalPrice: null,
    badge: 'bestseller', badgeLabel: 'Bestseller',
    stars: 5, reviews: 312,
    desc: 'Twelve long-stemmed red roses wrapped in soft ivory silk and tied with a satin ribbon.'
  },
  {
    id: 2, name: 'Spring Sunrise', category: 'mixed',
    emoji: '💐', price: 44.99, originalPrice: 59.99,
    badge: 'sale', badgeLabel: 'Sale',
    stars: 5, reviews: 187,
    desc: 'A vibrant mix of tulips, daisies, and ranunculus in warm sunrise hues.'
  },
  {
    id: 3, name: 'Lavender Dreams', category: 'seasonal',
    emoji: '💜', price: 39.99, originalPrice: null,
    badge: 'new', badgeLabel: 'New',
    stars: 4, reviews: 94,
    desc: 'Delicate lavender, wisteria, and lisianthus arranged in a rustic kraft wrap.'
  },
  {
    id: 4, name: 'Golden Empress', category: 'luxury',
    emoji: '🌻', price: 89.99, originalPrice: null,
    badge: 'luxury', badgeLabel: 'Luxury',
    stars: 5, reviews: 206,
    desc: 'Oversized sunflowers and golden calla lilies in an opulent keepsake vase.'
  },
  {
    id: 5, name: 'Blush Garden', category: 'mixed',
    emoji: '🌸', price: 49.99, originalPrice: null,
    badge: 'bestseller', badgeLabel: 'Bestseller',
    stars: 5, reviews: 274,
    desc: 'Soft peonies, spray roses, and eucalyptus — our most-gifted arrangement.'
  },
  {
    id: 6, name: 'Ivory Elegance', category: 'roses',
    emoji: '🤍', price: 64.99, originalPrice: null,
    badge: 'luxury', badgeLabel: 'Luxury',
    stars: 5, reviews: 158,
    desc: 'Pure white roses with baby\'s breath and dusty miller in a frosted glass vase.'
  },
  {
    id: 7, name: 'Wildflower Whisper', category: 'seasonal',
    emoji: '🌼', price: 34.99, originalPrice: 42.99,
    badge: 'sale', badgeLabel: 'Sale',
    stars: 4, reviews: 121,
    desc: 'A carefree meadow-style bouquet featuring cosmos, cornflowers, and sweet peas.'
  },
  {
    id: 8, name: 'Midnight Opulence', category: 'luxury',
    emoji: '🖤', price: 119.99, originalPrice: null,
    badge: 'luxury', badgeLabel: 'Luxury',
    stars: 5, reviews: 89,
    desc: 'Deep burgundy dahlias, black calla lilies, and velvet roses in a black matte vase.'
  }
];

/* ---------- CART STATE ---------- */
let cart = JSON.parse(localStorage.getItem('bp_cart') || '[]');

function saveCart() {
  localStorage.setItem('bp_cart', JSON.stringify(cart));
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(i => i.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, emoji: product.emoji, price: product.price, qty: 1 });
  }
  saveCart();
  updateCartUI();
  showToast(`${product.emoji} "${product.name}" added to cart!`);
}

function updateQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== productId);
  saveCart();
  updateCartUI();
  renderCartItems();
}

function updateCartUI() {
  const count = getCartCount();
  const countEl = document.getElementById('cartCount');
  countEl.textContent = count;
  countEl.classList.toggle('visible', count > 0);
}

/* ---------- RENDER PRODUCTS ---------- */
function renderStars(count) {
  return '★'.repeat(count) + '☆'.repeat(5 - count);
}

function renderProducts(filter = 'all') {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  const filtered = filter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === filter);

  grid.innerHTML = filtered.map(p => `
    <article class="product-card fade-in" data-category="${p.category}" data-id="${p.id}">
      <div class="product-card__image">
        ${p.badge ? `<span class="product-card__badge badge--${p.badge}">${p.badgeLabel}</span>` : ''}
        <button class="product-card__wishlist" aria-label="Add to wishlist" data-wish="${p.id}">🤍</button>
        <span>${p.emoji}</span>
      </div>
      <div class="product-card__body">
        <span class="product-card__category">${p.category}</span>
        <h3 class="product-card__name">${p.name}</h3>
        <p class="product-card__desc">${p.desc}</p>
        <div class="product-card__meta">
          <span class="product-card__stars">${renderStars(p.stars)}</span>
          <span>(${p.reviews.toLocaleString()} reviews)</span>
        </div>
      </div>
      <div class="product-card__footer">
        <div class="product-card__price">
          <strong>$${p.price.toFixed(2)}</strong>
          ${p.originalPrice ? `<del>$${p.originalPrice.toFixed(2)}</del>` : ''}
        </div>
        <button class="product-card__add" aria-label="Add ${p.name} to cart" data-add="${p.id}">+</button>
      </div>
    </article>
  `).join('');

  // Stagger fade-in — products are rendered dynamically so animate them directly
  requestAnimationFrame(() => {
    grid.querySelectorAll('.product-card').forEach((card, i) => {
      setTimeout(() => card.classList.add('visible'), i * 90);
    });
  });

  // Bind add-to-cart buttons
  grid.querySelectorAll('[data-add]').forEach(btn => {
    btn.addEventListener('click', () => addToCart(Number(btn.dataset.add)));
  });

  // Bind wishlist buttons
  grid.querySelectorAll('[data-wish]').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      btn.textContent = btn.classList.contains('active') ? '❤️' : '🤍';
    });
  });
}

/* ---------- FILTER BAR ---------- */
function initFilters() {
  const filterBar = document.getElementById('filterBar');
  if (!filterBar) return;

  filterBar.addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;

    filterBar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderProducts(btn.dataset.filter);
  });
}

/* ---------- CART MODAL ---------- */
function renderCartItems() {
  const itemsEl = document.getElementById('cartItems');
  const footerEl = document.getElementById('cartFooter');
  if (!itemsEl || !footerEl) return;

  if (cart.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty__emoji">🛒</div>
        <p>Your cart is empty.<br>Add some beautiful flowers!</p>
        <a href="#featured" class="btn btn--primary btn--sm" id="cartShopLink">Browse Bouquets</a>
      </div>`;
    footerEl.innerHTML = '';

    document.getElementById('cartShopLink')?.addEventListener('click', closeCart);
    return;
  }

  itemsEl.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <span class="cart-item__emoji">${item.emoji}</span>
      <div class="cart-item__info">
        <div class="cart-item__name">${item.name}</div>
        <div class="cart-item__price">$${(item.price * item.qty).toFixed(2)}</div>
      </div>
      <div class="cart-item__qty">
        <button aria-label="Decrease quantity" data-dec="${item.id}">−</button>
        <span>${item.qty}</span>
        <button aria-label="Increase quantity" data-inc="${item.id}">+</button>
      </div>
    </div>
  `).join('');

  footerEl.innerHTML = `
    <div class="cart-total">
      <span>Total</span>
      <span>$${getCartTotal().toFixed(2)}</span>
    </div>
    <button class="btn btn--primary btn--full" id="checkoutBtn">Proceed to Checkout →</button>
    <p style="text-align:center;font-size:0.8rem;color:var(--clr-text-muted);margin-top:0.75rem;">🔒 Secure checkout · Free shipping over $60</p>
  `;

  // Qty controls
  itemsEl.querySelectorAll('[data-inc]').forEach(btn => {
    btn.addEventListener('click', () => updateQty(Number(btn.dataset.inc), 1));
  });
  itemsEl.querySelectorAll('[data-dec]').forEach(btn => {
    btn.addEventListener('click', () => updateQty(Number(btn.dataset.dec), -1));
  });

  document.getElementById('checkoutBtn')?.addEventListener('click', () => {
    showToast('🎉 Thank you! Redirecting to checkout...');
    setTimeout(closeCart, 1500);
  });
}

function openCart() {
  const modal = document.getElementById('cartModal');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  renderCartItems();
}

function closeCart() {
  const modal = document.getElementById('cartModal');
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

function initCart() {
  document.getElementById('cartBtn')?.addEventListener('click', openCart);
  document.getElementById('cartClose')?.addEventListener('click', closeCart);
  document.getElementById('cartBackdrop')?.addEventListener('click', closeCart);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeCart();
  });
}

/* ---------- TOAST ---------- */
let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ---------- STICKY HEADER ---------- */
function initStickyHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const observer = new IntersectionObserver(
    ([entry]) => header.classList.toggle('scrolled', !entry.isIntersecting),
    { threshold: 0, rootMargin: `-${header.offsetHeight}px 0px 0px 0px` }
  );

  const sentinel = document.createElement('div');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;height:1px;width:100%;pointer-events:none;';
  document.body.prepend(sentinel);
  observer.observe(sentinel);
}

/* ---------- MOBILE NAV ---------- */
function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const menu = document.getElementById('navMenu');
  if (!hamburger || !menu) return;

  hamburger.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close on link click
  menu.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ---------- ACTIVE NAV LINK ---------- */
function initActiveNav() {
  const links = document.querySelectorAll('.nav__link');
  const sections = document.querySelectorAll('section[id]');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => observer.observe(s));
}

/* ---------- SMOOTH SCROLL ---------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const offset = document.getElementById('header')?.offsetHeight || 0;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ---------- CONTACT FORM ---------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const name = document.getElementById('name')?.value.trim();
    const email = document.getElementById('email')?.value.trim();

    if (!name || !email) {
      showToast('⚠️ Please fill out the required fields.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast('⚠️ Please enter a valid email address.');
      return;
    }

    // Simulate success
    const success = document.getElementById('formSuccess');
    success?.classList.add('visible');
    form.reset();
    showToast("✅ Message sent! We'll be in touch soon.");

    setTimeout(() => success?.classList.remove('visible'), 6000);
  });
}

/* ---------- SCROLL REVEAL ---------- */
function initScrollReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

/* ---------- INITIALIZATION ---------- */
document.addEventListener('DOMContentLoaded', () => {
  console.log('🌸 Bloom & Petal — Website initialized');

  renderProducts();
  initFilters();
  initCart();
  initStickyHeader();
  initMobileNav();
  initActiveNav();
  initSmoothScroll();
  initContactForm();
  initScrollReveal();
  updateCartUI();

  // Initial cart render
  renderCartItems();
});

// Smooth page load
window.addEventListener('load', () => {
  document.body.style.opacity = '1';
});
