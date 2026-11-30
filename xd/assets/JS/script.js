/* =====================================================
   Prioridades: organizador de tareas
   Flujo: entrada (formulario) -> procesamiento -> salida (DOM)
   ===================================================== */

// ---------- DATOS DEL PROGRAMA ----------

// Cada prioridad tiene un número (para ordenar), un nombre y una clase CSS
const prioridades = {
  3: { nombre: "Alta", clase: "alta" },
  2: { nombre: "Media", clase: "media" },
  1: { nombre: "Baja", clase: "baja" }
};

const nombresMeses = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
];

// Nombre con el que se guardan los datos en el navegador
const CLAVE_ALMACENAMIENTO = "prioridades-datos";

// tareas: lista de tareas { id, nombre, prioridad, tipo }
// tipo "normal" = se hace una vez; tipo "semanal" = se reinicia cada lunes
let tareas = [];

// historial: un registro { idTarea, nombre, fecha } por cada vez que cumpliste una tarea.
// Es la única fuente de verdad: el calendario y el estado "completada" salen de aquí.
let historial = [];

// Contador para darle un id único a cada tarea
let siguienteId = 1;

// Mes que se está mostrando en el calendario (siempre el día 1)
const mesVisible = new Date();
mesVisible.setDate(1);

// ---------- REFERENCIAS AL DOM ----------
const formTarea = document.getElementById("formTarea");
const inputNombre = document.getElementById("inputNombre");
const selectPrioridad = document.getElementById("selectPrioridad");
const selectTipo = document.getElementById("selectTipo");
const selectFiltro = document.getElementById("selectFiltro");
const mensajeError = document.getElementById("mensajeError");
const listaTareas = document.getElementById("listaTareas");
const barraRelleno = document.getElementById("barraRelleno");
const textoProgreso = document.getElementById("textoProgreso");
const mensajeAnimo = document.getElementById("mensajeAnimo");
const contAlta = document.getElementById("contAlta");
const contMedia = document.getElementById("contMedia");
const contBaja = document.getElementById("contBaja");
const calendario = document.getElementById("calendario");
const tituloMes = document.getElementById("tituloMes");
const detalleDia = document.getElementById("detalleDia");
const botonMesAnterior = document.getElementById("botonMesAnterior");
const botonMesSiguiente = document.getElementById("botonMesSiguiente");

// ---------- FUNCIONES DE FECHAS ----------
// Las fechas se guardan como texto "AAAA-MM-DD" (por ejemplo "2026-12-05")

/** Convierte un objeto Date en texto "AAAA-MM-DD" (hora local). */
function crearClaveFecha(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return anio + "-" + mes + "-" + dia;
}

/** Convierte el texto "AAAA-MM-DD" de vuelta a un objeto Date. */
function convertirClaveAFecha(clave) {
  const partes = clave.split("-");
  return new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
}

/** Devuelve la fecha de hoy como texto. */
function fechaHoy() {
  return crearClaveFecha(new Date());
}

/** Devuelve el lunes de la semana a la que pertenece una fecha. */
function obtenerClaveLunes(clave) {
  const fecha = convertirClaveAFecha(clave);
  // getDay(): domingo = 0, lunes = 1... se ajusta para que la semana parta en lunes
  const desfase = (fecha.getDay() + 6) % 7;
  fecha.setDate(fecha.getDate() - desfase);
  return crearClaveFecha(fecha);
}

/** Escribe una fecha en formato legible: "5 de diciembre de 2026". */
function formatearFecha(clave) {
  const partes = clave.split("-");
  return Number(partes[2]) + " de " + nombresMeses[Number(partes[1]) - 1] + " de " + partes[0];
}

// ---------- GUARDADO EN EL NAVEGADOR ----------

/** Guarda tareas, historial y contador para no perderlos al cerrar la página. */
function guardarDatos() {
  try {
    localStorage.setItem(
      CLAVE_ALMACENAMIENTO,
      JSON.stringify({ tareas: tareas, historial: historial, siguienteId: siguienteId })
    );
  } catch (error) {
    console.warn("No se pudieron guardar los datos:", error);
  }
}

