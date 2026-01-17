/* --- UTILS & TOAST --- */
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    let icon = type === 'success' ? '<i class="fa-solid fa-check-circle text-white"></i>' : '<i class="fa-solid fa-circle-exclamation text-red-500"></i>';
    
    toast.innerHTML = `${icon} <span class="text-sm font-medium">${message}</span>`;
    
    container.appendChild(toast);
    
    // Remove after animation (3.3s total)
    setTimeout(() => {
        toast.remove();
    }, 3300);
}

function toggleFaq(btn) {
    const content = btn.nextElementSibling;
    const icon = btn.querySelector('i');
    
    if (content.style.maxHeight) {
        content.style.maxHeight = null;
        icon.style.transform = 'rotate(0deg)';
        icon.classList.remove('text-white');
    } else {
        content.style.maxHeight = content.scrollHeight + "px";
        icon.style.transform = 'rotate(180deg)';
        icon.classList.add('text-white');
    }
}

/* --- STATE MANAGEMENT --- */
const STORAGE_KEY_USERS = 'lunar_users';
const STORAGE_KEY_CURRENT = 'lunar_current_user';
const STORAGE_KEY_REVIEWS = 'lunar_reviews';

let currentUser = null;
let authMode = 'login';
let currentFilter = 'all';
let currentSearch = '';

// CONFIGURAZIONE DISCORD
const WEBHOOK_URL = "https://discord.com/api/webhooks/1462117907176882420/vkCufFRgwmd5iYaH7-gDIlZwcOcCc9s5V3yNPyqBHI9ui8H_xeHnkkaf1tYFEw1LuswZ"; 
const DISCORD_INVITE = "https://discord.gg/t3GTH2SnJH"; 

