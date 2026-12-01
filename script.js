// variables

let tareas = [{
  id: generateId(),
  titulo: "Aprender a programar",
  completada: false,
  prioridad: "baja",
  descripcion: "",
  fecha: new Date().toISOString()
}];

// referencias del DOM
const lista = $("#lista-tareas");
const form = $("#form-tarea");
const tituloInput = $("#titulo");

const descriptionInput = $("#descripcion");
const mensaje = $("#mensaje-resultado");
const fechaInput = $("#fecha");

//Tomar la referencia del input #busqueda
const busquedaInput = $("#busqueda")
let textoBusqueda = ""

let filtro = null

//esperar que el DOM este cargado/listo
document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM cargado");
  form.addEventListener("submit", agregarTarea)

  //validar que BusquedaInput exista
  if (busquedaInput) {
    //Agregarmos un listener al evento input del #busquedaInput
    busquedaInput.addEventListener("input", (evento) => {
      // console.log(evento.target.value)
      //guardar lo que escribio el usuario
      //Crear una variable local con el valor
      textoBusqueda = evento.target.value.toLowerCase()
      console.log(textoBusqueda)
      mostrarTareas();
    })
  }


  mostrarTareas();
  //opcion de ejecutar actualizarEstadisticas()
  actualizarEstadisticas()
})

//generate randomUUid
function generateId() {
  return crypto.randomUUID()
}

//funcion para encapsular la busqueda de elementos del DOM
function $(selector) {
  return document.querySelector(selector)
}

//funcion evento submit del formulario
function agregarTarea(evento) {
  evento.preventDefault(); //evita que se recargue la pagina


  console.log("Evento submit detectado");

  const titulo = tituloInput.value.trim();
  const descripcion = descriptionInput.value.trim()


  //validar que el titulo no este vacio
  if (titulo === "") {
    console.warn("El titulo no puede estar vacio");
    mostrarMensaje("El titulo no puede estar vacio", "error");
    return;
  }

  //validar que el titulo sea mayor a 3 caracteres
  if (titulo.length < 3) {
    console.warn("El titulo debe ser mayor a 3 caracteres");
    mostrarMensaje("El titulo debe ser mayor a 3 caracteres", "error");
    return;
  }


  //validar el titulo duplicado
  //verficiar si existe el titulo en la lista
  const existeTitulo = tareas.some(
    (t) => t.titulo.toLocaleLowerCase() === titulo.toLocaleLowerCase()
  )
  //si existe --> mostramos el mensaje de error
  if (existeTitulo) {
    console.warn("Tarea duplicada detectada");
    mostrarMensaje("Ya existe una tarea con el mismo titulo", "error")
    return;
  }

  //capturar la referencia del DOM al elemento de prioridad
  //tomar el valor de priodad
  const prioridad = $("#prioridad").value;

  console.log("prioridad: ", prioridad)

  const nuevaTarea = {
    id: generateId(),
    titulo: titulo,
    descripcion: descripcion,
    fecha: fechaInput.value,
    prioridad: prioridad,
    completada: false
  }

  tareas.push(nuevaTarea);

  console.log("Tarea agregada:", nuevaTarea);

  //limpiar el formulario
  form.reset();

  //mensaje de tarea agrega correctamente
  mostrarMensaje("Tarea agregada correctamente", "exito")

  mostrarTareas();

  //Actualizar estadisticas
  actualizarEstadisticas()
}

