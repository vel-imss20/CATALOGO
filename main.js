// 1. CONFIGURACIÓN INICIAL DE LA PÁGINA

// 1.1. Evita que el navegador restaure automáticamente una posición de desplazamiento anterior.
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

// 1.2. Coloca la página al inicio al cargar el documento.
window.scrollTo(0, 0);

// 1.3. Ejecuta las funciones cuando el contenido HTML ya se encuentra cargado.
document.addEventListener("DOMContentLoaded", () => {

    // 1.4. Detecta si la página se está visualizando desde un dispositivo móvil.
    const esDispositivoMovil = /Mobi|Android|iPhone/i.test(navigator.userAgent) || window.innerWidth <= 768;

    // 1.5. Define las instrucciones que aparecerán en los carruseles según el dispositivo.
    const textoGuiaCarrusel = esDispositivoMovil ? "Tap para visualizar" : "Click para visualizar";

    // 1.6. Define las instrucciones de uso del visor ampliado de imágenes.
    const textoGuiaModal = esDispositivoMovil ? "Tap para zoom | Deslice para navegar" : "Click para zoom | Click y arrastre para explorar";


    // 2. MENÚ HAMBURGUESA PARA DISPOSITIVOS MÓVILES

    // 2.1. Obtiene el botón que despliega el menú y el contenedor de enlaces.
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.getElementById('nav-menu');

    // 2.2. Activa los eventos del menú únicamente si ambos elementos existen en la página.
    if (mobileMenuBtn && navMenu) {

        // 2.2.1. Alterna la apertura y el cierre del menú al pulsar el botón.
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenuBtn.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // 2.2.2. Cierra el menú automáticamente después de seleccionar uno de sus enlaces.
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenuBtn.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }


    // 3. INDICACIONES DE USO PARA LOS CARRUSELES

    // 3.1. Agrega debajo de cada tarjeta una guía que indica cómo visualizar su contenido.
    document.querySelectorAll('.carrusel-tarjeta').forEach(carrusel => {
        const guia = document.createElement('div');
        guia.className = 'guia-carrusel';
        guia.textContent = textoGuiaCarrusel;
        carrusel.insertAdjacentElement('afterend', guia);
    });


    // 4. FILTROS MACRO DINÁMICOS

    // 4.1. Obtiene los botones principales y los grupos de contenido que controlan.
    const botonesMacro = document.querySelectorAll('.btn-filtro-macro');
    const gruposMacro = document.querySelectorAll('.grupo-macro');

    // 4.2. Configura los filtros principales cuando existen botones y secciones para mostrar.
    if (botonesMacro.length > 0 && gruposMacro.length > 0) {
        botonesMacro.forEach(boton => {
            boton.addEventListener('click', () => {

                // 4.2.1. Quita el estado activo de los demás botones y lo asigna al seleccionado.
                botonesMacro.forEach(b => b.classList.remove('activo'));
                boton.classList.add('activo');

                // 4.2.2. Identifica la sección que corresponde al botón seleccionado.
                const target = boton.getAttribute('data-target');

                // 4.2.3. Muestra el grupo seleccionado y oculta los demás.
                gruposMacro.forEach(grupo => {
                    if (grupo.id === 'seccion-' + target) {
                        grupo.style.display = 'block';
                    } else {
                        grupo.style.display = 'none';
                    }
                });
            });
        });

        // 4.3. Aplica automáticamente el filtro que ya aparece seleccionado al cargar.
        const botonMacroActivo = document.querySelector('.btn-filtro-macro.activo');
        if (botonMacroActivo) {
            botonMacroActivo.click();
        }
    }


    // 5. FILTROS POR CATEGORÍA

    // 5.1. Función reutilizable para filtrar tarjetas de ataúdes o urnas.
    function configurarFiltros(selectorBotones, selectorTarjetas, alAplicar) {
        const botones = document.querySelectorAll(selectorBotones);
        const tarjetas = document.querySelectorAll(selectorTarjetas);

        // 5.1.1. Comprueba que existan botones y tarjetas antes de configurar los eventos.
        if (botones.length > 0 && tarjetas.length > 0) {
            botones.forEach(btn => {
                btn.addEventListener('click', () => {
                    botones.forEach(b => b.classList.remove('activo'));
                    btn.classList.add('activo');

                    // 5.1.2. Lee la categoría seleccionada en el botón.
                    const categoriaFiltro = btn.getAttribute('data-filtro');

                    // 5.1.3. Compara la categoría de cada tarjeta y decide si debe mostrarse.
                    tarjetas.forEach(tarjeta => {
                        const categoriaTarjeta = tarjeta.getAttribute('data-categoria');
                        if (categoriaFiltro === 'todos' || categoriaTarjeta === categoriaFiltro) {
                            tarjeta.style.display = 'block';
                        } else {
                            tarjeta.style.display = 'none';
                        }
                    });

                    // 5.1.4. Ejecuta una función adicional cuando el filtro necesita actualizar otros elementos.
                    if (typeof alAplicar === 'function') alAplicar(categoriaFiltro);
                });
            });
        }
    }

    // 5.2. Configura los filtros correspondientes al catálogo de ataúdes.
    configurarFiltros('.btn-filtro-ataud', '.seccion-ataud-item');

    // 5.3. Aplica el filtro activo de ataúdes al cargar, sin depender del estilo display escrito en el HTML.
    const btnAtaudActivo = document.querySelector('.btn-filtro-ataud.activo');
    if (btnAtaudActivo) btnAtaudActivo.click();


    // 6. CARRUSELES GENERALES CON PUNTOS INDICADORES

    // 6.1. Función reutilizable para controlar el desplazamiento, los botones y los indicadores de cada carrusel.
    function inicializarCarruselConPuntos(track, items, btnPrev, btnNext, contenedorIndicadores) {

        // 6.1.1. Detiene la configuración si no existe el carrusel o no contiene elementos.
        if (!track || items.length === 0) return;

        // 6.1.2. Guarda la posición actual y la cantidad total de elementos del carrusel.
        let indice = 0;
        const total = items.length;
        const indicadoresContainer = document.getElementById(contenedorIndicadores);

        // 6.1.3. Actualiza la posición del carrusel y el aspecto del punto indicador activo.
        const actualizarCarrusel = () => {
            track.style.transform = `translateX(-${indice * 100}%)`;
            if (puntos.length > 0) {
                puntos.forEach((p, idx) => {
                    if (idx === indice) {
                        p.classList.add('activo');
                        p.style.transform = 'scale(1.2)';
                        p.style.backgroundColor = '#ffffff';
                    } else {
                        p.classList.remove('activo');
                        p.style.transform = 'scale(1)';
                        p.style.backgroundColor = 'rgba(255, 255, 255, 0.4)';
                    }
                });
            }
        };

        // 6.1.4. Crea un punto indicador por cada elemento del carrusel.
        if (indicadoresContainer) {
            indicadoresContainer.innerHTML = '';
            for (let i = 0; i < total; i++) {
                const punto = document.createElement('div');
                punto.classList.add('punto');
                if (i === 0) punto.classList.add('activo');

                punto.addEventListener('click', (e) => {
                    e.stopPropagation();
                    indice = i;
                    actualizarCarrusel();
                });

                indicadoresContainer.appendChild(punto);
            }
        }

        const puntos = indicadoresContainer ? indicadoresContainer.querySelectorAll('.punto') : [];

        // 6.1.5. Configura el botón para avanzar al siguiente elemento.
        if (btnNext) {
            btnNext.addEventListener('click', (e) => {
                e.stopPropagation();
                indice = (indice + 1) % total;
                actualizarCarrusel();
            });
        }

        // 6.1.6. Configura el botón para regresar al elemento anterior.
        if (btnPrev) {
            btnPrev.addEventListener('click', (e) => {
                e.stopPropagation();
                indice = (indice - 1 + total) % total;
                actualizarCarrusel();
            });
        }

        // 6.1.7. Registra los movimientos táctiles para permitir navegar deslizando el dedo.
        let touchStartX = 0;
        let touchEndX = 0;

        track.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        track.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const umbral = 50;
            if (touchEndX < touchStartX - umbral) {
                indice = (indice + 1) % total;
                actualizarCarrusel();
            }
            if (touchEndX > touchStartX + umbral) {
                indice = (indice - 1 + total) % total;
                actualizarCarrusel();
            }
        }, { passive: true });
    }

    // 6.2. Inicializa el carrusel de instalaciones.
    inicializarCarruselConPuntos(
        document.querySelector('.items-instalacion-track'),
        document.querySelectorAll('.item-instalacion'),
        document.querySelector('.btn-inst-prev'),
        document.querySelector('.btn-inst-next'),
        'indicadores-instalaciones'
    );

    // 6.3. Inicializa el carrusel de ataúdes de gama baja.
    inicializarCarruselConPuntos(
        document.querySelector('.items-gamabaja-track'),
        document.querySelectorAll('.item-gamabaja'),
        document.querySelector('.btn-gb-prev'),
        document.querySelector('.btn-gb-next'),
        'indicadores-gamabaja'
    );

    // 6.4. Inicializa el carrusel de ataúdes de gama media.
    inicializarCarruselConPuntos(
        document.querySelector('.items-gamamedia-track'),
        document.querySelectorAll('.item-gamamedia'),
        document.querySelector('.btn-gm-prev'),
        document.querySelector('.btn-gm-next'),
        'indicadores-gamamedia'
    );

    // 6.5. Inicializa el carrusel de ataúdes de gama alta.
    inicializarCarruselConPuntos(
        document.querySelector('.items-gamaalta-track'),
        document.querySelectorAll('.item-gamaalta'),
        document.querySelector('.btn-ga-prev'),
        document.querySelector('.btn-ga-next'),
        'indicadores-gamaalta'
    );

    // 6.6. Inicializa el carrusel de ataúdes de tallas pequeñas.
    inicializarCarruselConPuntos(
        document.querySelector('.items-tallaspequenas-track'),
        document.querySelectorAll('.item-tallaspequenas'),
        document.querySelector('.btn-tp-prev'),
        document.querySelector('.btn-tp-next'),
        'indicadores-tallaspequenas'
    );

    // 6.7. Inicializa el carrusel de ataúdes de tallas grandes.
    inicializarCarruselConPuntos(
        document.querySelector('.items-tallasgrandes-track'),
        document.querySelectorAll('.item-tallasgrandes'),
        document.querySelector('.btn-tg-prev'),
        document.querySelector('.btn-tg-next'),
        'indicadores-tallasgrandes'
    );


    // 7. CARRUSELES Y FILTROS DEL CATÁLOGO DE URNAS

    // 7.1. Guarda las instancias de los carruseles para poder actualizarlas después de aplicar un filtro.
    const carruselesUrnas = [];
    let carruselUrnasInfantil = null;

    // 7.2. Configura cada fila de urnas con navegación por grupos y puntos indicadores.
    function inicializarCarruselFilaUrnas(trackId, btnPrevSel, btnNextSel, contenedorIndicadoresId) {
        const track = document.getElementById(trackId);
        const btnPrev = document.querySelector(btnPrevSel);
        const btnNext = document.querySelector(btnNextSel);
        const indicadoresContainer = document.getElementById(contenedorIndicadoresId);

        // 7.2.1. Evita configurar la fila si no se encuentra el contenedor correspondiente.
        if (!track) return null;

        // 7.2.2. Obtiene todas las tarjetas y prepara una función para considerar solo las visibles.
        const todosLosItems = track.querySelectorAll('.tarjeta-urna-item');
        const obtenerItems = () => Array.from(todosLosItems).filter(i => i.style.display !== 'none');
        let indiceGrupo = 0;

        // 7.2.3. Define cuántas tarjetas se muestran por grupo según el ancho de pantalla.
        const obtenerVisibles = () => (window.innerWidth <= 768 ? 1 : 3);

        // 7.2.4. Calcula cuántos grupos de tarjetas se necesitan para mostrar todas las urnas visibles.
        function calcularTotalGrupos() {
            const visibles = obtenerVisibles();
            return Math.max(1, Math.ceil(obtenerItems().length / visibles));
        }

        // 7.2.5. Sincroniza el estado visual (.activo y estilos) de los puntos indicadores con indiceGrupo.
        function sincronizarEstadoPuntos() {
            if (!indicadoresContainer) return;
            const puntos = indicadoresContainer.querySelectorAll('.punto');
            puntos.forEach((punto, idx) => {
                if (idx === indiceGrupo) {
                    punto.classList.add('activo');
                    punto.style.transform = 'scale(1.2)';
                    punto.style.backgroundColor = '#ffffff';
                } else {
                    punto.classList.remove('activo');
                    punto.style.transform = 'scale(1)';
                    punto.style.backgroundColor = 'rgba(255, 255, 255, 0.4)';
                }
            });
        }

        // 7.2.6. Genera los puntos indicadores según el número de grupos disponibles.
        function actualizarPuntos() {
            if (!indicadoresContainer) return;
            const totalGrupos = calcularTotalGrupos();
            if (indiceGrupo >= totalGrupos) indiceGrupo = totalGrupos - 1;
            if (indiceGrupo < 0) indiceGrupo = 0;

            indicadoresContainer.innerHTML = '';

            for (let i = 0; i < totalGrupos; i++) {
                const punto = document.createElement('div');
                punto.classList.add('punto');

                punto.addEventListener('click', (e) => {
                    e.stopPropagation();
                    indiceGrupo = i;
                    actualizarPosicion();
                });
                indicadoresContainer.appendChild(punto);
            }

            sincronizarEstadoPuntos();
        }

        // 7.2.7. Calcula y aplica el desplazamiento horizontal de la fila y sincroniza los indicadores.
        function actualizarPosicion() {
            const items = obtenerItems();
            if (items.length === 0) {
                sincronizarEstadoPuntos();
                return;
            }
            const visibles = obtenerVisibles();
            const totalGrupos = calcularTotalGrupos();

            if (indiceGrupo >= totalGrupos) indiceGrupo = totalGrupos - 1;
            if (indiceGrupo < 0) indiceGrupo = 0;

            const anchoItem = items[0].getBoundingClientRect().width + 15;
            const desplazamiento = indiceGrupo * visibles * anchoItem;
            track.style.transform = `translateX(-${desplazamiento}px)`;
            sincronizarEstadoPuntos();
        }

        // 7.2.8. Permite avanzar al siguiente grupo de urnas.
        if (btnNext) {
            btnNext.addEventListener('click', (e) => {
                e.stopPropagation();
                const totalGrupos = calcularTotalGrupos();
                indiceGrupo = (indiceGrupo + 1) % totalGrupos;
                actualizarPosicion();
            });
        }

        // 7.2.9. Permite regresar al grupo anterior de urnas.
        if (btnPrev) {
            btnPrev.addEventListener('click', (e) => {
                e.stopPropagation();
                const totalGrupos = calcularTotalGrupos();
                indiceGrupo = (indiceGrupo - 1 + totalGrupos) % totalGrupos;
                actualizarPosicion();
            });
        }

        // 7.2.10. Recalcula grupos y sincroniza indicadores si cambia el tamaño de la ventana.
        window.addEventListener('resize', () => {
            actualizarPuntos();
            actualizarPosicion();
        });

        actualizarPuntos();
        actualizarPosicion();

        const instancia = {
            refrescar: () => {
                indiceGrupo = 0;
                actualizarPuntos();
                actualizarPosicion();
            }
        };

        // 7.2.11. Permite reiniciar el carrusel cuando cambia el filtro.
        carruselesUrnas.push(instancia);
        return instancia;
    }

    // 7.3. Inicializa la primera fila de urnas.
    inicializarCarruselFilaUrnas('track-urnas-1', '.btn-u1-prev', '.btn-u1-next', 'indicadores-urnas-1');

    // 7.4. Inicializa la segunda fila de urnas.
    inicializarCarruselFilaUrnas('track-urnas-2', '.btn-u2-prev', '.btn-u2-next', 'indicadores-urnas-2');

    // 7.5. Inicializa la tercera fila de urnas.
    inicializarCarruselFilaUrnas('track-urnas-3', '.btn-u3-prev', '.btn-u3-next', 'indicadores-urnas-3');

    // 7.5.1. Inicializa el carrusel único para urnas infantiles.
    carruselUrnasInfantil = inicializarCarruselFilaUrnas('track-urnas-infantil', '.btn-ui-prev', '.btn-ui-next', 'indicadores-urnas-infantil');


    // 7.6. CLASIFICACIÓN Y FILTROS DE URNAS

    // 7.6.1. Identifica los números de urnas que pertenecen a la categoría infantil.
    const urnasInfantiles = [1, 4, 6, 9, 14, 18, 21, 22, 23];

    // 7.6.2. Identifica las urnas especiales: sal para agua salada, arena para agua dulce y tierra para entierro.
    const urnasEspeciales = [44, 45, 46];

    // 7.6.3. Asigna una categoría a cada urna según su número y las listas especiales.
    function clasificarUrna(numero) {
        if (urnasEspeciales.includes(numero)) return 'especial';   // Tiene prioridad sobre las demás categorías.
        if (urnasInfantiles.includes(numero)) return 'infantil';   // Se clasifican exclusivamente como infantiles.
        if (numero <= 16) return 'basica';
        if (numero <= 35) return 'media';
        return 'alta';
    }

    // 7.6.4. Recorre las tarjetas de urnas y asigna su categoría a partir del número indicado en el texto alternativo de la imagen.
    document.querySelectorAll('#seccion-urnas .tarjeta-urna-item').forEach(item => {
        if (item.hasAttribute('data-categoria')) return;
        const img = item.querySelector('.carrusel-img');
        const coincidencia = img ? (img.getAttribute('alt') || '').match(/U(\d+)/i) : null;
        if (coincidencia) {
            item.setAttribute('data-categoria', clasificarUrna(parseInt(coincidencia[1], 10)));
        }
    });

    // 7.6.5. Actualiza la visibilidad de las filas y reinicia la posición de sus carruseles después de filtrar.
    function actualizarCarruselesUrnas(categoriaFiltro) {
        const bloqueTresCarruseles = document.querySelector('#seccion-urnas .bloque-tres-carruseles-urnas:not(#carrusel-urnas-infantil-wrapper)');
        const wrapperInfantil = document.getElementById('carrusel-urnas-infantil-wrapper');

        if (categoriaFiltro === 'infantil') {
            if (bloqueTresCarruseles) bloqueTresCarruseles.style.display = 'none';
            if (wrapperInfantil) wrapperInfantil.style.display = '';
            if (carruselUrnasInfantil) carruselUrnasInfantil.refrescar();
            return;
        }

        if (wrapperInfantil) wrapperInfantil.style.display = 'none';
        if (bloqueTresCarruseles) bloqueTresCarruseles.style.display = '';

        // Primero se muestran u ocultan las filas y después se recalcula cada carrusel.
        document.querySelectorAll('#seccion-urnas .bloque-tres-carruseles-urnas:not(#carrusel-urnas-infantil-wrapper) .contenedor-carrusel-fila').forEach(fila => {
            const hayVisibles = Array.from(fila.querySelectorAll('.tarjeta-urna-item'))
                .some(i => i.style.display !== 'none');
            fila.style.display = hayVisibles ? '' : 'none';
        });
        carruselesUrnas.forEach(c => c.refrescar());
    }

    // 7.7. Conecta los botones de categorías de urnas con sus tarjetas y actualiza los carruseles al filtrar.
    configurarFiltros('.btn-filtro-urna', '#seccion-urnas .tarjeta-urna-item', actualizarCarruselesUrnas);


    // 8. VISOR DE IMÁGENES (LIGHTBOX), ZOOM Y DESPLAZAMIENTO

    // 8.1. Obtiene los elementos HTML que componen el visor de imágenes.
    const modalLightbox = document.getElementById('modalLightbox');
    const modalZoomContainer = document.getElementById('modalZoomContainer');
    const cerrarModal = document.querySelector('.cerrar-modal');
    const imagenesParaZoom = document.querySelectorAll('.carrusel-img');
    const modalIndicadores = document.getElementById('modalIndicadores');
    const modalPrev = document.getElementById('modalPrev');
    const modalNext = document.getElementById('modalNext');

    // 8.2. Configura el visor únicamente si existen sus contenedores principales.
    if (modalLightbox && modalZoomContainer) {

        // 8.2.1. Variables para controlar la galería, la imagen activa y el estado del zoom/arrastre.
        let galeriaActual = [];
        let indiceActual = 0;
        let modalTrack = null;
        let slideImgs = [];
        let esSeccionUrnas = false;

        let escala = 1;
        let posX = 0;
        let posY = 0;
        let arrastrando = false;
        let inicioX = 0;
        let inicioY = 0;
        let downX = 0;
        let downY = 0;
        let isDragging = false;

        // 8.2.2. Aplica el zoom y la posición de desplazamiento a la imagen seleccionada.
        function actualizarTransformacionActiva() {
            if (slideImgs[indiceActual]) {
                slideImgs[indiceActual].style.transform = `translate(${posX}px, ${posY}px) scale(${escala})`;
                slideImgs[indiceActual].style.cursor = escala > 1 ? 'grab' : 'zoom-in';
            }
        }

        // 8.2.3. Restablece el zoom y la posición de todas las imágenes al tamaño original.
        function resetZoom() {
            escala = 1;
            posX = 0;
            posY = 0;
            slideImgs.forEach(img => {
                if (img) {
                    img.style.transform = 'translate(0px, 0px) scale(1)';
                    img.style.cursor = 'zoom-in';
                }
            });
        }

        // 8.2.4. Cambia la imagen visible y actualiza los controles e indicadores del visor.
        function actualizarImagenModal() {
            if (!modalTrack) return;
            resetZoom();
            modalTrack.style.transform = `translateX(-${indiceActual * 100}%)`;

            if (modalPrev && modalNext) {
                const mostrarControles = galeriaActual.length > 1 && !esSeccionUrnas;
                modalPrev.style.setProperty('display', mostrarControles ? 'flex' : 'none', 'important');
                modalNext.style.setProperty('display', mostrarControles ? 'flex' : 'none', 'important');
            }

            if (modalIndicadores) {
                modalIndicadores.innerHTML = '';
                if (galeriaActual.length > 1 && !esSeccionUrnas) {
                    galeriaActual.forEach((_, idx) => {
                        const punto = document.createElement('div');
                        punto.style.width = '10px';
                        punto.style.height = '10px';
                        punto.style.borderRadius = '50%';
                        punto.style.transition = 'background-color 0.3s ease, transform 0.3s ease';
                        punto.style.backgroundColor = idx === indiceActual ? 'rgba(255, 255, 255, 1)' : 'rgba(255, 255, 255, 0.4)';
                        punto.style.transform = idx === indiceActual ? 'scale(1.2)' : 'scale(1)';
                        modalIndicadores.appendChild(punto);
                    });
                }
            }
        }

        // 8.2.5. Asigna el evento de apertura del visor a todas las imágenes del catálogo.
        imagenesParaZoom.forEach(img => {
            img.addEventListener('click', function(e) {
                e.preventDefault();

                // 8.2.5.1. Recupera las imágenes asociadas a la tarjeta o utiliza la imagen seleccionada como única opción.
                const dataGaleria = this.getAttribute('data-galeria');
                galeriaActual = dataGaleria ? dataGaleria.split(',').map(url => url.trim()) : [this.src];

                // 8.2.5.2. Detecta si la imagen pertenece a la sección de urnas para ajustar el comportamiento del visor.
                const rutaLower = this.src.toLowerCase();
                const estaEnUrnasHTML = this.closest('#seccion-urnas') !== null;
                esSeccionUrnas = rutaLower.includes('urnas') || estaEnUrnasHTML;

                indiceActual = 0;
                for (let i = 0; i < galeriaActual.length; i++) {
                    if (this.src.includes(galeriaActual[i]) || galeriaActual[i].includes(this.getAttribute('src'))) {
                        indiceActual = i;
                        break;
                    }
                }

                // 8.2.5.3. Selecciona el fondo del visor de acuerdo con el tipo de dispositivo.
                const esMovilReal = /Mobi|Android|iPhone/i.test(navigator.userAgent) || window.innerWidth <= 768;
                if (esMovilReal) {
                    modalLightbox.style.backgroundImage = "url('MULTIMEDIA/IMAGENES/FONDOS/fondo_catalogo_mov.png')";
                } else {
                    modalLightbox.style.backgroundImage = "url('MULTIMEDIA/IMAGENES/FONDOS/fondo_catalogo_pc.png')";
                }

                // 8.2.5.4. Limpia el contenido anterior y prepara el contenedor para la nueva galería.
                modalZoomContainer.innerHTML = '';
                modalZoomContainer.style.overflow = 'hidden';

                // 8.2.5.5. Crea la pista horizontal donde se colocarán las imágenes ampliadas.
                modalTrack = document.createElement('div');
                modalTrack.style.cssText = 'display: flex; transition: transform 0.35s ease-in-out; width: 100%; height: 100%; pointer-events: auto; align-items: center;';

                slideImgs = [];

                // 8.2.5.6. Crea una diapositiva por cada imagen de la galería.
                galeriaActual.forEach(urlImg => {
                    const slideDiv = document.createElement('div');
                    slideDiv.className = 'modal-slide-item';
                    slideDiv.style.cssText = 'flex: 0 0 100%; min-width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;';

                    const slideImg = document.createElement('img');
                    slideImg.src = urlImg;
                    slideImg.alt = 'Imagen ampliada';
                    slideImg.id = 'imgAmpliada';

                    // 8.2.5.6.1. EVENTOS DEL RATÓN PARA COMPUTADORAS
                    // Registra el punto inicial del arrastre con el botón izquierdo.
                    slideImg.addEventListener('mousedown', (ev) => {
                        if (ev.button !== 0) return;
                        ev.preventDefault();
                        downX = ev.clientX;
                        downY = ev.clientY;
                        inicioX = ev.clientX - posX;
                        inicioY = ev.clientY - posY;
                        isDragging = false;
                    });

                    // 8.2.5.6.2. EVENTOS TÁCTILES PARA DISPOSITIVOS MÓVILES
                    // Permiten ampliar y desplazar la imagen mediante gestos.
                    slideImg.addEventListener('touchstart', (ev) => {
                        if (ev.touches.length === 1) {
                            downX = ev.touches[0].clientX;
                            downY = ev.touches[0].clientY;
                            inicioX = downX - posX;
                            inicioY = downY - posY;
                            isDragging = false;
                        }
                    }, { passive: true });

                    slideImg.addEventListener('touchmove', (ev) => {
                        if (escala > 1 && ev.touches.length === 1) {
                            const currentX = ev.touches[0].clientX;
                            const currentY = ev.touches[0].clientY;
                            const dist = Math.hypot(currentX - downX, currentY - downY);
                            if (dist > 5) {
                                isDragging = true;
                                arrastrando = true;
                                posX = currentX - inicioX;
                                posY = currentY - inicioY;
                                actualizarTransformacionActiva();
                                ev.preventDefault(); // Evita que la página se desplace mientras se arrastra la imagen.
                            }
                        }
                    }, { passive: false });

                    slideImg.addEventListener('touchend', (ev) => {
                        if (!isDragging && escala === 1) {
                            // 8.2.5.6.2.1. Un toque sencillo amplía la imagen.
                            escala = 2.5;
                            actualizarTransformacionActiva();
                        } else if (!isDragging && escala > 1) {
                            // 8.2.5.6.2.2. Un segundo toque sencillo restablece el tamaño original.
                            escala = 1;
                            posX = 0;
                            posY = 0;
                            actualizarTransformacionActiva();
                        }
                        arrastrando = false;
                    });

                    slideImg.addEventListener('click', (ev) => {
                        if (esMovilReal) return; // En móviles, el zoom se controla mediante touchend para evitar conflictos.
                        ev.stopPropagation();
                        const dist = Math.hypot(ev.clientX - downX, ev.clientY - downY);
                        if (isDragging || dist > 5) return;

                        escala = escala === 1 ? 2.5 : 1;
                        if (escala === 1) { posX = 0; posY = 0; }
                        actualizarTransformacionActiva();
                    });

                    slideDiv.appendChild(slideImg);
                    modalTrack.appendChild(slideDiv);
                    slideImgs.push(slideImg);
                });

                modalZoomContainer.appendChild(modalTrack);

                // 8.2.5.7. Crea o actualiza el texto de ayuda que explica cómo utilizar el visor.
                let guiaModalEl = document.getElementById('guiaModalDinamica');
                if (!guiaModalEl) {
                    guiaModalEl = document.createElement('div');
                    guiaModalEl.id = 'guiaModalDinamica';
                    guiaModalEl.className = 'guia-modal';
                    modalLightbox.appendChild(guiaModalEl);
                }
                guiaModalEl.textContent = textoGuiaModal;
                guiaModalEl.style.display = 'block';

                // 8.2.5.8. Muestra la imagen inicial y abre el visor, bloqueando el desplazamiento de fondo.
                actualizarImagenModal();
                document.body.classList.add('modal-abierto');
                modalLightbox.style.display = 'flex';
                document.body.style.overflow = 'hidden';
            });
        });

        // 8.2.6. Permite desplazar la imagen ampliada con el ratón en computadoras.
        window.addEventListener('mousemove', (e) => {
            if (modalLightbox.style.display !== 'flex') return;
            if (e.buttons === 0) { arrastrando = false; return; }
            const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
            if (dist > 5) {
                isDragging = true;
                if (escala > 1) {
                    arrastrando = true;
                    posX = e.clientX - inicioX;
                    posY = e.clientY - inicioY;
                    actualizarTransformacionActiva();
                    if (slideImgs[indiceActual]) slideImgs[indiceActual].style.cursor = 'grabbing';
                }
            }
        });

        // 8.2.7. Finaliza el arrastre con el ratón y restaura el cursor correspondiente.
        window.addEventListener('mouseup', () => {
            if (arrastrando) {
                arrastrando = false;
                if (escala > 1 && slideImgs[indiceActual]) slideImgs[indiceActual].style.cursor = 'grab';
            }
        });

        // 8.2.8. Configura la navegación hacia la imagen anterior.
        if (modalPrev) {
            modalPrev.addEventListener('click', (e) => {
                e.stopPropagation();
                if (galeriaActual.length > 1 && !esSeccionUrnas) {
                    indiceActual = (indiceActual - 1 + galeriaActual.length) % galeriaActual.length;
                    actualizarImagenModal();
                }
            });
        }

        // 8.2.9. Configura la navegación hacia la imagen siguiente.
        if (modalNext) {
            modalNext.addEventListener('click', (e) => {
                e.stopPropagation();
                if (galeriaActual.length > 1 && !esSeccionUrnas) {
                    indiceActual = (indiceActual + 1) % galeriaActual.length;
                    actualizarImagenModal();
                }
            });
        }

        // 8.2.10. Cierra el visor y restablece los elementos y estilos temporales.
        const cerrarModalFunc = () => {
            modalLightbox.style.display = 'none';
            document.body.style.overflow = '';
            document.body.classList.remove('modal-abierto');
            modalZoomContainer.innerHTML = '';
            modalTrack = null;
            slideImgs = [];
            resetZoom();
            esSeccionUrnas = false;
            if (modalIndicadores) modalIndicadores.innerHTML = '';
            const guiaModalEl = document.getElementById('guiaModalDinamica');
            if (guiaModalEl) guiaModalEl.remove();
        };

        // 8.2.11. Permite cerrar el visor mediante el botón, el fondo o la tecla Escape.
        if (cerrarModal) cerrarModal.addEventListener('click', cerrarModalFunc);
        modalLightbox.addEventListener('click', (e) => {
            if (e.target === modalLightbox) cerrarModalFunc();
        });

        // 8.2.12. Permite cerrar el visor con Escape y navegar entre imágenes con las flechas del teclado.
        window.addEventListener('keydown', (e) => {
            if (modalLightbox.style.display === 'flex') {
                if (e.key === 'Escape') cerrarModalFunc();
                if (e.key === 'ArrowLeft' && modalPrev) modalPrev.click();
                if (e.key === 'ArrowRight' && modalNext) modalNext.click();
            }
        });
    }


    // 9. CONTROL DEL VIDEO DE FONDO

    // 9.1. En Inicio, el video puede pausarse y reproducirse con audio; en Catálogo y Contactos se reproduce automáticamente y sin sonido.

    // 9.2. Obtiene el video principal, el video desenfocado y sus botones de control.
    const videoFondo = document.getElementById('videoFondo');
    const videoFondoBlur = document.getElementById('videoFondoBlur');
    const btnPlayPause = document.getElementById('btnPlayPause');
    const btnReiniciar = document.getElementById('btnReiniciar');

    // 9.3. Configura el comportamiento del video cuando el elemento principal existe.
    if (videoFondo) {

        // 9.3.1. Identifica la página de inicio mediante la presencia del botón de reproducción.
        const esIndex = btnPlayPause !== null;

        if (esIndex) {

            // 9.3.2. PÁGINA DE INICIO: inicia pausado y permite reproducir el video con audio.
            videoFondo.muted = false;
            videoFondo.pause();
            if (videoFondoBlur) {
                videoFondoBlur.muted = true;
                videoFondoBlur.pause();
            }

            // 9.3.3. Alterna entre reproducir y pausar el video principal y su versión desenfocada.
            btnPlayPause.addEventListener('click', () => {
                if (videoFondo.paused) {
                    videoFondo.play();
                    if (videoFondoBlur) videoFondoBlur.play();
                    btnPlayPause.textContent = '❚❚';
                } else {
                    videoFondo.pause();
                    if (videoFondoBlur) videoFondoBlur.pause();
                    btnPlayPause.textContent = '►';
                }
            });

            // 9.3.4. Reinicia la reproducción desde el principio cuando se pulsa el botón correspondiente.
            if (btnReiniciar) {
                btnReiniciar.addEventListener('click', () => {
                    videoFondo.currentTime = 0;
                    videoFondo.play();
                    if (videoFondoBlur) {
                        videoFondoBlur.currentTime = 0;
                        videoFondoBlur.play();
                    }
                    if (btnPlayPause) btnPlayPause.textContent = '❚❚';
                });
            }

        } else {

            // 9.3.5. CATÁLOGO Y CONTACTOS: reproduce el video automáticamente y sin sonido.
            videoFondo.muted = true;
            videoFondo.play().catch(() => {});
            if (videoFondoBlur) {
                videoFondoBlur.muted = true;
                videoFondoBlur.play().catch(() => {});
            }
        }
    }


    // 10. COPIAR INFORMACIÓN AL PORTAPAPELES

    // 10.1. Activa la función de copia en los teléfonos y el correo electrónico marcados como copiables.
    document.querySelectorAll('.elemento-copiable').forEach(elemento => {
        elemento.addEventListener('click', () => {

            // 10.1.1. Recupera el contenido almacenado en el atributo data-valor.
            const textoACopiar = elemento.getAttribute('data-valor');

            // 10.1.2. Copia el contenido y muestra una confirmación cuando la operación se completa.
            navigator.clipboard.writeText(textoACopiar).then(() => {
                const aviso = document.createElement('div');
                aviso.textContent = '¡Copiado al portapapeles!';
                aviso.style.cssText = 'position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); background-color: #4CAF50; color: white; padding: 10px 20px; border-radius: 5px; z-index: 10000; font-weight: bold;';
                document.body.appendChild(aviso);
                setTimeout(() => aviso.remove(), 2000);
            });
        });
    });


    // 11. MODAL DE CONTACTO DE PROMOTORES PARA LOS BOTONES CONSULTAR

    // 11.1. Obtiene el modal, su botón de cierre y los botones que pueden abrirlo.
    const modalPromotores = document.getElementById('modalPromotores');
    const cerrarModalPromotores = document.getElementById('cerrarModalPromotores');
    const botonesConsultar = document.querySelectorAll('.btn-accion');

    // 11.2. Configura la ventana de contacto si el modal está presente en la página.
    if (modalPromotores) {

        // 11.2.1. Abre el modal al pulsar un botón de consulta y evita la navegación del enlace.
        botonesConsultar.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault(); // Evita que el enlace navegue a contactos.html.
                modalPromotores.style.display = 'flex';
                document.body.style.overflow = 'hidden';
            });
        });

        // 11.2.2. Cierra el modal y permite nuevamente el desplazamiento de la página.
        const cerrarPromotoresFunc = () => {
            modalPromotores.style.display = 'none';
            document.body.style.overflow = '';
        };

        // 11.2.3. Permite cerrar el modal mediante su botón de cierre.
        if (cerrarModalPromotores) {
            cerrarModalPromotores.addEventListener('click', cerrarPromotoresFunc);
        }

        // 11.2.4. También cierra el modal cuando se hace clic fuera de su contenido.
        modalPromotores.addEventListener('click', (e) => {
            if (e.target === modalPromotores) {
                cerrarPromotoresFunc();
            }
        });

        // 11.2.5. Permite cerrar el modal al presionar la tecla Escape.
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalPromotores.style.display === 'flex') {
                cerrarPromotoresFunc();
            }
        });
    }
});
