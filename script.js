// script.js (VERSIÓN FINAL CONCISA)

let cancionSonando = null; 

// --- SELECTORES ---
const [barraArriba, contenidoPrincipal, buttonsUserContainer, authModal, searchInput, miniCardsContainer] = [
    document.querySelector('.topbar'), 
    document.querySelector('.main-content'), 
    document.querySelector('.buttons-user'), 
    document.getElementById('auth-modal'), 
    document.getElementById('search-input'),
    document.getElementById('mini-cards-container')
];

const [registerForm, loginForm] = [document.getElementById('register-form'), document.getElementById('login-form')];
const [registerMessage, loginMessage] = [document.getElementById('register-message'), document.getElementById('login-message')];
const allCards = document.querySelectorAll('.card-concentracion, .card-spotify-playlists');


// === UTILITIES & AUTH ===
const getUsers = () => JSON.parse(localStorage.getItem('spotify_users') || '[]');
const saveUsers = (users) => localStorage.setItem('spotify_users', JSON.stringify(users));
const setLoggedInUser = (username) => { localStorage.setItem('spotify_logged_in_user', username); updateUserInterface(username); };
const logout = () => { localStorage.removeItem('spotify_logged_in_user'); updateUserInterface(null); alert('Has cerrado sesión correctamente.'); };

const openModal = (formType) => {
    if (!authModal) return;
    authModal.style.display = 'block'; 
    if (registerMessage) registerMessage.textContent = '';
    if (loginMessage) loginMessage.textContent = '';
    
    registerForm.style.display = (formType === 'register') ? 'block' : 'none';
    loginForm.style.display = (formType === 'login') ? 'block' : 'none';
};

const updateUserInterface = (username) => {
    if (!buttonsUserContainer) return;
    buttonsUserContainer.innerHTML = ''; 

    if (username) {
        buttonsUserContainer.innerHTML = `
            <div class="user-profile"><button class="btn-profile" id="btn-user-menu"><i class="fa-solid fa-user-circle"></i> <span>${username}</span></button></div>
            <button class="btn-logout btn-full" id="btn-logout">Cerrar Sesión</button>
        `;
        document.getElementById('btn-logout')?.addEventListener('click', logout);
    } else {
        buttonsUserContainer.innerHTML = `
            <button class="btn-register" id="btn-register-open">Registrarte</button>
            <button class="btn-login btn-full" id="btn-login-open">Iniciar sesión</button>
        `;
        document.getElementById('btn-register-open')?.addEventListener('click', () => openModal('register'));
        document.getElementById('btn-login-open')?.addEventListener('click', () => openModal('login'));
    }
};


// === LOGIC CORE ===

const handleMusicPlay = (tarjeta, playButton, etiquetaAudio) => {
    if (cancionSonando && cancionSonando !== etiquetaAudio) {
        cancionSonando.pause();
        const prevButton = cancionSonando.closest('.card').querySelector('.btn-play');
        if (prevButton) prevButton.innerHTML = '<i class="fa-solid fa-play"></i>';
    }

    if (etiquetaAudio.paused) {
        etiquetaAudio.play();
        playButton.innerHTML = '<i class="fa-solid fa-pause"></i>';
        cancionSonando = etiquetaAudio; 
    } else {
        etiquetaAudio.pause();
        playButton.innerHTML = '<i class="fa-solid fa-play"></i>';
        cancionSonando = null; 
    }
};

const populateMiniCards = () => {
    if (!miniCardsContainer || allCards.length === 0) return;
    
    let availableCards = Array.from(allCards);
    for (let i = availableCards.length - 1; i > 0; i--) { // Shuffle
        const j = Math.floor(Math.random() * (i + 1));
        [availableCards[i], availableCards[j]] = [availableCards[j], availableCards[i]];
    }
    const cardsToUse = availableCards.slice(0, 4);

    miniCardsContainer.innerHTML = '';
    cardsToUse.forEach(cardElement => {
        const [imgEl, titleEl] = [cardElement.querySelector('.card-img img'), cardElement.querySelector('h2')];
        if (!imgEl || !titleEl) return;

        const wrapper = document.createElement('div');
        wrapper.classList.add('mini-card-item');

        const cloneImg = imgEl.cloneNode(true); 
        const textWrapper = document.createElement('div');
        textWrapper.innerHTML = `<span class="mini-card-title">${titleEl.textContent}</span>`;
        
        wrapper.append(cloneImg, textWrapper);
        miniCardsContainer.appendChild(wrapper);

        // Click functionality: trigger play on the original card
        wrapper.addEventListener('click', () => cardElement.querySelector('.btn-play')?.click());
    });
};


