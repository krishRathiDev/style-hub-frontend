/* ================= PRODUCT DATA (static array of objects) ================= */
const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        price: 2499,
        originalPrice: 3499,
        discount: 29,
        description: "Comfortable wireless headphones with clear sound and deep bass.",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
        category: "Electronics",
        rating: 4.5,
        inStock: true
    },
    {
        id: 2,
        name: "Smart Watch",
        price: 1999,
        originalPrice: 2999,
        discount: 33,
        description: "A stylish smartwatch for fitness tracking and daily use.",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
        category: "Accessories",
        rating: 4.2,
        inStock: true
    },
    {
        id: 3,
        name: "Running Shoes",
        price: 1799,
        originalPrice: 2499,
        discount: 28,
        description: "Lightweight running shoes designed for comfort and everyday workouts.",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",
        category: "Footwear",
        rating: 4.4,
        inStock: true
    },
    {
        id: 4,
        name: "Travel Backpack",
        price: 1299,
        originalPrice: 1999,
        discount: 35,
        description: "A spacious backpack suitable for college, office, and travel.",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",
        category: "Bags",
        rating: 4.3,
        inStock: true
    },
    {
        id: 5,
        name: "Digital Camera",
        price: 15999,
        originalPrice: 18999,
        discount: 16,
        description: "Capture memorable moments with a compact digital camera.",
        image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500",
        category: "Electronics",
        rating: 4.6,
        inStock: true
    },
    {
        id: 6,
        name: "Sunglasses",
        price: 899,
        originalPrice: 1499,
        discount: 40,
        description: "Modern sunglasses with a stylish frame for everyday wear.",
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500",
        category: "Fashion",
        rating: 4.1,
        inStock: true
    },
    {
        id: 7,
        name: "Coffee Maker",
        price: 3499,
        originalPrice: 4499,
        discount: 22,
        description: "Prepare fresh coffee at home with this easy-to-use coffee maker.",
        image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500",
        category: "Home Appliances",
        rating: 4.4,
        inStock: false
    }
];

/* ================= STATE ================= */
// cart = [{ id: productId, qty: number }]
let cart = [];

/* ================= HELPERS ================= */
const $ = (id) => document.getElementById(id);
const formatPrice = (n) => "₹ " + n.toLocaleString("en-IN");
const getProduct = (id) => products.find((p) => p.id === id);

const FALLBACK_IMG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="300"><rect width="100%" height="100%" fill="#dfe3e6"/><text x="50%" y="50%" fill="#8a949c" font-family="sans-serif" font-size="20" text-anchor="middle">Image unavailable</text></svg>'
    );

/* ================= RENDER PRODUCTS ================= */
function renderProducts() {
    const grid = $("productGrid");
    grid.innerHTML = "";
    products.forEach((p) => {
        const col = document.createElement("div");
        col.className = "col";
        col.innerHTML = `
            <div class="card product-card ${p.inStock ? "" : "out-of-stock"}">
                <div class="img-wrap">
                    ${p.inStock ? "" : '<span class="stock-badge">OUT OF STOCK</span>'}
                    <img src="${p.image}" alt="${p.name}" loading="lazy"
                         onerror="this.onerror=null;this.src='${FALLBACK_IMG}'">
                </div>
                <div class="card-body p-3 d-flex flex-column">
                    <div class="d-flex justify-content-between align-items-start gap-2">
                        <h3 class="product-name">${p.name}</h3>
                        <span class="rating"><span class="star">★</span> ${p.rating}</span>
                    </div>
                    <div class="text-muted" style="font-size:.7rem;">${p.category}</div>
                    <p class="product-desc">${p.description}</p>
                    <div class="d-flex justify-content-between align-items-center mb-3 mt-auto">
                        <div>
                            <span class="price">${formatPrice(p.price)}</span>
                            <span class="orig-price">${formatPrice(p.originalPrice)}</span>
                        </div>
                        <span class="discount-badge">${p.discount}% OFF</span>
                    </div>
                    <button class="btn btn-brand w-100 add-btn" data-id="${p.id}" ${p.inStock ? "" : "disabled"}>
                        ${p.inStock ? "Add to Cart" : "Out of Stock"}
                    </button>
                </div>
            </div>`;
        grid.appendChild(col);
    });
}

/* ================= CART LOGIC ================= */
function addToCart(id) {
    const product = getProduct(id);
    if (!product || !product.inStock) return;          // out-of-stock items can't be added
    const existing = cart.find((item) => item.id === id);
    if (existing) existing.qty += 1;                   // same product -> increase quantity
    else cart.push({ id, qty: 1 });
    openCart();
    renderCart();
}

function changeQty(id, delta) {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) removeFromCart(id);
    else renderCart();
}

function removeFromCart(id) {
    cart = cart.filter((i) => i.id !== id);
    renderCart();
}

function openCart() { $("cartPanel").classList.add("open"); }
function closeCart() { $("cartPanel").classList.remove("open"); }

/* ================= RENDER CART ================= */
function renderCart() {
    const list = $("cartItems");
    let totalItems = 0;
    let grandTotal = 0;

    if (cart.length === 0) {
        list.innerHTML = '<div class="cart-empty">Your cart is empty.<br>Add a product to get started.</div>';
    } else {
        list.innerHTML = cart.map((item) => {
            const p = getProduct(item.id);
            const subtotal = p.price * item.qty;
            totalItems += item.qty;
            grandTotal += subtotal;
            return `
                <div class="cart-item">
                    <img src="${p.image}" alt="${p.name}" onerror="this.onerror=null;this.src='${FALLBACK_IMG}'">
                    <div class="info">
                        <div class="d-flex justify-content-between">
                            <span class="name">${p.name}</span>
                            <button class="remove-btn" data-action="remove" data-id="${p.id}" aria-label="Remove ${p.name}">Remove</button>
                        </div>
                        <div>${formatPrice(p.price)}</div>
                        <div class="d-flex align-items-center gap-2 my-1">
                            <span>Quantity:</span>
                            <button class="qty-btn" data-action="dec" data-id="${p.id}" aria-label="Decrease quantity">−</button>
                            <span class="fw-semibold">${item.qty}</span>
                            <button class="qty-btn" data-action="inc" data-id="${p.id}" aria-label="Increase quantity">+</button>
                        </div>
                        <div class="d-flex justify-content-between">
                            <span>Subtotal:</span><span class="fw-semibold">${formatPrice(subtotal)}</span>
                        </div>
                    </div>
                </div>`;
        }).join("");
    }

    $("totalItems").textContent = totalItems;
    $("grandTotal").textContent = formatPrice(grandTotal);
    $("cartBadge").textContent = totalItems;
    $("checkoutBtn").disabled = cart.length === 0;
}

/* ================= EVENTS (event delegation) ================= */
$("productGrid").addEventListener("click", (e) => {
    const btn = e.target.closest(".add-btn");
    if (btn) addToCart(Number(btn.dataset.id));
});

$("cartItems").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    if (action === "inc") changeQty(id, 1);
    if (action === "dec") changeQty(id, -1);
    if (action === "remove") removeFromCart(id);
});

$("cartToggle").addEventListener("click", () => $("cartPanel").classList.toggle("open"));
$("cartClose").addEventListener("click", closeCart);

$("checkoutBtn").addEventListener("click", () => {
    if (cart.length === 0) return;
    alert("Order placed! Grand Total: " + $("grandTotal").textContent);
    cart = [];
    renderCart();
    closeCart();
});

/* ================= INIT ================= */
renderProducts();
renderCart();
