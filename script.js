/* =========================================
   DATA PRODUK
========================================= */

const defaultProducts = [

    {
        id: 1,

        name: "Chocoberry",

        price: 35000,

        image: "img/choco.jpeg",

        description:
            "Perpaduan strawberry segar dengan cokelat premium."
    },

    {
        id: 2,

        name: "Chocoberry Kunafa",

        price: 45000,

        image: "img/kunafa.jpeg",

        description:
            "Perpaduan strawberry, cokelat premium dan kunafa renyah."
    },

    {
        id: 3,

        name: "Chocoberry Chewy",

        price: 55000,

        image: "img/chewy.jpeg",

        description:
            "Perpaduan strawberry segar dengan cokelat premium yang creamy, manis dan lezat."
    }



];

const defaultPromos = [
    { id: 1, name: "Bundling Strawberry Coklat (2 Cup)", price: 50000, image: "img/iklan1.jpeg", badge: "FAVORIT BERDUA" },
    { id: 2, name: "Paket Bucin Strawberry Coklat + Kunafa", price: 35000, image: "img/iklan2.jpeg", badge: "PAKET SPESIAL" }
];
let products = JSON.parse(localStorage.getItem("chocoberryProducts") || "null") || defaultProducts;
let promos = JSON.parse(localStorage.getItem("chocoberryPromos") || "null") || defaultPromos;

function getBuyerAccounts() {
    return JSON.parse(localStorage.getItem("chocoberryBuyerAccounts") || "[]");
}

function getCurrentBuyer() {
    const username = sessionStorage.getItem("chocoberryBuyerUsername");
    return getBuyerAccounts().find(account => account.username === username) || null;
}

function showAppAlert(message) {
    let modal = document.getElementById("app-alert-modal");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "app-alert-modal";
        modal.className = "app-alert-modal";
        modal.setAttribute("role", "alertdialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-labelledby", "app-alert-title");
        modal.innerHTML = `<div class="app-alert-box"><div class="app-alert-icon" aria-hidden="true">!</div><h2 id="app-alert-title">Perhatian</h2><p class="app-alert-message"></p><button type="button" class="app-alert-button">Mengerti</button></div>`;
        document.body.appendChild(modal);
        const close = () => modal.classList.remove("active");
        modal.querySelector(".app-alert-button").addEventListener("click", close);
        modal.addEventListener("click", event => { if (event.target === modal) close(); });
        document.addEventListener("keydown", event => { if (event.key === "Escape") close(); });
    }
    modal.querySelector(".app-alert-message").textContent = message;
    modal.classList.add("active");
    modal.querySelector(".app-alert-button").focus();
}

function showAppConfirm(message) {
    return new Promise(resolve => {
        let modal = document.getElementById("app-confirm-modal");
        if (!modal) {
            modal = document.createElement("div");
            modal.id = "app-confirm-modal";
            modal.className = "app-alert-modal";
            modal.setAttribute("role", "alertdialog");
            modal.setAttribute("aria-modal", "true");
            modal.setAttribute("aria-labelledby", "app-confirm-title");
            modal.innerHTML = `<div class="app-alert-box"><div class="app-alert-icon" aria-hidden="true">?</div><h2 id="app-confirm-title">Konfirmasi Pesanan</h2><p class="app-alert-message"></p><div class="app-confirm-actions"><button type="button" class="app-confirm-cancel">Batal</button><button type="button" class="app-confirm-accept">Lanjutkan</button></div></div>`;
            document.body.appendChild(modal);
        }

        const finish = confirmed => {
            modal.classList.remove("active");
            modal.querySelector(".app-confirm-cancel").removeEventListener("click", cancel);
            modal.querySelector(".app-confirm-accept").removeEventListener("click", accept);
            modal.removeEventListener("click", outsideClick);
            document.removeEventListener("keydown", keydown);
            resolve(confirmed);
        };
        const cancel = () => finish(false);
        const accept = () => finish(true);
        const outsideClick = event => { if (event.target === modal) cancel(); };
        const keydown = event => { if (event.key === "Escape") cancel(); };

        modal.querySelector(".app-alert-message").textContent = message;
        modal.querySelector(".app-confirm-cancel").addEventListener("click", cancel);
        modal.querySelector(".app-confirm-accept").addEventListener("click", accept);
        modal.addEventListener("click", outsideClick);
        document.addEventListener("keydown", keydown);
        modal.classList.add("active");
        modal.querySelector(".app-confirm-accept").focus();
    });
}


/* =========================================
   LOAD CART
========================================= */

let cart =
    JSON.parse(
        localStorage.getItem(
            "chocoberryCart"
        )
    ) || [];

/* =========================================
   SAVE CART
========================================= */

function saveCart() {

    localStorage.setItem(
        "chocoberryCart",
        JSON.stringify(cart)
    );

}


/* =========================================
   FORMAT RUPIAH
========================================= */

function rupiah(value) {

    return new Intl.NumberFormat(
        "id-ID",
        {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0
        }
    ).format(value);

}


/* =========================================
   CART COUNT
========================================= */

function updateCartCount() {

    const element =
        document.getElementById(
            "cart-count"
        );


    if (!element) return;


    const total =
        cart.reduce(
            (sum, item) =>
                sum + item.quantity,
            0
        );


    element.textContent = total;

}


/* =========================================
   ADD TO CART
========================================= */

function addToCart(id) {

    const product =
        products.find(
            product => product.id === id
        );


    if (!product) return;


    const existing =
        cart.find(
            item => item.id === id
        );


    if (existing) {

        existing.quantity++;

    } else {

        cart.push({

            id: product.id,

            name: product.name,

            price: product.price,

            image: product.image,

            quantity: 1,

            selected: false

        });

    }


    saveCart();

    updateCartCount();


   showCartSuccess(product.name);

}