// LISTA PRODOTTI (Link Stripe Aggiornati)
const products = [
    // ABBONAMENTI
    { 
        id: 1, 
        category: 'abbonamenti', 
        name: 'Spotify Premium 12M', 
        price: 25.00, 
        icon: 'fa-brands fa-spotify', 
        desc: 'Abbonamento 12 Mesi', 
        link: 'https://buy.stripe.com/dRmfZh6k41e03F35Ce1ZS0h' 
    },
    { 
        id: 2, 
        category: 'abbonamenti', 
        name: 'ChatGPT Go 1Y', 
        price: 4.50, 
        icon: 'fa-solid fa-robot', 
        desc: 'Account Privato', 
        link: 'https://buy.stripe.com/00w3cv4bW4qc3F35Ce1ZS0g' 
    },
    { 
        id: 3, 
        category: 'abbonamenti', 
        name: 'ChatGPT Plus 9M', 
        price: 8.00, 
        icon: 'fa-solid fa-brain', 
        desc: 'Account Privato', 
        link: 'https://buy.stripe.com/fZu4gzaAkaOAdfDc0C1ZS0f' 
    },
    { 
        id: 4, 
        category: 'abbonamenti', 
        name: 'Netflix 4K 12M', 
        price: 27.30, 
        icon: 'fa-solid fa-play', 
        desc: 'Account Privato', 
        link: 'https://buy.stripe.com/3cI3cv9wge0M2AZfcO1ZS0e' 
    },
    { 
        id: 5, 
        category: 'abbonamenti', 
        name: 'Adobe Creative Cloud', 
        price: 20.00, 
        icon: 'fa-solid fa-image', 
        desc: '3 Mesi', 
        link: 'https://buy.stripe.com/14A28r9wg6yk2AZfcO1ZS0d' 
    },
    { 
        id: 6, 
        category: 'abbonamenti', 
        name: 'Discord 1 Month', 
        price: 4.00, 
        icon: 'fa-brands fa-discord', 
        desc: 'Abbonamento', 
        link: 'https://buy.stripe.com/00waEX7o85ug4J72q21ZS0c' 
    },
    { 
        id: 7, 
        category: 'abbonamenti', 
        name: 'Discord 3 Months', 
        price: 5.10, 
        icon: 'fa-brands fa-discord', 
        desc: 'Abbonamento', 
        link: 'https://buy.stripe.com/eVqeVdcIsg8Ua3r8Oq1ZS0b' 
    },
    { 
        id: 8, 
        category: 'abbonamenti', 
        name: 'Nitro Classic 1Y', 
        price: 27.00, 
        icon: 'fa-brands fa-discord', 
        desc: 'Discord Annuale', 
        link: 'https://buy.stripe.com/bJedR98sc9Kwb7v7Km1ZS0a' 
    },
    { 
        id: 9, 
        category: 'abbonamenti', 
        name: 'Amazon Prime 1M', 
        price: 2.50, 
        icon: 'fa-brands fa-amazon', 
        desc: '1 Mese', 
        link: 'https://buy.stripe.com/6oU9AT23O6yk6Rf8Oq1ZS09' 
    },
    { 
        id: 10, 
        category: 'abbonamenti', 
        name: 'Amazon Prime 6M', 
        price: 8.00, 
        icon: 'fa-brands fa-amazon', 
        desc: '6 Mesi', 
        link: 'https://buy.stripe.com/9B67sLdMw6yk8ZnggS1ZS08' 
    },
    { 
        id: 11, 
        category: 'abbonamenti', 
        name: 'Amazon Prime 1Y', 
        price: 13.20, 
        icon: 'fa-brands fa-amazon', 
        desc: '1 Anno', 
        link: 'https://buy.stripe.com/8x2fZh9wg4qcejHggS1ZS07' 
    },
    
    // CREDITI & MONETE
    { 
        id: 12, 
        category: 'crediti', 
        name: 'FC 26 PC Monete', 
        price: 0, 
        icon: 'fa-regular fa-futbol', 
        desc: 'SOLD OUT', 
        soldOut: true 
    }, 
    { 
        id: 13, 
        category: 'crediti', 
        name: '400 Robux', 
        price: 2.20, 
        icon: 'fa-solid fa-cube', 
        desc: 'Roblox Credit', 
        link: 'https://buy.stripe.com/00w8wP6k4g8U7Vj5Ce1ZS06' 
    },
    { 
        id: 14, 
        category: 'crediti', 
        name: '800 Robux', 
        price: 4.80, 
        icon: 'fa-solid fa-cube', 
        desc: 'Roblox Credit', 
        link: 'https://buy.stripe.com/5kQ3cvgYI3m8a3r7Km1ZS05' 
    },
    { 
        id: 15, 
        category: 'crediti', 
        name: '1700 Robux', 
        price: 0, 
        icon: 'fa-solid fa-cube', 
        desc: 'SOLD OUT', 
        soldOut: true 
    }, 
    { 
        id: 16, 
        category: 'crediti', 
        name: '3400 Robux', 
        price: 17.90, 
        icon: 'fa-solid fa-cube', 
        desc: 'Roblox Credit', 
        link: 'https://buy.stripe.com/fZu00j0ZKf4Q6RfaWy1ZS04' 
    },
    { 
        id: 17, 
        category: 'crediti', 
        name: '7000 Robux', 
        price: 34.00, 
        icon: 'fa-solid fa-cube', 
        desc: 'Roblox Credit', 
        link: 'https://buy.stripe.com/bJecN5fUE6ykb7vc0C1ZS03' 
    },
    { 
        id: 18, 
        category: 'crediti', 
        name: '10000 Robux', 
        price: 41.00, 
        icon: 'fa-solid fa-cube', 
        desc: 'Roblox Credit', 
        link: 'https://buy.stripe.com/eVqcN5eQA5ug4J73u61ZS02' 
    },
    { 
        id: 19, 
        category: 'crediti', 
        name: '22000 Robux', 
        price: 0, 
        icon: 'fa-solid fa-cube', 
        desc: 'SOLD OUT', 
        soldOut: true 
    } 
];

