// pf.js

// Esta variable lleva la cuenta de la canción que está sonando. Si no hay, es 'null'.
let cancionSonando = null; 

// --- 1. La barra de arriba (TopBar) ---
const barraArriba = document.querySelector('.topbar');
const contenidoPrincipal = document.querySelector('.main-content');

// Hacemos que la barra cambie de color cuando te desplazas (scroll)
window.addEventListener('scroll', () => {
    if (window.scrollY > 0) {
        barraArriba.classList.add('scrolled'); // La oscurece
    } else {
        barraArriba.classList.remove('scrolled'); // Vuelve a su color normal
    }
});

// Arreglamos el espacio para que el contenido no quede debajo de la barra fija.
window.addEventListener('load', () => {
    contenidoPrincipal.style.paddingTop = `${barraArriba.offsetHeight + 20}px`; 
});
window.addEventListener('resize', () => {
    contenidoPrincipal.style.paddingTop = `${barraArriba.offsetHeight + 20}px`; 
});


// --- 2. Control de todas las tarjetas de música ---
const todasLasTarjetas = document.querySelectorAll(
    '.card-concentracion, .card-spotify-playlists'
);

// Vamos tarjeta por tarjeta para que cada una tenga su botón de Play que funciona.
todasLasTarjetas.forEach(tarjeta => {
    const contenedor = tarjeta.querySelector('.card');
    const imagenContenedor = contenedor.querySelector('.card-img');
    const etiquetaAudio = contenedor.querySelector('.audio-track');

    // 1. Creamos el botón verde de Play
    const botonPlay = document.createElement('button');
    botonPlay.innerHTML = '<i class="fa-solid fa-play"></i>';
    botonPlay.classList.add('btn-play'); 
    imagenContenedor.appendChild(botonPlay);

    // 2. Le damos la función de Play/Pausa al botón
    botonPlay.addEventListener('click', (evento) => {
        evento.stopPropagation(); // Evitamos que haga cosas raras

        // *** Lógica para que solo una canción suene a la vez ***
        
        // Si hay una canción sonando (cancionSonando) Y NO es esta canción (etiquetaAudio), la paramos.
        if (cancionSonando && cancionSonando !== etiquetaAudio) {
            cancionSonando.pause();
            
            // Buscamos el botón de esa canción que paramos y le volvemos a poner el ícono de Play.
            const botonAnterior = cancionSonando.closest('.card').querySelector('.btn-play');
            if (botonAnterior) {
                botonAnterior.innerHTML = '<i class="fa-solid fa-play"></i>';
            }
        }

        // *** Lógica de la canción actual
        if (etiquetaAudio.paused) {
            
            etiquetaAudio.play();
            botonPlay.innerHTML = '<i class="fa-solid fa-pause"></i>'; // Ponemos ícono de Pausa
            cancionSonando = etiquetaAudio; 
        } else {
            // Pausa
            etiquetaAudio.pause();
            botonPlay.innerHTML = '<i class="fa-solid fa-play"></i>'; // Icon de Play
            cancionSonando = null; // No hay musica
        }
    });
    //no suena automaticamente
    etiquetaAudio.addEventListener('ended', () => {
        botonPlay.innerHTML = '<i class="fa-solid fa-play"></i>';
        cancionSonando = null;
    });
});