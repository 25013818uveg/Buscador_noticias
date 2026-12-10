// Link de la API 
const urlApi = 'https://api.spaceflightnewsapi.net/v4/articles/?search=telescope%20planet%20star&limit=6';

const cajaNoticias = document.getElementById('caja-noticias');
const mensajeEstado = document.getElementById('mensaje-estado');
const botonActualizar = document.getElementById('boton-actualizar');

// ponemos avisos en pantalla
function ponerAviso(texto, tipo) {
  mensajeEstado.textContent = texto;
  mensajeEstado.className = 'mensaje-estado visible ' + tipo;
}

function quitarAviso() {
  mensajeEstado.textContent = '';
  mensajeEstado.className = 'mensaje-estado';
}

// traduccion
async function traducirTexto(textoIngles) {
  if (!textoIngles) return '';
  try {
    const urlTraductor = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(textoIngles) + '&langpair=en|es';
    const resp = await fetch(urlTraductor);
    const jsonTraducido = await resp.json();
    return jsonTraducido.responseData.translatedText || textoIngles;
  } catch (e) {

    return textoIngles;
  }
}

//traduce los textos y va creando las tarjetas
async function mostrarEnPantalla(listaNoticias) {

  cajaNoticias.innerHTML = '';


  const noticiasEnEspanol = await Promise.all(
    listaNoticias.map(async (noticia) => {
      const textoCrudo = noticia.summary ? noticia.summary.trim() : 'Sin descripcion disponible.';
      const resumenCorto = textoCrudo.length > 150 ? textoCrudo.slice(0, 150) + '...' : textoCrudo;

      //traduccion del titulo y del resumen
      const tituloEsp = await traducirTexto(noticia.title);
      const resumenEsp = await traducirTexto(resumenCorto);

      return {
        ...noticia,
        tituloEsp,
        resumenEsp
      };
    })
  );

  noticiasEnEspanol.forEach((noticia) => {
    // Creamos el tarjeta de cada noticia
    const tarjeta = document.createElement('article');
    tarjeta.className = 'tarjeta-noticia';

    
    const imagen = document.createElement('img');
    imagen.className = 'tarjeta-imagen';
    imagen.src = noticia.image_url || 'https://via.placeholder.com/400x200?text=Espacio';
    imagen.alt = noticia.tituloEsp;

    const cuerpo = document.createElement('div');
    cuerpo.className = 'tarjeta-cuerpo';

    // Titulo con enlace para abrir la noticia completa
    const titulo = document.createElement('h2');
    titulo.className = 'tarjeta-titulo';

    const link = document.createElement('a');
    link.href = noticia.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = noticia.tituloEsp;
    titulo.appendChild(link);

   
    const resumen = document.createElement('p');
    resumen.className = 'tarjeta-resumen';
    resumen.textContent = noticia.resumenEsp;

   
    const fecha = document.createElement('p');
    fecha.className = 'tarjeta-fecha';
    fecha.textContent = 'Publicado: ' + noticia.published_at.slice(0, 10);

    // Metemos todo dentro de la tarjeta y luego a la caja principal
    cuerpo.append(titulo, resumen, fecha);
    tarjeta.append(imagen, cuerpo);
    cajaNoticias.appendChild(tarjeta);
  });
}

// Funcion asincrona para jalar los datos sin recargar la pagina
async function pedirNoticias() {
  botonActualizar.disabled = true;
  ponerAviso('Cargando y traduciendo noticias del espacio...', 'info');

  try {
    const respuesta = await fetch(urlApi);

    // Checamos si la API si contesto bien
    if (!respuesta.ok) {
      throw new Error('La API no contesto bien (Error ' + respuesta.status + ')');
    }

    // Pasamos la respuesta a JSON
    const datos = await respuesta.json();
    const lista = datos.results;

    // Validamos por si la API contesta bien pero no trae ninguna noticia
    if (!Array.isArray(lista) || lista.length === 0) {
      cajaNoticias.innerHTML = '';
      ponerAviso('No hay noticias disponibles ahorita.', 'info');
      return;
    }

   
    await mostrarEnPantalla(lista);
    quitarAviso();

  } catch (error) {
    // Si falla el internet o se cae la API, mostramos el aviso  en la pagina
    cajaNoticias.innerHTML = '';
    ponerAviso('No se pudieron cargar las noticias: ' + error.message, 'error');
    console.error('Detalle del error:', error);
  } finally {
    // Volvemos a prender el boton pase lo que pase
    botonActualizar.disabled = false;
  }
}

// Conectamos el boton para actualizar sin recargar toda la pagina
botonActualizar.addEventListener('click', pedirNoticias);


pedirNoticias();