// === INITIALIZATION ===
document.addEventListener('DOMContentLoaded', () => {
    
    // UI Adjustments (Scroll & Padding)
    window.addEventListener('scroll', () => {
        if (barraArriba && window.scrollY > 0) barraArriba.classList.add('scrolled');
        else if (barraArriba) barraArriba.classList.remove('scrolled');
    });
    const adjustPadding = () => { if (barraArriba && contenidoPrincipal) contenidoPrincipal.style.paddingTop = `${barraArriba.offsetHeight + 20}px`; };
    adjustPadding();
    window.addEventListener('resize', adjustPadding);

    // Card Music Setup
    allCards.forEach(tarjeta => {
        const [contenedor, imagenContenedor] = [tarjeta.querySelector('.card'), tarjeta.querySelector('.card-img')];
        const etiquetaAudio = contenedor.querySelector('.audio-track');

        const botonPlay = document.createElement('button');
        botonPlay.innerHTML = '<i class="fa-solid fa-play"></i>';
        botonPlay.classList.add('btn-play'); 
        imagenContenedor.appendChild(botonPlay);

        botonPlay.addEventListener('click', (e) => {
            e.stopPropagation(); 
            handleMusicPlay(tarjeta, botonPlay, etiquetaAudio);
        });
        
        etiquetaAudio.addEventListener('ended', () => {
            botonPlay.innerHTML = '<i class="fa-solid fa-play"></i>';
            cancionSonando = null;
        });
    });

    // Auth & Modal Setup
    const checkLoginState = () => { updateUserInterface(localStorage.getItem('spotify_logged_in_user')); };
    checkLoginState(); 

    document.querySelector('.close-button')?.addEventListener('click', () => authModal.style.display = 'none');
    window.addEventListener('click', (event) => { if (event.target === authModal) authModal.style.display = 'none'; });

    document.getElementById('show-login')?.addEventListener('click', (e) => { e.preventDefault(); openModal('login'); });
    document.getElementById('show-register')?.addEventListener('click', (e) => { e.preventDefault(); openModal('register'); });

    // Handle Register
    registerForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const [email, password, username] = [document.getElementById('register-email').value.trim(), document.getElementById('register-password').value, document.getElementById('register-username').value.trim()];
        const users = getUsers();
        if (users.some(u => u.email === email || u.username === username)) {
            registerMessage.textContent = 'El email o nombre de usuario ya está registrado.'; registerMessage.style.color = 'red'; return;
        }
        users.push({ email, password, username }); saveUsers(users);
        registerMessage.textContent = `Spotify: Registro exitoso para ${username}.`; registerMessage.style.color = 'green'; registerForm.reset();
        setTimeout(() => openModal('login'), 1500);
    });

    // Handle Login
    loginForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const [identifier, password] = [document.getElementById('login-identifier').value.trim(), document.getElementById('login-password').value];
        const user = getUsers().find(u => (u.email === identifier || u.username === identifier) && u.password === password);

        if (user) {
            loginMessage.textContent = `Spotify: Sesión iniciada como ${user.username}.`; loginMessage.style.color = 'green'; setLoggedInUser(user.username);
            setTimeout(() => { authModal.style.display = 'none'; loginForm.reset(); loginMessage.textContent = ''; }, 1500);
        } else {
            loginMessage.textContent = 'Credenciales incorrectas. Inténtalo de nuevo.'; loginMessage.style.color = 'red';
        }
    });

    // Search Filtering
    searchInput?.addEventListener('input', (e) => { filterCards(e.target.value); });

    // Populate Mini-Cards
    populateMiniCards();
});