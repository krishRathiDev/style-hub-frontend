/* ==========================================================
   K.K. Shopping Clone - script2.js
   Features: product catalog, search + category filter, sorting,
   cart (add / qty / remove / checkout), sign in / sign out,
   orders history, deliver-to location, EN/HI language toggle,
   side menu, gift cards, customer service form, toasts.
   Data is kept in localStorage so it survives page refresh.
   ========================================================== */
(() => {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const money = n => '₹' + Number(n).toLocaleString('en-IN');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem('kk_' + key);
        return v ? JSON.parse(v) : fallback;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('kk_' + key, JSON.stringify(value)); } catch (e) { /* ignore */ }
    }
  };

  /* ---------- product data ----------
     Naya product add karna ho to bas ek line add karo:
     { name, price, img: 'photo-file-name', cats: ['Category', ...], fit: 'contain' (optional) }
     Pehli category us product ki main category hoti hai.
     'fit: contain' = poori photo dikhao (white background wali photos ke liye). */
  const CATEGORIES = ['Men', 'Women', 'Shoes', 'Sports', "Summer's", "Winter's", 'Teenagers', 'Kids'];

  const PRODUCT_LIST = [
    /* ---- real photos ---- */
    { name: 'Pleated Wide-Leg Trousers', price: 1499, img: 'images/product_trousers.jpg', cats: ['Men'], fit: 'contain' },
    { name: 'Navy Casual Overshirt',     price: 999,  img: 'images/box1_image.png',       cats: ['Men', 'Teenagers'] },
    { name: 'Cream Puffer Jacket',       price: 3499, img: 'images/box2_image.jpg',       cats: ['Women', "Winter's"] },
    { name: 'Black Belted Shirt Dress',  price: 1799, img: 'images/product_black_dress.jpg', cats: ['Women'] },
    { name: 'White Casual Sneakers',     price: 1999, img: 'images/box3_image.jpg',       cats: ['Shoes', 'Teenagers'], fit: 'contain' },
    { name: 'Dry-Fit Training Tee',      price: 599,  img: 'images/box4_image.jpg',       cats: ['Sports', 'Men', 'Teenagers'] },
    { name: 'Sleeveless Linen Vest',     price: 699,  img: 'images/box5_image.jpg',       cats: ["Summer's", 'Men'] },
    { name: 'Paisley Zip Hoodie',        price: 999,  img: 'images/box6_image.jpg',       cats: ["Winter's", 'Kids'] },
    { name: 'Camel Wool Overcoat',       price: 4999, img: 'images/box7_image.jpg',       cats: ["Winter's", 'Teenagers', 'Men'] },
    { name: 'Hoodie & Jogger Set',       price: 1299, img: 'images/box8_image.png',       cats: ['Kids', "Winter's"] },

    /* ---- illustrated images (images/ folder) - apni real photo se replace kar sakte ho ---- */
    { name: 'Slim Fit Jeans',            price: 1299, img: 'images/slim_jeans.svg',      cats: ['Men'] },
    { name: 'Cotton Polo T-Shirt',       price: 699,  img: 'images/polo_tshirt.svg',     cats: ['Men'] },
    { name: 'Linen Co-ord Top',          price: 899,  img: 'images/linen_top.svg',       cats: ['Women', "Summer's"] },
    { name: 'High-Waist Jeans',          price: 1399, img: 'images/highwaist_jeans.svg', cats: ['Women'] },
    { name: 'Chiffon Blouse',            price: 799,  img: 'images/chiffon_blouse.svg',  cats: ['Women'] },
    { name: 'Running Shoes',             price: 2499, img: 'images/running_shoes.svg',   cats: ['Shoes', 'Sports'] },
    { name: 'Casual Loafers',            price: 1599, img: 'images/loafers.svg',         cats: ['Shoes', 'Men'] },
    { name: 'Sports Sandals',            price: 799,  img: 'images/sandals.svg',         cats: ['Shoes', "Summer's"] },
    { name: 'Track Pants',               price: 899,  img: 'images/track_pants.svg',     cats: ['Sports', 'Men'] },
    { name: 'Basketball',                price: 749,  img: 'images/basketball.svg',      cats: ['Sports'] },
    { name: 'Gym Shorts',                price: 549,  img: 'images/gym_shorts.svg',      cats: ['Sports', "Summer's"] },
    { name: 'Cotton Shorts',             price: 599,  img: 'images/cotton_shorts.svg',   cats: ["Summer's", 'Men'] },
    { name: 'Printed Beach Shirt',       price: 849,  img: 'images/beach_shirt.svg',     cats: ["Summer's", 'Men'] },
    { name: 'Light Cotton Kurta',        price: 1099, img: 'images/cotton_kurta.svg',    cats: ["Summer's", 'Men'] },
    { name: 'Turtleneck Sweater',        price: 1499, img: 'images/turtleneck.svg',      cats: ["Winter's", 'Women'] },
    { name: 'Woollen Muffler',           price: 599,  img: 'images/muffler.svg',         cats: ["Winter's"] },
    { name: 'Graphic Hoodie',            price: 1199, img: 'images/graphic_hoodie.svg',  cats: ['Teenagers', "Winter's"] },
    { name: 'Cargo Pants',               price: 1399, img: 'images/cargo_pants.svg',     cats: ['Teenagers', 'Men'] },
    { name: 'Oversized T-Shirt',         price: 799,  img: 'images/oversized_tee.svg',   cats: ['Teenagers'] },
    { name: 'Denim Jacket',              price: 1899, img: 'images/denim_jacket.svg',    cats: ['Teenagers', 'Men'] },
    { name: 'Kids Cotton Tee',           price: 399,  img: 'images/kids_tee.svg',        cats: ['Kids'] },
    { name: 'Kids Joggers',              price: 599,  img: 'images/kids_joggers.svg',    cats: ['Kids'] }
  ];

  const PRODUCTS = PRODUCT_LIST.map((p, i) => Object.assign({
    id: 'p' + (i + 1),
    deal: p.price <= 800            // "Today's Deals" = items up to ₹800
  }, p));

  const GIFT_AMOUNTS = [500, 1000, 2000, 5000];

  function findItem(id) {
    if (id.indexOf('gift-') === 0) {
      const amt = Number(id.slice(5));
      return { id, name: 'K.K. Gift Card ' + money(amt), price: amt, img: null, cat: 'Gift Card' };
    }
    return PRODUCTS.find(p => p.id === id);
  }

  /* ---------- state ---------- */
  let cart = store.get('cart', {});
  Object.keys(cart).forEach(id => { if (!findItem(id) || !(cart[id] > 0)) delete cart[id]; });
  let user = store.get('user', null);
  let orders = store.get('orders', []);
  let lang = store.get('lang', 'en');
  let place = store.get('place', 'India');
  let pendingCheckout = false;
  const view = { cat: 'All', q: '', sort: 'default', deals: false };

  const saveCart = () => store.set('cart', cart);

  /* ---------- translations ---------- */
  const T = {
    en: {
      deliver: 'Deliver to', search: 'Search', lang: 'EN', returns: 'Returns',
      orders: '& Orders', cart: 'Cart', account: 'Account & Lists',
      hello: 'Hello, sign in', helloUser: n => 'Hello, ' + n,
      links: ["Today's Deals", 'Customer Service', 'Registry', 'Gift Cards', 'Sell'],
      hero: 'You are on K.K.com', heroLink: 'Shop on K.K.', all: 'All'
    },
    hi: {
      deliver: 'यहाँ डिलीवर करें', search: 'खोजें', lang: 'हिं', returns: 'रिटर्न',
      orders: '& ऑर्डर', cart: 'कार्ट', account: 'खाता और सूची',
      hello: 'नमस्ते, साइन इन', helloUser: n => 'नमस्ते, ' + n,
      links: ['आज के ऑफ़र', 'ग्राहक सेवा', 'रजिस्ट्री', 'गिफ्ट कार्ड', 'बेचें'],
      hero: 'आप K.K.com पर हैं', heroLink: 'K.K. पर खरीदारी करें', all: 'सभी'
    }
  };

  /* ---------- build extra UI (drawers, modal, toast, products) ---------- */
  document.body.insertAdjacentHTML('beforeend', `
    <div class="overlay" id="overlay"></div>

    <aside class="drawer drawer-right" id="cartDrawer" aria-label="Shopping cart">
      <div class="drawer-head"><h2>Shopping Cart</h2>
        <button class="drawer-close" aria-label="Close cart">&times;</button></div>
      <div class="drawer-body" id="cartBody"></div>
      <div class="drawer-foot" id="cartFoot" hidden></div>
    </aside>

    <aside class="drawer drawer-left" id="menuDrawer" aria-label="Menu">
      <div class="drawer-head"><h2 id="menuHello">Hello</h2>
        <button class="drawer-close" aria-label="Close menu">&times;</button></div>
      <div class="drawer-body" id="menuBody"></div>
    </aside>

    <div class="modal" id="modal" aria-hidden="true">
      <div class="modal-box" role="dialog" aria-modal="true">
        <button class="modal-close" aria-label="Close">&times;</button>
        <div id="modalBody"></div>
      </div>
    </div>

    <div class="toast" id="toast" role="status"></div>
  `);

  $('.shop-section').insertAdjacentHTML('afterend', `
    <section class="products-section" id="products" hidden>
      <div class="products-head">
        <h2 id="productsTitle">All Products</h2>
        <div class="products-tools">
          <select id="sortSelect" aria-label="Sort products">
            <option value="default">Sort: Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="az">Name: A to Z</option>
          </select>
          <button class="btn-ghost" id="clearFilter">Show all products</button>
        </div>
      </div>
      <div class="products-grid" id="productsGrid"></div>
    </section>
  `);

  const overlay = $('#overlay');
  const modal = $('#modal');
  const toastEl = $('#toast');

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  /* ---------- drawers & modal ---------- */
  function closeAll() {
    $$('.drawer.open').forEach(d => d.classList.remove('open'));
    modal.classList.remove('show');
    overlay.classList.remove('show');
    document.body.style.overflow = '';
  }
  function openDrawer(sel) {
    closeAll();
    if (sel === '#cartDrawer') renderCart();
    if (sel === '#menuDrawer') renderMenu();
    $(sel).classList.add('open');
    overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  }
  function openModal(html) {
    closeAll();
    $('#modalBody').innerHTML = html;
    modal.classList.add('show');
    overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
    const first = $('#modalBody input, #modalBody textarea');
    if (first) first.focus();
  }

  /* ---------- cart ---------- */
  function cartCount() {
    return Object.values(cart).reduce((a, b) => a + b, 0);
  }
  function updateBadge() {
    $('.cart-count').textContent = cartCount();
  }
  function addToCart(id, n) {
    if (!findItem(id)) return;
    cart[id] = (cart[id] || 0) + (n || 1);
    saveCart(); updateBadge();
    toast('Added to cart: ' + findItem(id).name);
    if ($('#cartDrawer').classList.contains('open')) renderCart();
  }
  function changeQty(id, d) {
    if (!cart[id]) return;
    cart[id] += d;
    if (cart[id] <= 0) delete cart[id];
    saveCart(); updateBadge(); renderCart();
  }
  function removeItem(id) {
    delete cart[id];
    saveCart(); updateBadge(); renderCart();
  }
  function totals() {
    const subtotal = Object.keys(cart).reduce((s, id) => s + findItem(id).price * cart[id], 0);
    const delivery = subtotal === 0 ? 0 : (subtotal >= 999 ? 0 : 49);
    return { subtotal, delivery, total: subtotal + delivery };
  }
  function renderCart() {
    const ids = Object.keys(cart);
    const body = $('#cartBody');
    const foot = $('#cartFoot');
    if (!ids.length) {
      body.innerHTML = `<div class="empty"><i class="fa-solid fa-cart-shopping"></i>
        <p>Your cart is empty</p>
        <button class="btn" data-action="shop">Continue shopping</button></div>`;
      foot.hidden = true;
      return;
    }
    body.innerHTML = ids.map(id => {
      const p = findItem(id);
      const q = cart[id];
      const pic = p.img
        ? `<img src="${esc(p.img)}" alt="${esc(p.name)}">`
        : `<div class="gift-ico"><i class="fa-solid fa-gift"></i></div>`;
      return `<div class="cart-row">${pic}
        <div class="cart-info"><h4>${esc(p.name)}</h4><p>${money(p.price)}</p>
          <div class="qty">
            <button data-qty="-1" data-id="${id}" aria-label="Decrease quantity">−</button>
            <span>${q}</span>
            <button data-qty="1" data-id="${id}" aria-label="Increase quantity">+</button>
            <button class="remove" data-remove="${id}">Remove</button>
          </div></div>
        <strong>${money(p.price * q)}</strong></div>`;
    }).join('');
    const t = totals();
    foot.hidden = false;
    foot.innerHTML = `
      <div class="sum-row"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
      <div class="sum-row"><span>Delivery</span><span>${t.delivery ? money(t.delivery) : 'FREE'}</span></div>
      <div class="sum-row total"><span>Total</span><span>${money(t.total)}</span></div>
      <p class="hint">Free delivery on orders of ₹999 or more.</p>
      <button class="btn btn-block" data-action="checkout">Proceed to Checkout</button>`;
  }
  function checkout() {
    const ids = Object.keys(cart);
    if (!ids.length) return;
    if (!user) {
      pendingCheckout = true;
      openAccount('Please sign in to place your order.');
      return;
    }
    const t = totals();
    const order = {
      id: 'KK' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleString('en-IN'),
      items: ids.map(id => ({ name: findItem(id).name, qty: cart[id], price: findItem(id).price })),
      total: t.total, to: place
    };
    orders.unshift(order);
    store.set('orders', orders);
    cart = {}; saveCart(); updateBadge();
    openModal(`<div class="center">
      <i class="fa-solid fa-circle-check big-ok"></i>
      <h2>Order placed!</h2>
      <p>Thank you, ${esc(user.name)}. Your order <b>${order.id}</b> of <b>${money(order.total)}</b>
      will be delivered to <b>${esc(place)}</b>.</p>
      <button class="btn" data-action="orders">View your orders</button></div>`);
  }

  /* ---------- products view ---------- */
  function filtered() {
    let list = PRODUCTS.filter(p =>
      (view.cat === 'All' || p.cats.indexOf(view.cat) !== -1) &&
      (!view.deals || p.deal) &&
      (!view.q || (p.name + ' ' + p.cats.join(' ')).toLowerCase().indexOf(view.q) !== -1));
    if (view.sort === 'low') list.sort((a, b) => a.price - b.price);
    if (view.sort === 'high') list.sort((a, b) => b.price - a.price);
    if (view.sort === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }
  function showProducts(scroll) {
    const list = filtered();
    let title = view.deals ? "Today's Deals" : (view.cat === 'All' ? 'All Products' : view.cat);
    if (view.q) title = 'Results for "' + view.q + '"' + (view.cat !== 'All' ? ' in ' + view.cat : '');
    $('#productsTitle').textContent = title + ' (' + list.length + ')';
    $('#sortSelect').value = view.sort;
    $('#productsGrid').innerHTML = list.length ? list.map(p => `
      <article class="product-card">
        <div class="product-img ${p.fit === 'contain' ? 'contain' : ''}" data-view="${p.id}" title="Click to view">
          <img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" onerror="this.style.visibility='hidden'">
          ${p.deal ? '<span class="badge">Deal</span>' : ''}</div>
        <h3 data-view="${p.id}">${esc(p.name)}</h3>
        <p class="product-cat">${esc(p.cats[0])}</p>
        <p class="price">${money(p.price)}</p>
        <button class="btn btn-block" data-add="${p.id}">Add to Cart</button>
      </article>`).join('')
      : '<p class="no-results">No products found. Try a different search.</p>';
    $('#products').hidden = false;
    if (scroll) $('#products').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function openCategory(cat) {
    view.cat = cat; view.q = ''; view.deals = false; view.sort = 'default';
    $('.search-box select').value = 'All';
    $('.search-box input').value = '';
    closeAll();
    showProducts(true);
  }
  function catOf(box) {
    const name = $('h2', box).textContent.trim().toLowerCase();
    return CATEGORIES.find(c => c.toLowerCase() === name) || 'All';
  }

  /* ---------- account / user ---------- */
  function renderUser() {
    const t = T[lang];
    $('.nav-account .small-text').textContent = user ? t.helloUser(user.name.split(' ')[0]) : t.hello;
  }
  function openAccount(note) {
    if (user) {
      openModal(`<h2>Your Account</h2>
        <p><b>${esc(user.name)}</b><br>${esc(user.email)}</p>
        <div class="btn-row">
          <button class="btn" data-action="orders">Your orders</button>
          <button class="btn-ghost" data-action="signout">Sign out</button>
        </div>`);
    } else {
      openModal(`<h2>Sign in</h2>
        ${note ? '<p class="note">' + esc(note) + '</p>' : '<p>Enter your details to continue.</p>'}
        <form data-form="signin" novalidate>
          <label>Your name<input name="name" type="text" autocomplete="name" placeholder="e.g. Krish Rathi"></label>
          <label>Email<input name="email" type="email" autocomplete="email" placeholder="you@example.com"></label>
          <p class="form-error" aria-live="polite"></p>
          <button class="btn btn-block" type="submit">Continue</button>
        </form>`);
    }
  }
  function openOrders() {
    if (!orders.length) {
      openModal(`<h2>Your Orders</h2><p>You have not placed any orders yet.</p>
        <button class="btn" data-action="shop">Start shopping</button>`);
      return;
    }
    openModal(`<h2>Your Orders</h2><div class="orders-list">` + orders.map(o => `
      <div class="order">
        <div class="order-head"><b>${esc(o.id)}</b><span>${esc(o.date)}</span></div>
        <ul>${o.items.map(i => `<li>${esc(i.name)} × ${i.qty} — ${money(i.price * i.qty)}</li>`).join('')}</ul>
        <div class="order-foot"><span>Delivered to ${esc(o.to)}</span><b>${money(o.total)}</b></div>
      </div>`).join('') + `</div>`);
  }

  /* ---------- other modals ---------- */
  function openLocation() {
    openModal(`<h2>Choose your location</h2>
      <p>Enter your city or PIN code to see delivery options.</p>
      <form data-form="location" novalidate>
        <label>City / PIN code<input name="place" type="text" value="${esc(place === 'India' ? '' : place)}" placeholder="e.g. Greater Noida 201310"></label>
        <p class="form-error" aria-live="polite"></p>
        <button class="btn btn-block" type="submit">Apply</button>
      </form>`);
  }
  function openService() {
    openModal(`<h2>Customer Service</h2>
      <p>Tell us how we can help.</p>
      <form data-form="service" novalidate>
        <label>Topic<select name="topic">
          <option>Order issue</option><option>Returns &amp; refunds</option>
          <option>Payment problem</option><option>Other</option></select></label>
        <label>Message<textarea name="message" rows="4" placeholder="Describe your issue..."></textarea></label>
        <p class="form-error" aria-live="polite"></p>
        <button class="btn btn-block" type="submit">Submit</button>
      </form>`);
  }
  function openInfoForm(title, text, btn) {
    openModal(`<h2>${esc(title)}</h2><p>${esc(text)}</p>
      <form data-form="info" data-title="${esc(title)}" novalidate>
        <label>Name<input name="name" type="text" value="${user ? esc(user.name) : ''}"></label>
        <label>Email<input name="email" type="email" value="${user ? esc(user.email) : ''}"></label>
        <p class="form-error" aria-live="polite"></p>
        <button class="btn btn-block" type="submit">${esc(btn)}</button>
      </form>`);
  }
  function openGift() {
    openModal(`<h2>Gift Cards</h2><p>Pick an amount and add it to your cart.</p>
      <div class="gift-grid">${GIFT_AMOUNTS.map(a =>
        `<button class="gift-btn" data-add="gift-${a}"><i class="fa-solid fa-gift"></i> ${money(a)}</button>`).join('')}
      </div>`);
  }
  function openQuickView(id) {
    const p = findItem(id);
    if (!p) return;
    openModal(`<div class="quick">
      <div class="quick-img ${p.fit === 'contain' ? 'contain' : ''}"><img src="${esc(p.img)}" alt="${esc(p.name)}"></div>
      <h2>${esc(p.name)}</h2>
      <p class="product-cat">${esc(p.cats.join(' · '))}</p>
      <p class="price">${money(p.price)}</p>
      <button class="btn btn-block" data-add="${p.id}">Add to Cart</button></div>`);
  }
  function openShipping() {
    openModal(`<h2>Shipping Rates</h2>
      <p>Orders of ₹999 or more: <b>FREE delivery</b>.<br>Orders below ₹999: <b>₹49</b> delivery fee.</p>`);
  }
  function showDeals() {
    view.cat = 'All'; view.q = ''; view.deals = true; view.sort = 'low';
    closeAll(); showProducts(true);
  }

  /* ---------- side menu (All) ---------- */
  function renderMenu() {
    $('#menuHello').textContent = user ? T[lang].helloUser(user.name.split(' ')[0]) : T[lang].hello;
    $('#menuBody').innerHTML = `
      <h3>Shop by Category</h3>
      <button class="menu-item" data-cat="All">All Products</button>
      ${CATEGORIES.map(c => `<button class="menu-item" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}
      <h3>Help &amp; Settings</h3>
      <button class="menu-item" data-action="deals">Today's Deals</button>
      <button class="menu-item" data-action="orders">Your Orders</button>
      <button class="menu-item" data-action="account">Your Account</button>
      <button class="menu-item" data-action="service">Customer Service</button>`;
  }

  /* ---------- language ---------- */
  function applyLang() {
    const t = T[lang];
    $('.nav-address .small-text').textContent = t.deliver;
    $('.search-box input').placeholder = t.search;
    $('.nav-language span').textContent = t.lang;
    $('.nav-orders .small-text').textContent = t.returns;
    $('.nav-orders .nav-bold').textContent = t.orders;
    $('.nav-cart > span').textContent = t.cart;
    $('.nav-account .nav-bold').firstChild.nodeValue = t.account + ' ';
    $$('.panel-links a').forEach((a, i) => { a.textContent = t.links[i]; });
    $('.panel-menu span').textContent = t.all;
    $('.hero-message p').textContent = t.hero;
    $('.hero-message a').textContent = t.heroLink;
    document.documentElement.lang = lang;
    renderUser();
  }

  /* ---------- actions ---------- */
  function doAction(name) {
    switch (name) {
      case 'shop': closeAll(); $('.shop-section').scrollIntoView({ behavior: 'smooth' }); break;
      case 'checkout': checkout(); break;
      case 'orders': openOrders(); break;
      case 'account': openAccount(); break;
      case 'service': openService(); break;
      case 'deals': showDeals(); break;
      case 'signout':
        user = null; store.set('user', null); renderUser(); closeAll(); toast('You have been signed out.');
        break;
    }
  }

  const FOOTER_ACTIONS = {
    'Your Account': () => openAccount(),
    'Your Orders': () => openOrders(),
    'Help': () => openService(),
    'Shipping Rates': () => openShipping(),
    'Sell on K.K.': () => openInfoForm('Sell on K.K.', 'Leave your details and our seller team will contact you.', 'Request a call'),
    'Sell Products': () => openInfoForm('Sell Products', 'Leave your details and our seller team will contact you.', 'Request a call'),
    'Become an Affiliate': () => openInfoForm('Become an Affiliate', 'Join our affiliate program and earn on every sale you refer.', 'Join now'),
    'Advertise Your Products': () => openInfoForm('Advertise Your Products', 'Tell us about your brand and we will get in touch.', 'Get in touch')
  };

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    let el;

    // never jump to the top because of href="#"
    const anchor = t.closest('a[href="#"]');
    if (anchor) e.preventDefault();

    if ((el = t.closest('[data-view]'))) { openQuickView(el.dataset.view); return; }
    if ((el = t.closest('[data-add]'))) { addToCart(el.dataset.add); return; }
    if ((el = t.closest('[data-qty]'))) { changeQty(el.dataset.id, Number(el.dataset.qty)); return; }
    if ((el = t.closest('[data-remove]'))) { removeItem(el.dataset.remove); return; }
    if ((el = t.closest('[data-action]'))) { doAction(el.dataset.action); return; }
    if ((el = t.closest('[data-cat]'))) { openCategory(el.dataset.cat); return; }
    if (t.closest('.modal-close') || t.closest('.drawer-close') || t === overlay || t === modal) { closeAll(); return; }

    // category cards + "See more"
    if ((el = t.closest('.shop-box'))) { openCategory(catOf(el)); return; }

    // hero button
    if (t.closest('.hero-message a')) { $('.shop-section').scrollIntoView({ behavior: 'smooth' }); return; }

    // header
    if (t.closest('.nav-logo')) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (t.closest('.nav-address')) { openLocation(); return; }
    if (t.closest('.nav-language')) {
      lang = lang === 'en' ? 'hi' : 'en';
      store.set('lang', lang); applyLang();
      toast(lang === 'en' ? 'Language: English' : 'भाषा: हिन्दी');
      return;
    }
    if (t.closest('.nav-account')) { openAccount(); return; }
    if (t.closest('.nav-orders')) { openOrders(); return; }
    if (t.closest('.nav-cart')) { openDrawer('#cartDrawer'); return; }
    if (t.closest('.panel-menu')) { openDrawer('#menuDrawer'); return; }

    // second navbar links
    if ((el = t.closest('.panel-links a'))) {
      const i = $$('.panel-links a').indexOf(el);
      if (i === 0) showDeals();
      else if (i === 1) openService();
      else if (i === 2) openInfoForm('Gift Registry', 'Create a registry for weddings, birthdays and more.', 'Create registry');
      else if (i === 3) openGift();
      else if (i === 4) openInfoForm('Sell on K.K.', 'Leave your details and our seller team will contact you.', 'Request a call');
      return;
    }

    // footer
    if (t.closest('.back-top')) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if ((el = t.closest('.footer-column a'))) {
      const name = el.textContent.trim();
      if (FOOTER_ACTIONS[name]) FOOTER_ACTIONS[name]();
      else toast('"' + name + '" page is not available in this demo.');
      return;
    }
  });

  // search
  $('.search-box').addEventListener('submit', e => {
    e.preventDefault();
    view.cat = $('.search-box select').value;
    view.q = $('.search-box input').value.trim().toLowerCase();
    view.deals = false;
    showProducts(true);
  });

  // sort + clear filter
  $('#sortSelect').addEventListener('change', e => { view.sort = e.target.value; showProducts(false); });
  $('#clearFilter').addEventListener('click', () => {
    view.cat = 'All'; view.q = ''; view.deals = false; view.sort = 'default';
    $('.search-box select').value = 'All';
    $('.search-box input').value = '';
    showProducts(false);
  });

  // forms inside the modal
  document.addEventListener('submit', e => {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    const fd = new FormData(form);
    const err = $('.form-error', form);
    const fail = msg => { err.textContent = msg; };
    const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

    switch (form.dataset.form) {
      case 'signin': {
        const name = String(fd.get('name') || '').trim();
        const email = String(fd.get('email') || '').trim();
        if (name.length < 2) return fail('Please enter your name.');
        if (!emailOk(email)) return fail('Please enter a valid email address.');
        user = { name, email };
        store.set('user', user);
        renderUser();
        toast('Welcome, ' + name.split(' ')[0] + '!');
        if (pendingCheckout) { pendingCheckout = false; openDrawer('#cartDrawer'); } else closeAll();
        break;
      }
      case 'location': {
        const v = String(fd.get('place') || '').trim();
        if (v.length < 3) return fail('Please enter a city or PIN code.');
        place = v.slice(0, 30);
        store.set('place', place);
        $('.location p').textContent = place;
        closeAll();
        toast('Delivery location updated.');
        break;
      }
      case 'service': {
        const msg = String(fd.get('message') || '').trim();
        if (msg.length < 5) return fail('Please describe your issue in a few words.');
        const ticket = 'CS' + Math.floor(10000 + Math.random() * 90000);
        openModal(`<div class="center"><i class="fa-solid fa-circle-check big-ok"></i>
          <h2>Request received</h2><p>Your ticket number is <b>${ticket}</b>. We will reply soon.</p></div>`);
        break;
      }
      case 'info': {
        const name = String(fd.get('name') || '').trim();
        const email = String(fd.get('email') || '').trim();
        if (name.length < 2) return fail('Please enter your name.');
        if (!emailOk(email)) return fail('Please enter a valid email address.');
        const reqs = store.get('requests', []);
        reqs.push({ type: form.dataset.title, name, email });
        store.set('requests', reqs);
        openModal(`<div class="center"><i class="fa-solid fa-circle-check big-ok"></i>
          <h2>Thank you, ${esc(name.split(' ')[0])}!</h2><p>We have received your request.</p></div>`);
        break;
      }
    }
  });

  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

  /* ---------- init ---------- */
  updateBadge();
  $('.location p').textContent = place;
  applyLang();
})();
