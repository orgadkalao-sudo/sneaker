// ==========================================
// SNEAKERS PRO - MAIN JAVASCRIPT
// ==========================================


// ==============================
// DONNÉES STORE
// ==============================

const Store = {
    products: [
        { id: 1, name: "Nike Air Max 90", category: "sport", price: 45000, stock: 15, emoji: "👟", description: "Baskets sport confort" },
        { id: 2, name: "Mocassin Cuir", category: "homme", price: 35000, stock: 10, emoji: "👞", description: "Style classe" },
        { id: 3, name: "Escarpins", category: "sandales", price: 28000, stock: 12, emoji: "👞", description: "Élégance totale" }
    ],

    cart: [],
    orders: [],
    settings: {
        name: "Sneakers Pro",
        phone: "+22800000000",
        deliveryFee: 2000
    }
};


// ==============================
// AFFICHAGE PRODUITS
// ==============================

function renderProducts() {
    const grid = document.getElementById("productsGrid");
    if (!grid) return;

    grid.innerHTML = Store.products.map(p => `
        <div class="product-card">
            <div class="product-img">${p.emoji}</div>
            <h3>${p.name}</h3>
            <p>${formatPrice(p.price)}</p>
            <button onclick="addToCart(${p.id})">Ajouter au panier</button>
        </div>
    `).join("");
}


// ==============================
// PANIER
// ==============================

function addToCart(id) {
    const product = Store.products.find(p => p.id === id);
    if (!product) return;

    const existing = Store.cart.find(i => i.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        Store.cart.push({ ...product, quantity: 1 });
    }

    updateCart();
    showToast("Produit ajouté");
}

function updateCart() {
    const container = document.getElementById("cartItems");
    if (!container) return;

    if (Store.cart.length === 0) {
        container.innerHTML = "<p>Panier vide</p>";
        updateCartTotal();
        return;
    }

    container.innerHTML = Store.cart.map(item => `
        <div class="cart-item">
            <span>${item.name}</span>
            <span>${item.quantity}</span>
            <button onclick="updateQuantity(${item.id},1)">+</button>
            <button onclick="updateQuantity(${item.id},-1)">-</button>
        </div>
    `).join("");

    updateCartTotal();
}

function updateQuantity(id, change) {
    const item = Store.cart.find(i => i.id === id);
    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeFromCart(id);
    } else {
        updateCart();
    }
}

function removeFromCart(id) {
    Store.cart = Store.cart.filter(i => i.id !== id);
    updateCart();
}

function updateCartTotal() {
    const total = Store.cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const el = document.getElementById("cartTotal");
    if (el) el.textContent = formatPrice(total);
}


// ==============================
// AFFICHAGE PANIER
// ==============================

function toggleCart() {
    document.getElementById("cartSidebar")?.classList.toggle("active");
    document.getElementById("overlay")?.classList.toggle("active");
}


// ==============================
// PAIEMENT SIMULÉ
// ==============================

function showPayment() {
    if (Store.cart.length === 0) {
        showToast("Panier vide", "error");
        return;
    }

    const total = Store.cart.reduce((s, i) => s + i.price * i.quantity, 0);
    document.getElementById("paymentAmount").textContent = formatPrice(total);
    document.getElementById("paymentModal").classList.add("active");
    document.getElementById("btnPayment").addEventListener("click", showPayment);
}

function processPayment() {

    const phone = document.getElementById("phoneNumber").value;
    if (!phone || phone.length < 8) {
        alert("Numéro invalide");
        return;
    }

    const btn = document.querySelector(".confirm-payment");
    btn.disabled = true;
    btn.innerText = "Traitement...";

    setTimeout(() => {

        const order = {
            id: "CMD" + Date.now(),
            items: [...Store.cart],
            total: Store.cart.reduce((s, i) => s + i.price * i.quantity, 0),
            phone,
            date: new Date().toLocaleString(),
            status: "Payée"
        };

        Store.orders.push(order);
        Store.cart = [];

        updateCart();
        updateAdminStats();

        document.getElementById("paymentModal").classList.remove("active");
        document.getElementById("successMessage").classList.add("active");

        btn.disabled = false;
        btn.innerText = "Confirmer paiement";

    }, 2000);
}


// ==============================
// ADMIN
// ==============================

function loginAdmin() {
    const user = document.getElementById("adminUser").value;
    const pass = document.getElementById("adminPass").value;

    if (user === "sneaker pro" && pass === "sneaker pro 228") {
        document.getElementById("adminPanel").classList.add("active");
        updateAdminStats();
        showToast("Bienvenue Admin");
    } else {
        alert("Identifiants incorrects");
    }
}

function logoutAdmin() {
    document.getElementById("adminPanel").classList.remove("active");
    document.getElementById("adminLoginModal").classList.add("active");
    showToast("Déconnecté");
}

function showAdminTab(tab) {
    document.querySelectorAll(".admin-tab").forEach(t => t.classList.add("hidden"));
    document.getElementById("admin-" + tab).classList.remove("hidden");

    document.querySelectorAll(".admin-nav a").forEach(a => a.classList.remove("active"));
    document.querySelector(`.admin-nav a[onclick="showAdminTab('${tab}')"]`).classList.add("active");
}

function updateAdminStats() {
    const totalSales = Store.orders.reduce((s, o) => s + o.total, 0);

    document.getElementById("totalSales").textContent = formatPrice(totalSales);
    document.getElementById("totalOrders").textContent = Store.orders.length;
}


// ==============================
// UTILITAIRES
// ==============================

function formatPrice(price) {
    return price.toLocaleString("fr-FR") + " FCFA";
}

function showToast(message, type = "success") {

    const toast = document.createElement("div");
    toast.textContent = message;

    toast.style.position = "fixed";
    toast.style.bottom = "20px";
    toast.style.left = "50%";
    toast.style.transform = "translateX(-50%)";
    toast.style.background = type === "error" ? "#e63946" : "#2a9d8f";
    toast.style.color = "white";
    toast.style.padding = "12px 25px";
    toast.style.borderRadius = "30px";
    toast.style.zIndex = "9999";

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
}


// ==============================
// INIT
// ==============================

document.addEventListener("DOMContentLoaded", () => {
    renderProducts();
    updateCart();
});