//funcion mostrar tareas
function mostrarTareas() {
  lista.innerHTML = ""; //limpiamos la lista

  //Agregar la Logica para la busqueda
  const tareasFiltradas = tareas.filter(tarea => {

    if (filtro == null) {
      return tareas
    }

    if (filtro === false) {
      return !tarea.completada
    }

    if (filtro === true) {
      return tarea.completada
    }


    return tarea.titulo.toLowerCase().includes(textoBusqueda)
  })

  console.log(tareasFiltradas)

  if (tareasFiltradas.length === 0) {
    lista.innerHTML = "<p class='estado-vacio'>No hay tareas todavía.</p>";
    return;
  }

  tareasFiltradas.forEach((tarea) => {
    const div = document.createElement("div");

    // condicion para la tarea completada
    div.className = `tarea ${tarea.completada ? "completada" : ""}`

    //agregar una estructura de html
    div.innerHTML = `
    <span class="prioridad ${tarea.prioridad || 'media'} ">
      ${tarea.prioridad || 'media'}
    </span>
    <div class="contenido-tarea">
      <strong class="titulo-tarea" id="titulo-tarea" > ${tarea.titulo}  </strong>
      ${tarea.descripcion ? ` <p class="desc"> ${tarea.descripcion} </p>  ` : ""}
      ${tarea.fecha ? ` <p class="fecha"> ${tarea.fecha} </p>  ` : ""}

      <div class="acciones">
         <button class="btn-accion btn-completar" onclick="toggleCompletada('${tarea.id}')" > 
          ${tarea.completada ? "Reabrir" : "Completar"}
         </button>
         <button class="btn-accion btn-eliminar" onclick="eliminarTarea('${tarea.id}')" > 
          Eliminar
         </button>
      </div>
    </div>
    `;

    lista.appendChild(div);
  })

  console.log("Tareas mostradas");
}

// funcion para completa una tarea por id

function toggleCompletada(id) {
  //buscar la tarea por el id
  const tarea = tareas.find((tarea) => tarea.id === id)

  //validar que la tarea exista
  tarea.completada = !tarea.completada

  //mostrar la lista de tareas de nuevo
  mostrarTareas()
  //actualizar estadisticas
  actualizarEstadisticas()
}


//funcion eliminar por id
function eliminarTarea(id) {

  //Buscar la tarea en la lista
  const tarea = tareas.find(tarea => tarea.id === id)

  //Pedir confirmacion del usuario
  const confirmacion = confirm(
    `¿Desea eliminar la tarea ${tarea.titulo}`
  )

  if (confirmacion) {
    // eliminar el elemento de la lista
    tareas = tareas.filter((tarea) => tarea.id !== id)

    //mostrar la lista de tareas
    mostrarTareas()
    //Actualizar estadisticas
    actualizarEstadisticas()
  }
}



//function mostrar mensaje

function mostrarMensaje(texto, tipo) {
  if (!mensaje) return;

  mensaje.textContent = texto;
  mensaje.className = `mensaje ${tipo} `;

  setTimeout(() => {
    mensaje.textContent = "";
    mensaje.className = "mensaje"
  }, 3000)
}

// Actualizar estadisticas de las tareas
function actualizarEstadisticas() {
  //Tomar las referencias del DOM y crear las variables
  //calcular el Total de la lista de tareas
  //Asignarle el valor total a la referencia del DOM
  const total = tareas.length
  const statTotal = $("#stat-total").textContent = total;

  //cacular las tareas pendientes
  //Asignar el valor a la referencia del DOM
  const totalPendientes = tareas.filter(tarea => tarea.completada === false).length
  const statPendientes = $("#stat-pendientes").textContent = totalPendientes

  //Cacular las tareas completadas
  //Asignarle el valor a la referencia del DOM
  // Las tareas completadas son el total de tareas menos (resta) total de pendientes
  const totalCompletas = total - totalPendientes
  const statCompletadas = $("#stat-completadas").textContent = totalCompletas

}

function toggleFiltro(filtroEvento) {

  // Buscamos todos los botones por la clase que comparten
  const filtros = document.querySelectorAll(".filtro-btn")

  // iteramos la lista de nodos
  filtros.forEach(f => {
    // validamos que el id contenga el texto que pasamos al metodo
    //Si coincide agregamos agregamos la clase active
    //Caso contrario, quitamos la quitamos la clase active
    f.id.includes(filtroEvento) ? f.classList.add("active") : f.classList.remove("active")
  })

  if (filtroEvento == "todas") {
    filtro = null
    // filtroTodas.classList.add("active")
    // filtropendientes.classList.remove("active")
    // filtrocompletadas.classList.remove("active")

    mostrarTareas()
    return
  }

  if (filtroEvento == "pendientes") {
    filtro = false

    //filtroTodas.classList.remove("active")
    //filtropendientes.classList.add("active")
    //filtrocompletadas.classList.remove("active")

    mostrarTareas()
    return
  }

  if (filtroEvento == "completadas") {
    filtro = true

    //filtroTodas.classList.remove("active")
    //filtropendientes.classList.remove("active")
    //filtrocompletadas.classList.add("active")

    mostrarTareas()
    return
  }

}