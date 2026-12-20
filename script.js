const API_URL = 'http://localhost:5000/api/orders'; 
const CATEGORIES = ["Dairy", "Snacks", "Vegetables", "Electronics", "Fashion", "Household"];
const ITEMS_PER_CAT = 1667; 
let products = [];
let cart = {}; 
let currentCategory = 'All';
let itemsShown = 40;
let userData = null; // NEW: Holds user info

function generateDatabase() {
    let idCounter = 1;
    CATEGORIES.forEach(cat => {
        for (let i = 1; i <= ITEMS_PER_CAT; i++) {
            products.push({
                id: idCounter++,
                name: `${cat} Premium Item #${i}`,
                weight: i % 2 === 0 ? "500g" : "1kg",
                price: Math.floor(Math.random() * 800) + 20,
                cat: cat,
                img: `https://picsum.photos/seed/${cat}${i}/200`
            });
        }
    });
}

// LOGIN LOGIC
function showLoginPage() {
    document.getElementById('loginPage').style.display = 'flex';
}

function handleLogin() {
    const name = document.getElementById('userName').value;
    const phone = document.getElementById('userPhone').value;
    if(name.length < 2 || phone.length < 10) return alert("Enter valid Name and 10-digit Phone");
    
    userData = { name, phone };
    document.getElementById('displayUserName').innerText = name.split(' ')[0];
    document.getElementById('loginPage').style.display = 'none';
}

function refreshUI() {
    const grid = document.getElementById('productGrid');
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    let filtered = currentCategory === 'All' ? products : products.filter(p => p.cat === currentCategory);
    if(searchTerm) filtered = filtered.filter(p => p.name.toLowerCase().includes(searchTerm));

    const displayData = filtered.slice(0, itemsShown);
    grid.innerHTML = displayData.map(p => {
        const qty = cart[p.id] || 0;
        return `
        <div class="card">
            <img src="${p.img}" loading="lazy">
            <h4>${p.name}</h4>
            <span style="font-size:11px; color:#777">${p.weight}</span>
            <div class="price-row">
                <strong>₹${p.price}</strong>
                ${qty === 0 
                    ? `<button class="add-btn" onclick="updateQty(${p.id}, 1)">ADD</button>`
                    : `<div class="qty-toggle">
                        <button onclick="updateQty(${p.id}, -1)">-</button>
                        <span>${qty}</span>
                        <button onclick="updateQty(${p.id}, 1)">+</button>
                       </div>`
                }
            </div>
        </div>`;
    }).join('');
}

function updateQty(id, change) {
    cart[id] = (cart[id] || 0) + change;
    if (cart[id] <= 0) delete cart[id];
    updateNavbar();
    refreshUI();
    if (document.getElementById('cartPage').style.display === 'flex') renderFullCart();
}

function updateNavbar() {
    let totalItems = 0, totalPrice = 0;
    Object.keys(cart).forEach(id => {
        const p = products.find(x => x.id == id);
        if(p) {
            totalItems += cart[id];
            totalPrice += p.price * cart[id];
        }
    });
    document.getElementById('cartItemCount').innerText = `${totalItems} Items`;
    document.getElementById('cartTotalAmt').innerText = `₹${totalPrice}`;
    document.getElementById('finalBillAmt').innerText = `₹${totalPrice}`;
}

function showCartPage() { 
    if(!Object.keys(cart).length) return alert("Cart is empty!");
    if(!userData) return showLoginPage(); // NEW: Force login before cart
    document.getElementById('cartPage').style.display = 'flex'; 
    renderFullCart(); 
}

function closeCartPage() { document.getElementById('cartPage').style.display = 'none'; }
function closeGPSPage() { document.getElementById('gpsPage').style.display = 'none'; }

function renderFullCart() {
    const list = document.getElementById('fullCartList');
    list.innerHTML = Object.keys(cart).map(id => {
        const p = products.find(x => x.id == id);
        return `<div style="padding:15px; border-bottom:1px solid #eee; display:flex; justify-content:space-between">
            <span>${p.name} (x${cart[id]})</span>
            <strong>₹${p.price * cart[id]}</strong>
        </div>`;
    }).join('');
}

function openGPSPage() {
    document.getElementById('gpsPage').style.display = 'flex';
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            (pos) => { document.getElementById('liveAddress').innerText = `Lat: ${pos.coords.latitude.toFixed(2)}, Lng: ${pos.coords.longitude.toFixed(2)}`; },
            () => { document.getElementById('liveAddress').innerText = "Location denied. Enter manually."; }
        );
    }
}

// FINAL ORDER LOGIC (NO REFRESH)
async function confirmOrder() {
    const address = document.getElementById('manualAddress').value || document.getElementById('liveAddress').innerText;
    const shop = document.getElementById('shopPreference').value;
    
    if(address.length < 5) return alert("Enter full address.");

    const orderData = {
        customerName: userData.name,
        contact: userData.phone,
        items: Object.keys(cart).map(id => {
            const p = products.find(x => x.id == id);
            return { name: p.name, qty: cart[id], price: p.price };
        }),
        totalAmount: parseInt(document.getElementById('finalBillAmt').innerText.replace('₹', '')),
        address: address,
        shopName: shop
    };

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });

        if (response.ok) {
            alert(`🎉 Success!\nOrder placed for ${userData.name}.\nContact: ${userData.phone}`);
            
            // RESETTING STATE WITHOUT RELOADING
            cart = {}; 
            updateNavbar();
            refreshUI(); // Clears "ADD" buttons
            closeGPSPage();
            closeCartPage();
            window.scrollTo({top: 0, behavior: 'smooth'});
        }
    } catch (error) {
        alert("Server Error");
    }
}

function filterData(cat, el) {
    currentCategory = cat;
    itemsShown = 40;
    document.querySelectorAll('.cat-link').forEach(link => link.classList.remove('active'));
    el.classList.add('active');
    document.getElementById('categoryTitle').innerText = cat;
    refreshUI();
}

document.getElementById('searchInput').oninput = () => { itemsShown = 40; refreshUI(); };
window.onscroll = () => {
    if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 600) {
        itemsShown += 20;
        refreshUI();
    }
};

window.onload = () => {
    generateDatabase();
    refreshUI();
    setTimeout(() => { document.getElementById('splash-screen').classList.add('fade-out'); }, 1500);
};