/** Recupera los datos guardados (si existen) al abrir la página. */
function cargarDatos() {
  try {
    const texto = localStorage.getItem(CLAVE_ALMACENAMIENTO);
    // CONDICIONAL: solo se carga si había algo guardado
    if (texto !== null) {
      const datos = JSON.parse(texto);
      tareas = datos.tareas || [];
      historial = datos.historial || [];
      siguienteId = datos.siguienteId || 1;
    }
  } catch (error) {
    console.warn("No se pudieron cargar los datos:", error);
  }
}

// ---------- LÓGICA DE TAREAS ----------

/**
 * Indica si una tarea está completada.
 * - Normal: completada si tiene algún registro en el historial.
 * - Semanal: completada solo si tiene un registro dentro de la semana actual,
 *   por eso se "reinicia" sola cada lunes.
 */
function estaCompletada(tarea) {
  const lunesActual = obtenerClaveLunes(fechaHoy());

  // CICLO: revisa cada registro del historial
  for (const registro of historial) {
    if (registro.idTarea === tarea.id) {
      // CONDICIONAL: las normales cuentan siempre; las semanales solo si son de esta semana
      if (tarea.tipo !== "semanal" || obtenerClaveLunes(registro.fecha) === lunesActual) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Valida el formulario y agrega una tarea nueva al arreglo.
 * Se ejecuta cuando el usuario presiona "Agregar tarea".
 */
function agregarTarea(evento) {
  // Evita que el formulario recargue la página
  evento.preventDefault();

  const nombre = inputNombre.value.trim();
  const prioridad = Number(selectPrioridad.value);
  const tipo = selectTipo.value;

  // CONDICIONAL: validación de los datos ingresados
  if (nombre === "") {
    mensajeError.textContent = "Escribe el nombre de la tarea antes de agregarla.";
    return;
  } else if (nombre.length < 3) {
    mensajeError.textContent = "El nombre debe tener al menos 3 caracteres.";
    return;
  }

  // Si los datos son válidos, se limpia el error y se guarda la tarea
  mensajeError.textContent = "";
  tareas.push({
    id: siguienteId,
    nombre: nombre,
    prioridad: prioridad,
    tipo: tipo
  });
  siguienteId++;

  formTarea.reset();
  inputNombre.focus();
  guardarDatos();
  actualizarPantalla();
}

/**
 * Marca una tarea como cumplida (hoy) o deshace el cumplimiento.
 */
function alternarCompletada(id) {
  // Se busca la tarea por su id con un ciclo
  let tarea = null;
  for (let i = 0; i < tareas.length; i++) {
    if (tareas[i].id === id) {
      tarea = tareas[i];
    }
  }
  if (tarea === null) {
    return;
  }

  if (estaCompletada(tarea)) {
    // Deshacer: se borran los registros que la hacían contar como completada
    const lunesActual = obtenerClaveLunes(fechaHoy());
    historial = historial.filter(function (registro) {
      const cuenta = registro.idTarea === id &&
        (tarea.tipo !== "semanal" || obtenerClaveLunes(registro.fecha) === lunesActual);
      return !cuenta;
    });
  } else {
    // Cumplir: se agrega un registro con la fecha de hoy
    historial.push({ idTarea: id, nombre: tarea.nombre, fecha: fechaHoy() });
  }

  guardarDatos();
  actualizarPantalla();
}

/**
 * Elimina una tarea. El historial se conserva para no perder
 * los días que ya aparecen cumplidos en el calendario.
 */
function eliminarTarea(id) {
  tareas = tareas.filter(function (tarea) {
    return tarea.id !== id;
  });
   historial = historial.filter(function (registro) {
    return registro.idTarea !== id;
  });
  guardarDatos();
  actualizarPantalla();
}

/**
 * Regla de orden: primero las pendientes, y dentro de ellas
 * las de mayor prioridad. Las completadas quedan al final.
 */
function compararTareas(a, b) {
  const completadaA = estaCompletada(a);
  const completadaB = estaCompletada(b);
  if (completadaA !== completadaB) {
    return completadaA ? 1 : -1;
  }
  return b.prioridad - a.prioridad;
}

/**
 * Crea el elemento <li> de una tarea con sus etiquetas y botones.
 * Se usa textContent (no innerHTML) para que el texto del usuario
 * nunca se interprete como código HTML (previene XSS).
 */
function crearElementoTarea(tarea) {
  const datosPrioridad = prioridades[tarea.prioridad];
  const completada = estaCompletada(tarea);

  const item = document.createElement("li");
  item.classList.add("tarea", "tarea-" + datosPrioridad.clase);
  if (completada) {
    item.classList.add("tarea-completada");
  }

  const etiqueta = document.createElement("span");
  etiqueta.classList.add("etiqueta", "etiqueta-" + datosPrioridad.clase);
  etiqueta.textContent = datosPrioridad.nombre;
  item.appendChild(etiqueta);

  // Las tareas semanales llevan una etiqueta extra
  if (tarea.tipo === "semanal") {
    const etiquetaSemanal = document.createElement("span");
    etiquetaSemanal.classList.add("etiqueta", "etiqueta-semanal");
    etiquetaSemanal.textContent = "Semanal";
    item.appendChild(etiquetaSemanal);
  }

  const nombre = document.createElement("span");
  nombre.classList.add("tarea-nombre");
  nombre.textContent = tarea.nombre;

  const botonCompletar = document.createElement("button");
  botonCompletar.type = "button";
  botonCompletar.classList.add("boton-accion");
  botonCompletar.textContent = completada ? "Deshacer" : "Completar";
  botonCompletar.addEventListener("click", function () {
    alternarCompletada(tarea.id);
  });

  const botonEliminar = document.createElement("button");
  botonEliminar.type = "button";
  botonEliminar.classList.add("boton-accion", "boton-eliminar");
  botonEliminar.textContent = "Eliminar";
  botonEliminar.addEventListener("click", function () {
    eliminarTarea(tarea.id);
  });

  item.append(nombre, botonCompletar, botonEliminar);
  return item;
}

/**
 * Dibuja la lista en pantalla según el filtro elegido
 * y luego actualiza el resumen y la barra de progreso.
 */
function mostrarTareas() {
  listaTareas.innerHTML = ""; // Se vacía la lista antes de redibujarla

  const filtro = selectFiltro.value;
  const ordenadas = tareas.slice().sort(compararTareas);

  let mostradas = 0;

  // CICLO: recorre cada tarea y decide si se muestra según el filtro
  for (const tarea of ordenadas) {
    const completada = estaCompletada(tarea);
    let mostrar = true;

    // CONDICIONAL: aplicar el filtro seleccionado
    if (filtro === "pendientes" && completada) {
      mostrar = false;
    } else if (filtro === "completadas" && !completada) {
      mostrar = false;
    }

    if (mostrar) {
      listaTareas.appendChild(crearElementoTarea(tarea));
      mostradas++;
    }
  }

  // Si no hay nada que mostrar, se informa al usuario qué hacer
  if (mostradas === 0) {
    const vacio = document.createElement("li");
    vacio.classList.add("lista-vacia");
    vacio.textContent = tareas.length === 0
      ? "Aún no tienes tareas. Agrega la primera con el formulario."
      : "No hay tareas en esta vista.";
    listaTareas.appendChild(vacio);
  }

  actualizarResumen();
}

/**
 * Calcula cuántas tareas hay por prioridad, el porcentaje completado
 * y muestra un mensaje según el avance.
 */
function actualizarResumen() {
  let completadas = 0;
  // Contadores de tareas pendientes por prioridad
  const pendientes = { 3: 0, 2: 0, 1: 0 };

  // CICLO: recorre todas las tareas para contar
  tareas.forEach(function (tarea) {
    if (estaCompletada(tarea)) {
      completadas++;
    } else {
      pendientes[tarea.prioridad]++;
    }
  });

  // CÁLCULO MATEMÁTICO: porcentaje de avance (evita dividir por cero)
  const total = tareas.length;
  let porcentaje = 0;
  if (total > 0) {
    porcentaje = Math.round((completadas / total) * 100);
  }

  // CONDICIONAL: mensaje según el nivel de avance
  let animo = "";
  if (total === 0) {
    animo = "Cuando agregues tareas, aquí verás tu avance.";
  } else if (porcentaje === 100) {
    animo = "¡Todo completado! Buen trabajo.";
  } else if (porcentaje >= 50) {
    animo = "Ya pasaste la mitad, sigue así.";
  } else if (porcentaje > 0) {
    animo = "Buen comienzo, continúa con las de prioridad alta.";
  } else {
    animo = "Nada completado aún. Parte por las de prioridad alta.";
  }

  // Actualización del DOM con los resultados
  barraRelleno.style.width = porcentaje + "%";
  textoProgreso.textContent = completadas + " de " + total + " completadas (" + porcentaje + "%)";
  mensajeAnimo.textContent = animo;
  contAlta.textContent = pendientes[3];
  contMedia.textContent = pendientes[2];
  contBaja.textContent = pendientes[1];
}

// ---------- CALENDARIO ----------

/**
 * Cuenta cuántas tareas se cumplieron cada día.
 * Devuelve un objeto como { "2026-12-05": 2, "2026-12-06": 1 }.
 */
function contarCumplimientosPorDia() {
  const conteo = {};

  // CICLO: recorre todo el historial
  for (const registro of historial) {
    if (conteo[registro.fecha] === undefined) {
      conteo[registro.fecha] = 0;
    }
    conteo[registro.fecha]++; // suma un cumplimiento a ese día
  }
  return conteo;
}

/** Muestra debajo del calendario qué tareas se cumplieron en un día. */
function mostrarDetalleDia(clave) {
  const nombres = [];
  for (const registro of historial) {
    if (registro.fecha === clave) {
      nombres.push(registro.nombre);
    }
  }

  // CONDICIONAL: mensaje distinto si ese día hubo o no tareas cumplidas
  if (nombres.length === 0) {
    detalleDia.textContent = "El " + formatearFecha(clave) + " no registraste tareas cumplidas.";
  } else {
    detalleDia.textContent = "El " + formatearFecha(clave) + " cumpliste: " + nombres.join(", ") + ".";
  }
}

/** Dibuja el mes visible, marcando los días con tareas cumplidas. */
function dibujarCalendario() {
  calendario.innerHTML = "";

  const anio = mesVisible.getFullYear();
  const mes = mesVisible.getMonth();
  tituloMes.textContent = nombresMeses[mes] + " " + anio;

  const cumplidosPorDia = contarCumplimientosPorDia();
  const hoy = fechaHoy();

  // Encabezado con las iniciales de los días (la semana parte en lunes)
  const letras = ["L", "M", "M", "J", "V", "S", "D"];
  for (const letra of letras) {
    const celdaLetra = document.createElement("div");
    celdaLetra.classList.add("calendario-dia-semana");
    celdaLetra.textContent = letra;
    calendario.appendChild(celdaLetra);
  }

  // Espacios vacíos antes del día 1, según qué día de la semana cae
  const desfase = (new Date(anio, mes, 1).getDay() + 6) % 7;
  for (let i = 0; i < desfase; i++) {
    calendario.appendChild(document.createElement("div"));
  }

  // CÁLCULO: el día 0 del mes siguiente es el último día de este mes
  const diasEnMes = new Date(anio, mes + 1, 0).getDate();

  // CICLO: crea un botón por cada día del mes
  for (let dia = 1; dia <= diasEnMes; dia++) {
    const clave = crearClaveFecha(new Date(anio, mes, dia));
    const cantidad = cumplidosPorDia[clave] || 0;

    const celda = document.createElement("button");
    celda.type = "button";
    celda.classList.add("calendario-dia");
    celda.textContent = dia;
    celda.setAttribute("aria-label", dia + " de " + nombresMeses[mes] + ": " + cantidad + " tareas cumplidas");

    // CONDICIONAL: marcar los días con cumplimientos y el día de hoy
    if (cantidad > 0) {
      celda.classList.add("dia-cumplido");
      const insignia = document.createElement("span");
      insignia.classList.add("dia-cantidad");
      insignia.textContent = cantidad;
      celda.appendChild(insignia);
    }
    if (clave === hoy) {
      celda.classList.add("dia-hoy");
    }

    celda.addEventListener("click", function () {
      mostrarDetalleDia(clave);
    });
    calendario.appendChild(celda);
  }
}

/** Avanza (+1) o retrocede (-1) un mes en el calendario. */
function cambiarMes(cambio) {
  mesVisible.setMonth(mesVisible.getMonth() + cambio);
  dibujarCalendario();
}

/** Redibuja la lista de tareas y el calendario. */
function actualizarPantalla() {
  mostrarTareas();
  dibujarCalendario();
}

// ---------- EVENTOS ----------
formTarea.addEventListener("submit", agregarTarea);
selectFiltro.addEventListener("change", mostrarTareas);
botonMesAnterior.addEventListener("click", function () { cambiarMes(-1); });
botonMesSiguiente.addEventListener("click", function () { cambiarMes(1); });

// ---------- INICIO ----------
cargarDatos();
actualizarPantalla();