/* --- AUTH SYSTEM --- */
function initAuth() {
    const storedUser = localStorage.getItem(STORAGE_KEY_CURRENT);
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
    }
    updateAuthUI();
}

function getUsers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_USERS) || '[]');
}

function saveUser(user) {
    const users = getUsers();
    users.push(user);
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
}

function handleAuth(e) {
    e.preventDefault();
    const email = document.getElementById('auth-email').value;
    const pass = document.getElementById('auth-pass').value;
    const errorEl = document.getElementById('auth-error');
    const btn = e.target.querySelector('button');
    
    errorEl.classList.add('hidden');
    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Processing...';

    setTimeout(() => {
        if (authMode === 'register') {
            const users = getUsers();
            if (users.find(u => u.email === email)) {
                errorEl.innerText = 'Email already exists!';
                errorEl.classList.remove('hidden');
                btn.innerHTML = 'Register Now';
                return;
            }
            const newUser = { email, password: pass, joined: new Date().toISOString() };
            saveUser(newUser);
            currentUser = newUser;
            localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(currentUser));
            showToast('Welcome to Lunar Shop!');
        } else {
            const users = getUsers();
            const user = users.find(u => u.email === email && u.password === pass);
            if (!user) {
                errorEl.innerText = 'Invalid email or password.';
                errorEl.classList.remove('hidden');
                btn.innerHTML = 'Sign In';
                return;
            }
            currentUser = user;
            localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(currentUser));
            showToast('Successfully logged in.');
        }
        updateAuthUI();
        closeAuthModal();
        btn.innerHTML = authMode === 'login' ? 'Sign In' : 'Register Now';
    }, 800);
}

function logout() {
    localStorage.removeItem(STORAGE_KEY_CURRENT);
    currentUser = null;
    document.getElementById('settings-modal').classList.add('hidden');
    updateAuthUI();
    showToast('Logged out successfully.');
}

function updateAuthUI() {
    const container = document.getElementById('auth-container');
    if (currentUser) {
        const initial = currentUser.email.charAt(0).toUpperCase();
        container.innerHTML = `
            <div class="relative">
                <button onclick="toggleUserDropdown()" class="flex items-center gap-3 hover:bg-white/5 p-1 pr-3 rounded-lg transition-colors border border-transparent hover:border-white/5">
                    <div class="text-right hidden sm:block"><p class="text-xs text-gray-400">Welcome,</p><p class="text-sm font-bold text-white truncate max-w-[100px]">${currentUser.email.split('@')[0]}</p></div>
                    <div class="w-9 h-9 rounded-lg bg-white flex items-center justify-center text-black font-bold border border-white/10 shadow-lg shadow-white/10">${initial}</div>
                </button>
                <div id="user-dropdown" class="dropdown-menu absolute right-0 mt-2 w-48 bg-[#18181b] border border-white/10 rounded-xl shadow-2xl py-1 z-50">
                    <div class="px-4 py-3 border-b border-white/5"><p class="text-xs text-gray-500">Signed in as</p><p class="text-sm font-bold text-white truncate">${currentUser.email}</p></div>
                    <button onclick="openSettings()" class="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition"><i class="fa-solid fa-cog mr-2"></i> Settings</button>
                    <button onclick="logout()" class="w-full text-left px-4 py-2 text-sm text-white hover:bg-white/10 transition"><i class="fa-solid fa-right-from-bracket mr-2"></i> Logout</button>
                </div>
            </div>`;
    } else {
        container.innerHTML = `<button onclick="openLoginModal()" class="text-sm font-medium text-gray-300 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10">Login / Register</button>`;
    }
}

function toggleUserDropdown() {
    const dd = document.getElementById('user-dropdown');
    if(dd) dd.classList.toggle('active');
}
document.addEventListener('click', function(event) {
    const container = document.getElementById('auth-container');
    if (container && !container.contains(event.target)) {
        const dd = document.getElementById('user-dropdown');
        if(dd) dd.classList.remove('active');
    }
});

