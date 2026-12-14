const listaRegistros = document.getElementById("lista-registros");
const contadorEjecuciones = document.getElementById("contador-ejecuciones");
const btnEjecutar = document.getElementById("btn-ejecutar");
const btnLimpiar = document.getElementById("btn-limpiar");

let totalEjecuciones = 0;

function obtenerHoraExacta() {
  const ahora = new Date();
  const hora = ahora.toLocaleTimeString("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
  const milisegundos = String(ahora.getMilliseconds()).padStart(3, "0");
  return `${hora}.${milisegundos}`;
}

function agregarRegistroVisual({ metodo, hora, resultado }) {
  const mensajeVacio = listaRegistros.querySelector(".log-empty");
  if (mensajeVacio) {
    mensajeVacio.remove();
  }

  totalEjecuciones += 1;
  contadorEjecuciones.textContent =
    totalEjecuciones === 1 ? "1 ejecución" : `${totalEjecuciones} ejecuciones`;

  const item = document.createElement("li");
  item.className = "log-item";

  const meta = document.createElement("div");
  meta.className = "log-meta";

  const spanMetodo = document.createElement("span");
  spanMetodo.className = "log-method";
  spanMetodo.textContent = `Método: ${metodo}()`;

  const spanHora = document.createElement("span");
  spanHora.className = "log-time";
  spanHora.textContent = `Hora: ${hora}`;

  meta.append(spanMetodo, spanHora);

  const parrafoMensaje = document.createElement("p");
  parrafoMensaje.className = "log-message";
  parrafoMensaje.textContent = resultado;

  item.append(meta, parrafoMensaje);
  listaRegistros.prepend(item);
}

function logExecution(target, propertyKey, descriptor) {
  const metodoOriginal = descriptor.value;

  descriptor.value = function (...args) {
    const horaEjecucion = obtenerHoraExacta();
    const resultadoOriginal = metodoOriginal.apply(this, args);

    agregarRegistroVisual({
      metodo: propertyKey,
      hora: horaEjecucion,
      resultado: resultadoOriginal
    });

    return resultadoOriginal;
  };

  return descriptor;
}

class ServicioProceso {
  constructor(nombreServicio) {
    this.nombreServicio = nombreServicio;
    this.pasoActual = 0;
  }

  @logExecution
  procesarTarea() {
    this.pasoActual += 1;
    return `${this.nombreServicio} completó la tarea #${this.pasoActual} correctamente.`;
  }
}

function mostrarEstadoVacio() {
  listaRegistros.innerHTML = `<li class="log-empty">Aún no hay ejecuciones registradas. Haz clic en el botón para probar el decorador.</li>`;
  totalEjecuciones = 0;
  contadorEjecuciones.textContent = "0 ejecuciones";
}

const servicio = new ServicioProceso("Módulo Principal");
mostrarEstadoVacio();

btnEjecutar.addEventListener("click", () => {
  servicio.procesarTarea();
});

btnLimpiar.addEventListener("click", () => {
  mostrarEstadoVacio();
});