function addPromoToCart(promoId) {

    const promo = promos.find(item => item.id === Number(promoId));
    if (!promo) return;

    const cartId = 10000 + promo.id;
    const existing = cart.find(item => item.id === cartId);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            ...promo,
            id: cartId,
            quantity: 1,
            selected: false
        });
    }

    saveCart();
    updateCartCount();
    showCartSuccess(promo.name);
}

function showCartSuccess(productName) {

    const modal = document.getElementById("cart-success-modal");

    if (!modal) return;

    const message = modal.querySelector(".cart-success-message");

    if (message) {
        message.textContent =
            productName + " berhasil ditambahkan ke keranjang.";
    }

    modal.classList.add("active");

    setTimeout(() => {
        modal.classList.remove("active");
    }, 2500);
}


/* =========================================
   CHANGE QUANTITY
========================================= */

function changeQuantity(id, amount) {

    const item =
        cart.find(
            item => item.id === id
        );


    if (!item) return;


    item.quantity += amount;


    if (item.quantity <= 0) {

        cart =
            cart.filter(
                item => item.id !== id
            );

    }


    saveCart();

    renderCart();

    updateCartCount();

}


/* =========================================
   REMOVE PRODUCT
========================================= */

function removeFromCart(id) {

    cart =
        cart.filter(
            item => item.id !== id
        );


    saveCart();

    renderCart();

    updateCartCount();

}


/* =========================================
   SELECT PRODUCT
========================================= */

function toggleProduct(id) {

    const item =
        cart.find(
            item => item.id === id
        );


    if (!item) return;


    item.selected =
        !item.selected;


    saveCart();

    renderCart();

}


/* =========================================
   GET SELECTED
========================================= */

function selectedItems() {

    return cart.filter(
        item => item.selected
    );

}


/* =========================================
   TOTAL
========================================= */

function getTotal(items) {

    return items.reduce(
        (total, item) => {

            return total +
                item.price *
                item.quantity;

        },
        0
    );

}


/* =========================================
   RENDER CART
========================================= */

function renderCart() {

    const container =
        document.getElementById(
            "cart-container"
        );


    if (!container) return;


    if (cart.length === 0) {

        container.innerHTML = `

            <div class="empty-box">

                <div class="empty-icon">
                    🛒
                </div>

                <h3>
                    Keranjang masih kosong
                </h3>

                <p>
                    Yuk pilih produk favoritmu.
                </p>

                <a
                    href="index.html"
                    class="primary-button">

                    Lihat Menu

                </a>

            </div>

        `;

        return;
    }


    let html = "";


    cart.forEach(item => {

        html += `

            <div class="cart-item">

                <input
                    type="checkbox"

                    class="cart-checkbox"

                    ${item.selected ? "checked" : ""}

                    onchange="
                        toggleProduct(${item.id})
                    "
                >


                <div class="cart-image">

                    <img
                        src="${item.image}"
                        alt="${item.name}"
                    >

                </div>


                <div class="cart-info">

                    <h3>
                        ${item.name}
                    </h3>

                    <p>
                        ${rupiah(item.price)}
                    </p>

                </div>


                <div class="quantity">

                    <button
                        onclick="
                            changeQuantity(
                                ${item.id},
                                -1
                            )
                        ">

                        −

                    </button>


                    <span>
                        ${item.quantity}
                    </span>


                    <button
                        onclick="
                            changeQuantity(
                                ${item.id},
                                1
                            )
                        ">

                        +

                    </button>

                </div>


                <button
                    class="remove-button"

                    onclick="
                        removeFromCart(
                            ${item.id}
                        )
                    ">

                    🗑️

                </button>

            </div>

        `;

    });


    const selected =
        selectedItems();


    const total =
        getTotal(selected);


    html += `

        <div class="cart-summary">

            <div>

                <small>
                    Total produk dipilih
                </small>

                <strong>
                    ${rupiah(total)}
                </strong>

            </div>


            <button
                onclick="checkout()"
                class="checkout-button">

                Checkout

            </button>

        </div>

    `;


    container.innerHTML = html;

}


/* =========================================
   CHECKOUT
========================================= */

function checkout() {

    const selected =
        selectedItems();


    if (selected.length === 0) {

        showAppAlert(
            "Silakan pilih minimal satu produk."
        );

        return;
    }


    localStorage.setItem(
        "checkoutItems",
        JSON.stringify(selected)
    );

    window.location.href = "checkout.html";
}

/* =========================================
   RENDER CHECKOUT
========================================= */