function openLoginModal() {
    authMode = 'login';
    document.getElementById('auth-title').innerText = 'Welcome Back';
    document.getElementById('auth-btn-text').innerText = 'Sign In';
    document.getElementById('auth-switch-text').innerText = "Don't have an account?";
    document.getElementById('auth-switch-btn').innerText = 'Register';
    document.getElementById('auth-error').classList.add('hidden');
    const modal = document.getElementById('auth-modal');
    const content = document.getElementById('auth-content');
    modal.classList.remove('hidden');
    setTimeout(() => { content.classList.remove('opacity-0', 'scale-95'); content.classList.add('opacity-100', 'scale-100'); }, 50);
}

function closeAuthModal() {
    const modal = document.getElementById('auth-modal');
    const content = document.getElementById('auth-content');
    content.classList.remove('opacity-100', 'scale-100');
    content.classList.add('opacity-0', 'scale-95');
    setTimeout(() => modal.classList.add('hidden'), 300);
}

function toggleAuthMode() {
    authMode = authMode === 'login' ? 'register' : 'login';
    document.getElementById('auth-error').classList.add('hidden');
    if (authMode === 'login') {
        document.getElementById('auth-title').innerText = 'Welcome Back';
        document.getElementById('auth-btn-text').innerText = 'Sign In';
        document.getElementById('auth-switch-text').innerText = "Don't have an account?";
        document.getElementById('auth-switch-btn').innerText = 'Register';
    } else {
        document.getElementById('auth-title').innerText = 'Create Account';
        document.getElementById('auth-btn-text').innerText = 'Register Now';
        document.getElementById('auth-switch-text').innerText = "Already have an account?";
        document.getElementById('auth-switch-btn').innerText = 'Login';
    }
}

function openSettings() {
    document.getElementById('settings-email').innerText = currentUser.email;
    document.getElementById('settings-modal').classList.remove('hidden');
}

/* --- SHOP LOGIC --- */
function handleSearch(query) {
    currentSearch = query.toLowerCase();
    renderProducts();
}

function filterProducts(category) {
    currentFilter = category;
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('bg-white', 'text-black');
        btn.classList.add('bg-white/5', 'text-gray-300');
    });
    event.target.classList.remove('bg-white/5', 'text-gray-300');
    event.target.classList.add('bg-white', 'text-black');
    renderProducts();
}

