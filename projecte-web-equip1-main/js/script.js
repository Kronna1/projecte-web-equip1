document.addEventListener('DOMContentLoaded', () => {
    iniciarCarrusels();
    iniciarFormulari();
});

/* ===================== CARRUSELS ===================== */
function iniciarCarrusels() {
    // Les 4 primeres imatges de la portada
    crearCarrusel(document.querySelectorAll('.hero article > img'));

    // La galeria
    crearCarrusel(document.querySelectorAll('.galeria img'), document.querySelector('.galeria'));
}

function crearCarrusel(llista, contenidor) {
    const imatges = Array.from(llista);
    if (imatges.length === 0) return;

    // Si no hi ha contenidor, el creem just on hi ha la primera imatge
    if (!contenidor) {
        contenidor = document.createElement('div');
        imatges[0].before(contenidor);
    }
    contenidor.classList.add('carrusel');

    // Creem la pista que es mou
    const pista = document.createElement('div');
    pista.className = 'carrusel-pista';

    imatges.forEach((img) => pista.appendChild(img));

    // Dupliquem les imatges perquè el bucle no tingui talls
    imatges.forEach((img) => {
        const copia = img.cloneNode(true);
        copia.setAttribute('aria-hidden', 'true');
        pista.appendChild(copia);
    });

    contenidor.appendChild(pista);

    // Velocitat: 3 segons per imatge
    pista.style.animationDuration = (imatges.length * 3) + 's';
}

/* ===================== FORMULARI ===================== */
function iniciarFormulari() {
    const formulari = document.querySelector('form');
    if (!formulari) return;

    // Desactivem la validació del navegador per fer servir la nostra
    formulari.noValidate = true;

    const camps = formulari.querySelectorAll('input, textarea, select');
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const regexTelefon = /^[0-9+\s]{9,15}$/;

    function obtenirError(camp) {
        const tipus = camp.type;
        if (['submit', 'button', 'reset', 'hidden'].includes(tipus)) return '';

        if (tipus === 'checkbox') {
            return camp.checked ? '' : 'Has d\'acceptar aquesta casella.';
        }

        const valor = camp.value.trim();

        if (valor === '') return 'Aquest camp és obligatori.';

        if (tipus === 'email' && !regexEmail.test(valor)) {
            return 'Introdueix un correu electrònic vàlid.';
        }
        if (tipus === 'tel' && !regexTelefon.test(valor)) {
            return 'Introdueix un telèfon vàlid.';
        }
        if (camp.tagName === 'TEXTAREA' && valor.length < 10) {
            return 'El missatge ha de tenir almenys 10 caràcters.';
        }
        if (camp.tagName === 'INPUT' && tipus === 'text' && valor.length < 2) {
            return 'Ha de tenir almenys 2 caràcters.';
        }
        return '';
    }

    function mostrarError(camp, missatge) {
        let error = camp.parentElement.querySelector('.error-missatge[data-per="' + camp.id + '"]');
        if (!error) {
            error = document.createElement('span');
            error.className = 'error-missatge';
            error.dataset.per = camp.id;
            camp.insertAdjacentElement('afterend', error);
        }
        error.textContent = missatge;
        camp.classList.toggle('camp-error', missatge !== '');
        camp.classList.toggle('camp-ok', missatge === '');
    }

    function validarCamp(camp) {
        if (!camp.id) camp.id = 'camp-' + Math.random().toString(36).slice(2, 8);
        const missatge = obtenirError(camp);
        if (['submit', 'button', 'reset', 'hidden'].includes(camp.type)) return true;
        mostrarError(camp, missatge);
        return missatge === '';
    }

    // Validació mentre l'usuari escriu / en sortir del camp
    camps.forEach((camp) => {
        camp.addEventListener('blur', () => validarCamp(camp));
        camp.addEventListener('input', () => {
            if (camp.classList.contains('camp-error')) validarCamp(camp);
        });
    });

    // Missatge final
    const resultat = document.createElement('p');
    resultat.className = 'form-resultat';
    formulari.appendChild(resultat);

    formulari.addEventListener('submit', (e) => {
        e.preventDefault();
        let totBe = true;
        let primerError = null;

        camps.forEach((camp) => {
            if (!validarCamp(camp)) {
                totBe = false;
                if (!primerError) primerError = camp;
            }
        });

        if (!totBe) {
            resultat.textContent = 'Revisa els camps marcats en vermell.';
            resultat.className = 'form-resultat form-resultat-error';
            primerError.focus();
            return;
        }

        resultat.textContent = 'Missatge enviat correctament. Gràcies per contactar amb nosaltres!';
        resultat.className = 'form-resultat form-resultat-ok';
        formulari.reset();
        camps.forEach((camp) => camp.classList.remove('camp-ok', 'camp-error'));
        formulari.querySelectorAll('.error-missatge').forEach((el) => (el.textContent = ''));
    });
}