function renderCheckout() {

    const container =
        document.getElementById(
            "checkout-container"
        );


    if (!container) return;


    const items =
        JSON.parse(
            localStorage.getItem(
                "checkoutItems"
            )
        ) || [];

    const buyerAccount = getCurrentBuyer();


    if (items.length === 0) {

        container.innerHTML = `

            <div class="empty-box">

                <div class="empty-icon">
                    🛍️
                </div>

                <h3>
                    Tidak ada pesanan
                </h3>

                <p>
                    Silakan pilih produk dari keranjang.
                </p>

                <a
                    href="keranjang.html"
                    class="primary-button">

                    Kembali ke Keranjang

                </a>

            </div>

        `;

        return;
    }


    let html = `

        <form class="checkout-box" id="checkout-customer-form" onsubmit="return false;">

            <h3>Data Pemesan</h3>
            <label class="receipt-field">Nama<input name="customerName" required minlength="2" autocomplete="name" value="${escapeReceiptText(buyerAccount?.name || "")}"></label>
            <label class="receipt-field">Nomor WhatsApp<input name="customerPhone" type="tel" required autocomplete="tel" pattern="(?:\\+?62|0)8[0-9]{7,11}" title="Gunakan nomor Indonesia, misalnya 081234567890" value="${escapeReceiptText(buyerAccount?.phone || "")}"><small>Contoh: 081234567890</small></label>
            <label class="receipt-field">Alamat pengantaran<textarea name="customerAddress" required rows="3" autocomplete="street-address" placeholder="Masukkan alamat lengkap atau gunakan lokasi pin"></textarea></label>
            <input type="hidden" name="customerLocationUrl">
            <button type="button" class="secondary-button location-pin-button" onclick="useBuyerLocation()">📍 Gunakan lokasi saya</button>
            <small class="location-pin-help">Alamat otomatis mengikuti data peta yang tersedia; periksa kembali nomor rumah dan detailnya. Geocoding: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>.</small>

            <h3>
                Ringkasan Pesanan
            </h3>

    `;


    items.forEach(item => {

        const subtotal =
            item.price *
            item.quantity;


        html += `

            <div class="checkout-item">

                <div class="checkout-product">

                    <div class="checkout-thumb">
                        <img
                            src="${item.image}"
                            alt="${item.name}"
                        >
                    </div>

                    <div class="checkout-name">

                        <strong>
                            ${item.name}
                        </strong>

                        <br>

                        <small>
                            ${item.quantity} ×
                            ${rupiah(item.price)}
                        </small>

                    </div>

                </div>


                <div class="checkout-price">

                    ${rupiah(subtotal)}

                </div>

            </div>

        `;

    });


    const total =
        getTotal(items);

    html += `

            <div class="checkout-total">

                <strong>
                    Total Pembayaran
                </strong>

                <strong>
                    ${rupiah(total)}
                </strong>

            </div>

            <fieldset class="payment-methods">
                <legend>Metode Pembayaran</legend>
                <label class="payment-method-option">
                    <input type="radio" name="payment-method" value="transfer" required>
                    <span><strong>Transfer Bank</strong><small>Transfer manual ke rekening toko</small></span>
                </label>
                <label class="payment-method-option">
                    <input type="radio" name="payment-method" value="qris" required>
                    <span><strong>QRIS</strong><small>Bayar dengan aplikasi pembayaran</small></span>
                </label>
                <label class="payment-method-option">
                    <input type="radio" name="payment-method" value="cod" required>
                    <span><strong>Bayar saat diterima</strong><small>Bayar langsung ketika pesanan diterima</small></span>
                </label>
            </fieldset>


            <button
                type="button"
                onclick="pay()"
                class="pay-button">

                Bayar Sekarang

            </button>

        </form>

    `;


    container.innerHTML = html;

}


/* =========================================
   PAYMENT
========================================= */

async function pay() {

    const items =
        JSON.parse(
            localStorage.getItem(
                "checkoutItems"
            )
        ) || [];


    if (items.length === 0) return;

    const selectedPayment = document.querySelector('input[name="payment-method"]:checked');
    if (!selectedPayment) {
        showAppAlert("Silakan pilih metode pembayaran.");
        return;
    }
    const paymentLabels = { transfer: "Transfer Bank", qris: "QRIS", cod: "Bayar saat diterima" };
    const paymentLabel = paymentLabels[selectedPayment.value] || paymentLabels.transfer;
    const customerForm = document.getElementById("checkout-customer-form");
    if (!customerForm) return;
    const nameInput = customerForm.elements.customerName;
    const phoneInput = customerForm.elements.customerPhone;
    const addressInput = customerForm.elements.customerAddress;
    const locationUrlInput = customerForm.elements.customerLocationUrl;
    if (!nameInput.value.trim() || nameInput.validity.tooShort) {
        showAppAlert(!nameInput.value.trim() ? "Silakan isi nama terlebih dahulu." : "Nama harus terdiri dari minimal 2 karakter.");
        nameInput.focus();
        return;
    }
    if (!phoneInput.value.trim() || phoneInput.validity.patternMismatch) {
        showAppAlert(!phoneInput.value.trim() ? "Silakan isi nomor WhatsApp terlebih dahulu." : "Nomor WhatsApp tidak valid. Gunakan nomor Indonesia, misalnya 081234567890.");
        phoneInput.focus();
        return;
    }
    if (!addressInput.value.trim()) {
        showAppAlert("Silakan isi alamat pengantaran atau gunakan lokasi pin.");
        addressInput.focus();
        return;
    }
    const customer = {
        name: customerForm.elements.customerName.value.trim(),
        phone: customerForm.elements.customerPhone.value.trim(),
        address: addressInput.value.trim(),
        locationUrl: locationUrlInput.value
    };
    const receipt = {
        number: `CB-${Date.now().toString().slice(-8)}`,
        date: new Date().toLocaleString("id-ID"),
        buyerUsername: sessionStorage.getItem("chocoberryBuyerUsername"),
        customer,
        paymentMethod: paymentLabel,
        items,
        total: getTotal(items)
    };
    const confirmed = await showAppConfirm(
        `Periksa kembali pesanan sebelum diselesaikan.\n\nNama: ${customer.name}\nAlamat: ${customer.address}\nTotal: ${rupiah(receipt.total)}\nMetode pembayaran: ${paymentLabel}`
    );
    if (!confirmed) return;

    const orders = JSON.parse(localStorage.getItem("chocoberryOrders") || "[]");
    orders.unshift({ ...receipt, status: "Menunggu diproses" });
    localStorage.setItem("chocoberryOrders", JSON.stringify(orders));
    localStorage.setItem("chocoberryLastReceipt", JSON.stringify(receipt));
    const orderDetails = document.getElementById("success-order-details");
    if (orderDetails) orderDetails.textContent = `No. ${receipt.number}\nNama: ${customer.name}\nWhatsApp: ${customer.phone}\nAlamat: ${customer.address}\nTotal: ${rupiah(receipt.total)}\nMetode pembayaran: ${paymentLabel}`;
    const ids =
        items.map(
            item => item.id
        );


    cart =
        cart.filter(
            item => !ids.includes(item.id)
        );


    saveCart();

    updateCartCount();


    localStorage.removeItem(
        "checkoutItems"
    );


    const modal =
        document.getElementById(
            "success-modal"
        );


    if (modal) {

        modal.classList.add("active");

    }

}