function renderProducts() {
    const grid = document.getElementById('products-grid');
    const noResults = document.getElementById('no-results');
    
    // Safety check
    if (!grid) {
        console.error("Products grid not found!");
        return;
    }

    grid.innerHTML = '';
    const filteredProducts = products.filter(p => {
        const matchesCategory = currentFilter === 'all' || p.category === currentFilter;
        const matchesSearch = p.name.toLowerCase().includes(currentSearch) || (p.desc && p.desc.toLowerCase().includes(currentSearch));
        return matchesCategory && matchesSearch;
    });

    if (filteredProducts.length === 0) {
        noResults.classList.remove('hidden');
    } else {
        noResults.classList.add('hidden');
    }

    filteredProducts.forEach((product, idx) => {
        const card = document.createElement('div');
        card.className = 'glass-card rounded-2xl p-5 flex flex-col relative group overflow-hidden animate-card-entry';
        if(currentSearch === '') card.style.animationDelay = `${idx * 50}ms`;
        let accentGradient = 'from-gray-700 to-black';
        if(product.category === 'crediti') accentGradient = 'from-gray-600/20 to-gray-900/5';
        if(product.category === 'abbonamenti') accentGradient = 'from-gray-500/20 to-gray-900/5';

        // Logica per Sold Out o Funzione Stripe
        let priceDisplay, buttonDisplay;
        
        if (product.soldOut) {
            priceDisplay = `<span class="font-display font-bold text-xl text-red-600 tracking-tight">SOLD OUT</span>`;
            buttonDisplay = `<button disabled class="w-8 h-8 rounded-full bg-white/10 text-gray-500 cursor-not-allowed flex items-center justify-center"><i class="fa-solid fa-ban text-xs"></i></button>`;
        } else {
            priceDisplay = `<span class="font-display font-bold text-xl text-white tracking-tight">${product.price.toFixed(2)}€</span>`;
            // Chiamiamo la funzione startStripeFlow invece di aprire direttamente il link
            buttonDisplay = `<button onclick="startStripeFlow('${product.link}', '${product.name}', '${product.price}')" class="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:bg-gray-200 transition-all transform hover:scale-110 shadow-lg relative overflow-hidden"><i class="fa-solid fa-cart-shopping text-xs"></i></button>`;
        }

        card.innerHTML = `
            <div class="absolute inset-0 bg-gradient-to-br ${accentGradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div class="relative z-10 flex flex-col h-full">
                <div class="flex justify-between items-start mb-4">
                    <div class="p-2 rounded-lg bg-white/5 border border-white/5 text-gray-400 group-hover:text-white group-hover:bg-white/10 transition-colors"><i class="${product.icon} text-2xl"></i></div>
                    <span class="text-[10px] font-bold uppercase tracking-wider text-gray-600 group-hover:text-gray-400 transition-colors bg-black/40 px-2 py-1 rounded border border-white/5">${product.category === 'abbonamenti' ? 'SUB' : 'COINS'}</span>
                </div>
                <h3 class="font-sans font-semibold text-lg text-gray-100 leading-tight mb-0 group-hover:text-white transition-colors">${product.name}</h3>
                ${product.desc ? `<p class="text-xs text-gray-500 font-medium">${product.desc}</p>` : ''}
                <div class="mt-auto pt-4 flex items-center justify-between border-t border-white/5 group-hover:border-white/10 transition-colors">
                    ${priceDisplay}
                    ${buttonDisplay}
                </div>
            </div>`;
        grid.appendChild(card);
    });
}

// --- NUOVA LOGICA: TRACKER + REDIRECT ---
async function startStripeFlow(stripeLink, name, price) {
    if(!currentUser) {
        openLoginModal();
        showToast("Please login to purchase", "error");
        return;
    }

    const userEmail = currentUser.email;
    
    // 1. Invia Webhook "Checkout Iniziato" (Il Tracker)
    try {
        const formData = new FormData();
        const date = new Date().toLocaleString('it-IT');
        
        // Messaggio per te Admin
        const msgContent = `
>>> ## 🚀 CHECKOUT INIZIATO @pivfn / @Vipak
────────────────────────
👤 **Cliente:** \`${userEmail}\`
🛒 **Prodotto:** ${name}
💰 **Prezzo:** ${price}€
📅 **Data:** ${date}
────────────────────────
*L'utente sta venendo reindirizzato su Stripe per il pagamento.*
`;
        formData.append('content', msgContent);
        
        // Non aspettiamo la risposta (await) per non rallentare troppo
        fetch(WEBHOOK_URL, { method: 'POST', body: formData });
        
    } catch (e) {
        console.error("Errore Tracker:", e);
    }

    // 2. Avviso Utente + Redirect
    if(confirm(⚠️ ISTRUZIONI IMPORTANTI:\n\n1. Ora si aprirà la pagina sicura di Stripe.\n2. Completa il pagamento.\n3. Una volta pagato, apri un TICKET su Discord e manda lo SCREEN della ricevuta per riscattare l'ordine.\n\nPremi OK per procedere al pagamento.`)) {
        
        // Apre Stripe in una NUOVA scheda
        window.open(stripeLink, '_blank');
        
        // Porta la scheda attuale su Discord
        setTimeout(() => {
            window.location.href = DISCORD_INVITE;
        }, 1000);
    }
}

function toggleCart() {
    // Empty function since cart is hidden
}

// SHOW PAYMENT INFO MODAL ON LOAD
function showPaymentInfo() {
    document.getElementById('info-modal').classList.remove('hidden');
}

/* --- REVIEWS LOGIC --- */
let dummyReviews = [
    { name: "Marco R.", stars: 5, text: "Instant delivery via Stripe, very easy!", date: "2 hours ago" },
    { name: "Sarah K.", stars: 5, text: "Spotify works perfectly. Saved so much money.", date: "1 day ago" },
    { name: "Jinx_99", stars: 4, text: "Support helped me via Discord quickly. Good service.", date: "3 days ago" }
];

function initReviews() {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_REVIEWS) || '[]');
    const allReviews = [...stored, ...dummyReviews]; 
    renderReviewsList(allReviews);
}

function renderReviewsList(list) {
    const grid = document.getElementById('reviews-grid');
    grid.innerHTML = '';
    list.forEach(r => {
        const stars = Array(5).fill(0).map((_, i) => i < r.stars ? '<i class="fa-solid fa-star text-white text-xs"></i>' : '<i class="fa-regular fa-star text-gray-600 text-xs"></i>').join('');
        const el = document.createElement('div');
        el.className = 'glass-panel p-5 rounded-xl border border-white/5 flex flex-col gap-3';
        el.innerHTML = `<div class="flex justify-between items-start"><div class="flex items-center gap-2"><div class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-xs">${r.name.charAt(0)}</div><p class="font-bold text-sm">${r.name}</p></div><span class="text-[10px] text-gray-500">${r.date}</span></div><div class="flex gap-1">${stars}</div><p class="text-xs text-gray-400 leading-relaxed">"${r.text}"</p>`;
        grid.appendChild(el);
    });
}

function toggleReviewForm() {
    if(!currentUser) { openLoginModal(); showToast("Please login to review", "error"); return; }
    const form = document.getElementById('review-form-container');
    form.classList.toggle('hidden');
}

function submitReview(e) {
    e.preventDefault();
    const text = document.getElementById('review-text').value;
    const ratingInput = document.querySelector('input[name="rating"]:checked');
    if(!ratingInput) { showToast('Please select a star rating', 'error'); return; }
    const newReview = { name: currentUser.email.split('@')[0], stars: parseInt(ratingInput.value), text: text, date: "Just now" };
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_REVIEWS) || '[]');
    stored.unshift(newReview);
    localStorage.setItem(STORAGE_KEY_REVIEWS, JSON.stringify(stored));
    document.getElementById('review-text').value = '';
    document.getElementById('review-form-container').classList.add('hidden');
    showToast('Review submitted successfully!');
    initReviews(); 
}

/* --- PARTICLES --- */
const canvas = document.getElementById('snowCanvas');
const ctx = canvas.getContext('2d');
let width, height, particles = [];

function resize() { width = canvas.width = window.innerWidth; height = canvas.height = window.innerHeight; }
class Particle {
    constructor() { this.reset(); }
    reset() { this.x = Math.random() * width; this.y = Math.random() * -height; this.size = Math.random() * 1.5 + 0.5; this.speed = Math.random() * 1.5 + 0.2; this.opacity = Math.random() * 0.3 + 0.1; }
    update() { this.y += this.speed; if (this.y > height) this.reset(); }
    draw() { ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`; ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill(); }
}
function initParticles() { particles = []; for (let i = 0; i < Math.min(window.innerWidth / 8, 100); i++) { let p = new Particle(); p.y = Math.random() * height; particles.push(p); } }
function animate() { ctx.clearRect(0, 0, width, height); particles.forEach(p => { p.update(); p.draw(); }); requestAnimationFrame(animate); }
window.addEventListener('resize', () => { resize(); initParticles(); });
window.onload = function() { resize(); initParticles(); animate(); renderProducts(); initAuth(); initReviews(); showPaymentInfo(); const btnAll = document.querySelector('button[onclick="filterProducts(\'all\')"]'); if(btnAll) { btnAll.classList.remove('bg-white/5', 'text-gray-300'); btnAll.classList.add('bg-white', 'text-black'); } };