/* =========================================
   ROLE PENJUAL: PESANAN MASUK
========================================= */

function escapeReceiptText(value) {
    return String(value).replace(/[&<>\"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[char]);
}

function initializeBuyerAccount() {
    const loginForm = document.getElementById("buyer-login-form");
    const registerForm = document.getElementById("buyer-register-form");
    const accountPage = document.getElementById("buyer-account-auth");
    if (!accountPage) return;

    const activeAccount = getCurrentBuyer();
    if (activeAccount) {
        accountPage.hidden = true;
        const current = document.getElementById("buyer-account-current");
        current.hidden = false;
        current.innerHTML = `<span class="settings-kicker">SUDAH LOGIN</span><h2>Halo, ${escapeReceiptText(activeAccount.name)}</h2><p>Akun: ${escapeReceiptText(activeAccount.username)}</p><div><a class="primary-button" href="pesanan-saya.html">Lihat Status Pesanan</a><button type="button" class="secondary-button" onclick="logoutBuyer()">Keluar</button></div>`;
    }

    document.querySelectorAll("[data-buyer-auth-tab]").forEach(button => button.addEventListener("click", () => {
        document.querySelectorAll("[data-buyer-auth-tab]").forEach(tab => tab.classList.toggle("active", tab === button));
        loginForm.hidden = button.dataset.buyerAuthTab !== "login";
        registerForm.hidden = button.dataset.buyerAuthTab !== "register";
    }));

    loginForm.addEventListener("submit", event => {
        event.preventDefault();
        const username = loginForm.elements.username.value.trim().toLowerCase();
        const password = loginForm.elements.password.value;
        const account = getBuyerAccounts().find(item => item.username === username && item.password === password);
        if (!account) {
            document.getElementById("buyer-login-error").hidden = false;
            loginForm.elements.password.value = "";
            return;
        }
        startBuyerSession(account);
    });

    registerForm.addEventListener("submit", event => {
        event.preventDefault();
        const username = registerForm.elements.username.value.trim().toLowerCase();
        const error = document.getElementById("buyer-register-error");
        const accounts = getBuyerAccounts();
        if (accounts.some(item => item.username === username)) {
            error.textContent = "Username sudah digunakan. Silakan pilih username lain.";
            error.hidden = false;
            return;
        }
        const account = {
            username,
            password: registerForm.elements.password.value,
            name: registerForm.elements.name.value.trim(),
            phone: registerForm.elements.phone.value.trim()
        };
        accounts.push(account);
        localStorage.setItem("chocoberryBuyerAccounts", JSON.stringify(accounts));
        startBuyerSession(account);
    });
}

function startBuyerSession(account) {
    sessionStorage.setItem("chocoberryBuyerUsername", account.username);
    const redirect = sessionStorage.getItem("chocoberryBuyerRedirect") || "pesanan-saya.html";
    sessionStorage.removeItem("chocoberryBuyerRedirect");
    window.location.assign(redirect);
}

function logoutBuyer() {
    sessionStorage.removeItem("chocoberryBuyerUsername");
    sessionStorage.removeItem("chocoberryBuyerRedirect");
    window.location.assign("akun.html");
}

function renderBuyerOrders() {
    const container = document.getElementById("buyer-orders-list");
    if (!container) return;
    const account = getCurrentBuyer();
    if (!account) return;
    const greeting = document.getElementById("buyer-orders-greeting");
    if (greeting) greeting.textContent = `Halo ${account.name}, berikut status pesanan dari akun kamu.`;
    const orders = JSON.parse(localStorage.getItem("chocoberryOrders") || "[]")
        .filter(order => order.buyerUsername === account.username);
    if (!orders.length) {
        container.innerHTML = `<div class="empty-box"><h3>Belum ada pesanan</h3><p>Pesanan yang dibuat dengan akun ini akan tampil di sini.</p><a href="index.html" class="primary-button">Mulai Belanja</a></div>`;
        return;
    }
    container.innerHTML = orders.map(order => `
        <article class="buyer-order-card">
            <div class="buyer-order-heading"><div><span class="seller-order-label">${escapeReceiptText(order.number)}</span><p>${escapeReceiptText(order.date)}</p></div><span class="buyer-order-status ${order.status === "Selesai" ? "is-complete" : order.status === "Dibatalkan" ? "is-cancelled" : ""}">${escapeReceiptText(order.status || "Menunggu diproses")}</span></div>
            <div class="buyer-order-items">${order.items.map(item => `<div><span>${escapeReceiptText(item.name)} × ${Number(item.quantity)}</span><strong>${rupiah(Number(item.price) * Number(item.quantity))}</strong></div>`).join("")}</div>
            <div class="seller-order-total"><span>${escapeReceiptText(order.paymentMethod)}</span><strong>Total ${rupiah(order.total)}</strong></div>
        </article>`).join("");
}

function saveCatalogData() {
    localStorage.setItem("chocoberryProducts", JSON.stringify(products));
    localStorage.setItem("chocoberryPromos", JSON.stringify(promos));
}

function renderStorefrontCatalog() {
    const productGrid = document.getElementById("product-grid");
    if (productGrid) productGrid.innerHTML = products.map(product => `
        <article class="product-card"><div class="product-image"><img src="${escapeReceiptText(product.image)}" alt="${escapeReceiptText(product.name)}"></div>
        <div class="product-info"><h3>${escapeReceiptText(product.name)}</h3><p>${escapeReceiptText(product.description)}</p>
        <div class="product-footer"><strong>${rupiah(product.price)}</strong><button class="add-button" onclick="addToCart(${Number(product.id)})">+ Keranjang</button></div></div></article>
    `).join("") || `<p class="admin-hint">Belum ada produk tersedia.</p>`;

    const promoGrid = document.getElementById("promo-grid");
    if (promoGrid) promoGrid.innerHTML = promos.map(promo => `
        <a class="promo-card" href="#" onclick="addPromoToCart(${Number(promo.id)}); return false;" aria-label="Beli promo ${escapeReceiptText(promo.name)}">
            <div class="promo-image-wrap"><span class="promo-badge">${escapeReceiptText(promo.badge || "PROMO")}</span><img src="${escapeReceiptText(promo.image)}" alt="${escapeReceiptText(promo.name)}"></div>
            <div class="promo-card-info"><span class="promo-card-kicker">${escapeReceiptText(promo.name)} · ${rupiah(promo.price)}</span><span class="promo-cta">Beli Promo <span aria-hidden="true">→</span></span></div>
        </a>
    `).join("");
}

function renderAdminCatalog() {
    const productList = document.getElementById("admin-products");
    if (productList) productList.innerHTML = products.map(product => `
        <form class="admin-edit-card" data-edit-product="${Number(product.id)}">
            <h3>${escapeReceiptText(product.name)}</h3>
            <label>Nama<input name="name" required value="${escapeReceiptText(product.name)}"></label>
            <label>Harga (Rp)<input name="price" type="number" min="1" required value="${Number(product.price)}"></label>
            <label>Ganti foto<input name="image" type="file" accept="image/*"><small>Foto saat ini:</small><img class="admin-image-preview" src="${escapeReceiptText(product.image)}" alt="${escapeReceiptText(product.name)}"></label>
            <label>Deskripsi<input name="description" required value="${escapeReceiptText(product.description)}"></label>
            <div class="admin-form-actions"><button type="submit" class="primary-button">Simpan</button><button type="button" class="admin-delete-button" data-delete-product="${Number(product.id)}">Hapus</button></div>
        </form>`).join("") || `<p class="admin-hint">Belum ada produk.</p>`;

    const promoList = document.getElementById("admin-promos");
    if (promoList) promoList.innerHTML = promos.map(promo => `
        <form class="admin-edit-card" data-edit-promo="${Number(promo.id)}">
            <h3>${escapeReceiptText(promo.name)}</h3>
            <label>Nama promo<input name="name" required value="${escapeReceiptText(promo.name)}"></label>
            <label>Harga promo (Rp)<input name="price" type="number" min="1" required value="${Number(promo.price)}"></label>
            <label>Ganti foto<input name="image" type="file" accept="image/*"><small>Foto saat ini:</small><img class="admin-image-preview" src="${escapeReceiptText(promo.image)}" alt="${escapeReceiptText(promo.name)}"></label>
            <label>Label promo<input name="badge" required value="${escapeReceiptText(promo.badge || "PROMO")}"></label>
            <div class="admin-form-actions"><button type="submit" class="primary-button">Simpan</button><button type="button" class="admin-delete-button" data-delete-promo="${Number(promo.id)}">Hapus</button></div>
        </form>`).join("") || `<p class="admin-hint">Belum ada promo.</p>`;
}

function imageFileToDataURL(file) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith("image/")) return reject(new Error("Pilih file foto dengan format gambar."));
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("File foto tidak dapat dibaca."));
        reader.onload = () => {
            const image = new Image();
            image.onerror = () => reject(new Error("File foto tidak valid."));
            image.onload = () => {
                const maxDimension = 1400;
                const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
                const canvas = document.createElement("canvas");
                canvas.width = Math.max(1, Math.round(image.width * scale));
                canvas.height = Math.max(1, Math.round(image.height * scale));
                const context = canvas.getContext("2d");
                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(image, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/jpeg", 0.82));
            };
            image.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

function renderSalesStatistics() {
    const container = document.getElementById("sales-statistics");
    if (!container) return;
    const orders = JSON.parse(localStorage.getItem("chocoberryOrders") || "[]");
    const activeOrders = orders.filter(order => order.status !== "Dibatalkan");
    const revenue = activeOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    const completed = activeOrders.filter(order => order.status === "Selesai").length;
    const productSales = {};
    activeOrders.forEach(order => (order.items || []).forEach(item => {
        const key = item.name || "Produk";
        productSales[key] = (productSales[key] || 0) + Number(item.quantity || 0);
    }));
    const topProducts = Object.entries(productSales).sort((a, b) => b[1] - a[1]).slice(0, 5);
    container.innerHTML = `
        <div class="sales-stat-cards">
            <article><span>Total omzet</span><strong>${rupiah(revenue)}</strong></article>
            <article><span>Pesanan aktif</span><strong>${activeOrders.length}</strong></article>
            <article><span>Pesanan selesai</span><strong>${completed}</strong></article>
        </div>
        <section class="top-products"><h3>Produk terlaris</h3>${topProducts.length ? `<ol>${topProducts.map(([name, quantity]) => `<li><span>${escapeReceiptText(name)}</span><strong>${quantity} terjual</strong></li>`).join("")}</ol>` : `<p>Belum ada data penjualan.</p>`}</section>`;
}

function downloadSalesSummary() {
    const orders = JSON.parse(localStorage.getItem("chocoberryOrders") || "[]");
    const activeOrders = orders.filter(order => order.status !== "Dibatalkan");
    const revenue = activeOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    const completed = activeOrders.filter(order => order.status === "Selesai").length;
    const productSales = {};
    activeOrders.forEach(order => (order.items || []).forEach(item => {
        const name = item.name || "Produk";
        productSales[name] = (productSales[name] || 0) + Number(item.quantity || 0);
    }));
    const csvCell = value => {
        let text = String(value ?? "");
        if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
        return `"${text.replace(/"/g, '""')}"`;
    };
    const rows = [
        ["RINGKASAN PENJUALAN CHOCOBERRY"],
        ["Dibuat pada", new Date().toLocaleString("id-ID")],
        ["Omzet (pesanan tidak dibatalkan)", revenue],
        ["Jumlah pesanan aktif", activeOrders.length],
        ["Pesanan selesai", completed],
        ["Pesanan dibatalkan", orders.filter(order => order.status === "Dibatalkan").length],
        [],
        ["PRODUK TERLARIS"],
        ["Nama produk", "Jumlah terjual"],
        ...Object.entries(productSales).sort((a, b) => b[1] - a[1]).map(([name, quantity]) => [name, quantity]),
        [],
        ["RINCIAN PESANAN"],
        ["No. Pesanan", "Tanggal", "Nama Pembeli", "WhatsApp", "Alamat", "Produk", "Total", "Metode Pembayaran", "Status"],
        ...orders.map(order => [
            order.number,
            order.date,
            order.customer?.name,
            order.customer?.phone,
            order.customer?.address,
            (order.items || []).map(item => `${item.name} x${item.quantity}`).join(" | "),
            order.total,
            order.paymentMethod,
            order.status || "Menunggu diproses"
        ])
    ];
    const csv = "\uFEFF" + rows.map(row => row.map(csvCell).join(";")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ringkasan-penjualan-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

function initializeAdminMenu() {
    if (!document.getElementById("admin-catalog-section")) return;
    document.querySelectorAll("[data-admin-tab]").forEach(button => button.addEventListener("click", () => {
        document.querySelectorAll("[data-admin-tab]").forEach(tab => tab.classList.toggle("active", tab === button));
        document.querySelectorAll(".admin-panel").forEach(panel => panel.classList.toggle("active", panel.id === `admin-${button.dataset.adminTab}-section`));
        if (button.dataset.adminTab === "statistics") renderSalesStatistics();
    }));

    document.getElementById("add-product-form").addEventListener("submit", async event => {
        event.preventDefault(); const form = event.currentTarget;
        try {
            const image = await imageFileToDataURL(form.elements.image.files[0]);
            products.push({ id: Math.max(0, ...products.map(item => Number(item.id))) + 1, name: form.elements.name.value.trim(), price: Number(form.elements.price.value), image, description: form.elements.description.value.trim() });
            saveCatalogData(); renderAdminCatalog(); form.reset();
        } catch (error) { showAppAlert(error.message || "Foto gagal disimpan."); }
    });
    document.getElementById("add-promo-form").addEventListener("submit", async event => {
        event.preventDefault(); const form = event.currentTarget;
        try {
            const image = await imageFileToDataURL(form.elements.image.files[0]);
            promos.push({ id: Math.max(0, ...promos.map(item => Number(item.id))) + 1, name: form.elements.name.value.trim(), price: Number(form.elements.price.value), image, badge: form.elements.badge.value.trim() });
            saveCatalogData(); renderAdminCatalog(); form.reset();
        } catch (error) { showAppAlert(error.message || "Foto gagal disimpan."); }
    });
    document.addEventListener("submit", async event => {
        const productForm = event.target.closest("[data-edit-product]");
        const promoForm = event.target.closest("[data-edit-promo]");
        if (!productForm && !promoForm) return;
        event.preventDefault(); const form = event.target;
        const list = productForm ? products : promos;
        const item = list.find(entry => entry.id === Number(form.dataset.editProduct || form.dataset.editPromo));
        if (!item) return;
        item.name = form.elements.name.value.trim(); item.price = Number(form.elements.price.value);
        if (productForm) item.description = form.elements.description.value.trim(); else item.badge = form.elements.badge.value.trim();
        try {
            const imageFile = form.elements.image.files[0];
            if (imageFile) item.image = await imageFileToDataURL(imageFile);
            saveCatalogData(); renderAdminCatalog();
        } catch (error) { showAppAlert(error.message || "Foto gagal disimpan."); }
    });
    document.addEventListener("click", event => {
        const deleteProduct = event.target.closest("[data-delete-product]");
        const deletePromo = event.target.closest("[data-delete-promo]");
        if (deleteProduct) products = products.filter(item => item.id !== Number(deleteProduct.dataset.deleteProduct));
        if (deletePromo) promos = promos.filter(item => item.id !== Number(deletePromo.dataset.deletePromo));
        if (deleteProduct || deletePromo) { saveCatalogData(); renderAdminCatalog(); }
    });
    renderAdminCatalog();
    renderSalesStatistics();
}

function initializeAdminLogin() {
    const form = document.getElementById("admin-login-form");
    if (!form) return;
    if (sessionStorage.getItem("chocoberryAdminAuthenticated") === "true") {
        window.location.replace("admin.html");
        return;
    }
    form.addEventListener("submit", event => {
        event.preventDefault();
        const username = form.elements.username.value.trim();
        const password = form.elements.password.value;
        // Kredensial demo untuk prototipe statis; ganti dengan autentikasi backend saat produksi.
        if (username === "admin" && password === "admin123") {
            sessionStorage.setItem("chocoberryAdminAuthenticated", "true");
            window.location.assign("admin.html");
            return;
        }
        document.getElementById("admin-login-error").hidden = false;
        form.elements.password.value = "";
        form.elements.password.focus();
    });
}

function logoutAdmin() {
    sessionStorage.removeItem("chocoberryAdminAuthenticated");
    window.location.assign("akses.html");
}

function getSafeMapUrl(value) {
    const url = String(value || "");
    return /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=-?[\d.]+,-?[\d.]+$/.test(url) ? url : "";
}

async function useBuyerLocation() {
    const addressInput = document.querySelector('#checkout-customer-form [name="customerAddress"]');
    const locationUrlInput = document.querySelector('#checkout-customer-form [name="customerLocationUrl"]');
    const locationButton = document.querySelector(".location-pin-button");
    if (!addressInput || !locationUrlInput || !locationButton) return;
    if (!navigator.geolocation) {
        showAppAlert("Browser ini tidak mendukung akses lokasi. Silakan isi alamat secara manual.");
        return;
    }
    locationButton.disabled = true;
    locationButton.textContent = "Mengambil titik lokasi...";
    navigator.geolocation.getCurrentPosition(async position => {
        const latitude = position.coords.latitude.toFixed(6);
        const longitude = position.coords.longitude.toFixed(6);
        const mapUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
        addressInput.value = "";
        locationUrlInput.value = mapUrl;
        locationButton.textContent = "Mencari alamat dari titik...";
        try {
            const params = new URLSearchParams({ lat: latitude, lon: longitude, format: "jsonv2", addressdetails: "1", "accept-language": "id" });
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`);
            if (!response.ok) throw new Error("Geocoding request failed");
            const result = await response.json();
            if (!result.display_name) throw new Error("No address found");
            const address = result.address || {};
            const house = address.house_number ? `No. ${address.house_number}` : "";
            const street = [address.road, house].filter(Boolean).join(" ");
            const area = [address.neighbourhood, address.suburb, address.village, address.town, address.city_district, address.city, address.county, address.state, address.postcode, address.country].filter(Boolean);
            const detailedAddress = [street, ...area].filter(Boolean).join(", ") || result.display_name;
            addressInput.value = detailedAddress;
        } catch (error) {
            locationUrlInput.value = "";
            showAppAlert("Alamat otomatis tidak tersedia untuk titik ini. Silakan isi detail alamat secara manual.");
        } finally {
            locationButton.disabled = false;
            locationButton.textContent = "📍 Gunakan lokasi saya";
        }
    }, error => {
        const message = error.code === error.PERMISSION_DENIED
            ? "Akses lokasi ditolak. Izinkan akses lokasi atau isi alamat secara manual."
            : "Lokasi tidak berhasil didapatkan. Coba lagi atau isi alamat secara manual.";
        showAppAlert(message);
        addressInput.value = "";
        locationUrlInput.value = "";
        locationButton.disabled = false;
        locationButton.textContent = "📍 Gunakan lokasi saya";
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
}

function renderSellerOrders() {
    const container = document.getElementById("seller-orders");
    if (!container) return;

    const orders = JSON.parse(localStorage.getItem("chocoberryOrders") || "[]");
    if (!orders.length) {
        container.innerHTML = `<div class="empty-box"><h3>Belum ada pesanan masuk</h3><p>Pesanan pembeli akan tampil di sini setelah checkout.</p></div>`;
        return;
    }

    container.innerHTML = orders.map((order, index) => `
        <article class="seller-order-card">
            <div class="seller-order-heading">
                <div><span class="seller-order-label">${escapeReceiptText(order.number)}</span><h2>${escapeReceiptText(order.customer.name)}</h2><p>${escapeReceiptText(order.date)} · ${escapeReceiptText(order.customer.phone)}</p><p class="seller-order-address">Alamat: ${escapeReceiptText(order.customer.address || "—")}</p>${getSafeMapUrl(order.customer.locationUrl) ? `<a class="seller-order-map-link" href="${getSafeMapUrl(order.customer.locationUrl)}" target="_blank" rel="noopener noreferrer">Buka titik pin di Google Maps</a>` : ""}</div>
                <label class="seller-status">Status
                    <select onchange="updateOrderStatus(${index}, this.value)">
                        ${["Menunggu diproses", "Diproses", "Siap diambil/dikirim", "Selesai", "Dibatalkan"].map(status => `<option${order.status === status ? " selected" : ""}>${status}</option>`).join("")}
                    </select>
                </label>
            </div>
            <div class="seller-order-items">${order.items.map(item => `<div><span>${escapeReceiptText(item.name)} × ${item.quantity}</span><strong>${rupiah(item.price * item.quantity)}</strong></div>`).join("")}</div>
            <div class="seller-order-total"><span>${escapeReceiptText(order.paymentMethod)}</span><strong>Total ${rupiah(order.total)}</strong></div>
            <div class="admin-order-actions"><button type="button" class="primary-button" onclick="printReceipt(${index})">Cetak Struk</button><button type="button" class="secondary-button" onclick="shareReceiptWhatsApp(${index})">Kirim Struk via WhatsApp</button></div>
        </article>
    `).join("");
}

function updateOrderStatus(index, status) {
    const orders = JSON.parse(localStorage.getItem("chocoberryOrders") || "[]");
    if (!orders[index]) return;
    orders[index].status = status;
    localStorage.setItem("chocoberryOrders", JSON.stringify(orders));
}

function getOrderForReceipt(orderIndex) {
    const orders = JSON.parse(localStorage.getItem("chocoberryOrders") || "[]");
    const receipt = orders[Number(orderIndex)];
    if (!receipt) {
        showAppAlert("Informasi struk tidak ditemukan.");
        return null;
    }
    return receipt;
}

function printReceipt(orderIndex) {
    const receipt = getOrderForReceipt(orderIndex);
    if (!receipt) return;
    const printWindow = window.open("", "chocoberry-receipt", "width=440,height=700");
    if (!printWindow) {
        showAppAlert("Popup cetak diblokir browser. Izinkan popup lalu coba lagi.");
        return;
    }
    const rows = receipt.items.map(item => `<div class="item"><strong>${escapeReceiptText(item.name)}</strong><span>${item.quantity} × ${rupiah(item.price)} = ${rupiah(item.price * item.quantity)}</span></div>`).join("");
    printWindow.onafterprint = () => printWindow.close();
    printWindow.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Struk ${escapeReceiptText(receipt.number)}</title><style>@page{size:80mm auto;margin:5mm}*{box-sizing:border-box}body{width:70mm;margin:0 auto;color:#332521;font:12px/1.5 Arial,sans-serif}.center{text-align:center}.brand{font-size:20px;font-weight:bold}.muted{color:#725f58}.rule{border:0;border-top:1px dashed #8e7b74;margin:12px 0}.item{display:flex;flex-direction:column;margin:9px 0}.item span{color:#725f58}.total{display:flex;justify-content:space-between;font-size:14px;font-weight:bold}.footer{margin-top:18px;text-align:center}</style></head><body><header class="center"><div class="brand">Chocoberry</div><div class="muted">Sweet & Delicious</div></header><hr class="rule"><div>No. Struk: ${escapeReceiptText(receipt.number)}</div><div>Tanggal: ${escapeReceiptText(receipt.date)}</div><div>Nama: ${escapeReceiptText(receipt.customer.name)}</div><div>WhatsApp: ${escapeReceiptText(receipt.customer.phone)}</div><div>Alamat: ${escapeReceiptText(receipt.customer.address || "—")}</div><hr class="rule">${rows}<hr class="rule"><div class="total"><span>Total</span><span>${rupiah(receipt.total)}</span></div><div>Metode: ${escapeReceiptText(receipt.paymentMethod)}</div><p class="footer">Terima kasih telah berbelanja!</p><script>window.onload=function(){setTimeout(function(){window.print()},250)};<\/script></body></html>`);
    printWindow.document.close();
}

function shareReceiptWhatsApp(orderIndex) {
    const receipt = getOrderForReceipt(orderIndex);
    if (!receipt) return;
    let recipientPhone = String(receipt.customer.phone || "").replace(/\D/g, "");
    if (recipientPhone.startsWith("0")) recipientPhone = `62${recipientPhone.slice(1)}`;
    if (!/^62[0-9]{8,13}$/.test(recipientPhone)) {
        showAppAlert("Nomor WhatsApp pada struk tidak valid.");
        return;
    }
    const itemLines = receipt.items.map(item =>
        `• ${item.name} x${item.quantity} — ${rupiah(item.price * item.quantity)}`
    );
    const message = [
        "*INVOICE CHOCOBERRY*",
        `No. pesanan: ${receipt.number}`,
        `Tanggal: ${receipt.date}`,
        `Nama: ${receipt.customer.name}`,
        `WhatsApp: ${receipt.customer.phone}`,
        `Alamat: ${receipt.customer.address || "—"}`,
        "",
        ...itemLines,
        "",
        `Total: ${rupiah(receipt.total)}`,
        `Metode pembayaran: ${receipt.paymentMethod}`
    ].join("\n");
    const whatsappUrl = `https://wa.me/${recipientPhone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
}


/* =========================================
   CLOSE MODAL
========================================= */

function closeModal() {

    const modal =
        document.getElementById(
            "success-modal"
        );


    if (modal) {

        modal.classList.remove(
            "active"
        );

    }


    window.location.href =
        "index.html";

}


/* =========================================
   INITIALIZE
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const isAdminPage = Boolean(document.getElementById("seller-orders"));
        const isAdminAuthenticated = sessionStorage.getItem("chocoberryAdminAuthenticated") === "true";
        if (isAdminPage && !isAdminAuthenticated) {
            window.location.replace("akses.html");
            return;
        }
        const needsBuyerLogin = Boolean(document.getElementById("checkout-container") || document.getElementById("buyer-orders-list"));
        if (needsBuyerLogin && !getCurrentBuyer()) {
            if (document.getElementById("checkout-container")) sessionStorage.setItem("chocoberryBuyerRedirect", "checkout.html");
            window.location.replace("akun.html");
            return;
        }
        initializeAdminLogin();
        initializeBuyerAccount();

        updateCartCount();

        renderStorefrontCatalog();
        renderCart();

        renderCheckout();
        renderSellerOrders();
        renderBuyerOrders();
        initializeAdminMenu();

        window.addEventListener("storage", event => {
            if (event.key === "chocoberryOrders") {
                renderBuyerOrders();
                renderSalesStatistics();
                renderSellerOrders();
            }
        });

    }
);

/* =========================================
   NAVBAR ACTIVE ON SCROLL
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const menuToggle = document.querySelector(".menu-toggle");
    const siteNavigation = document.getElementById("site-navigation");

    if (menuToggle && siteNavigation) {
        function closeMenu() {
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Buka menu");
            siteNavigation.classList.remove("open");
        }

        menuToggle.addEventListener("click", function () {
            const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
            menuToggle.setAttribute("aria-expanded", String(!isOpen));
            menuToggle.setAttribute("aria-label", isOpen ? "Buka menu" : "Tutup menu");
            siteNavigation.classList.toggle("open", !isOpen);
        });

        siteNavigation.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") closeMenu();
        });

        document.addEventListener("click", event => {
            if (!siteNavigation.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
        });
    }

    const navLinks = document.querySelectorAll(".nav-link");

    const sections = document.querySelectorAll(
        "#menu, #kontak, #lokasi"
    );

    function setActiveNav() {

        let current = "menu";

        sections.forEach(section => {

            const sectionTop = section.offsetTop - 120;

            if (window.scrollY >= sectionTop) {
                current = section.getAttribute("id");
            }

        });

        navLinks.forEach(link => {

            link.classList.remove("active");

            if (link.getAttribute("href") === "#" + current) {
                link.classList.add("active");
            }

        });

    }

    window.addEventListener("scroll", setActiveNav);

    setActiveNav();

    const promoSection = document.querySelector(".promo-section");
    if (promoSection) {
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (reduceMotion || !("IntersectionObserver" in window)) {
            promoSection.classList.add("is-visible");
        } else {
            promoSection.classList.add("promo-ready");
            const promoObserver = new IntersectionObserver(entries => {
                if (entries.some(entry => entry.isIntersecting)) {
                    promoSection.classList.add("is-visible");
                    promoObserver.disconnect();
                }
            }, { threshold: 0.15 });

            promoObserver.observe(promoSection);
        }
    }

});
