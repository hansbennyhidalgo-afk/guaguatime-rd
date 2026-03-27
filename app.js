let sectores = [];
let rutas = [];
let condiciones = [];

async function cargarDatos() {
  try {
    sectores = await fetch("./data/sectores.json").then(r => r.json());
    rutas = await fetch("./data/rutas.json").then(r => r.json());
    condiciones = await fetch("./data/condiciones.json").then(r => r.json());

    llenarSelects();
  } catch (error) {
    console.error("Error cargando datos:", error);
  }
}

function llenarSelects() {
  const origen = document.getElementById("origen");
  const destino = document.getElementById("destino");

  origen.innerHTML = "";
  destino.innerHTML = "";

  sectores.forEach(sec => {
    origen.innerHTML += `<option value="${sec}">${sec}</option>`;
    destino.innerHTML += `<option value="${sec}">${sec}</option>`;
  });
}

function calcularRuta(ruta) {
  let tiempo = 0;
  let costo = 0;

  ruta.tramos.forEach(t => {
    tiempo += t.tiempo_min;
    costo += t.costo;
  });

  condiciones.forEach(c => {
    if (c.activa) {
      tiempo = tiempo * (1 + c.tiempo_pct / 100);
      costo += c.costo_extra;
    }
  });

  return {
    tiempo: Math.round(tiempo),
    costo
  };
}

function mostrarResultados(origen, destino) {
  const contenedor = document.getElementById("resultados");
  contenedor.innerHTML = "";

  const posibles = rutas.filter(r =>
    r.origen === origen && r.destino === destino
  );

  if (posibles.length === 0) {
    contenedor.innerHTML = `
      <div class="card">
        <h3>No hay rutas disponibles</h3>
        <p>Intenta con otra combinación de origen y destino.</p>
      </div>
    `;
    return;
  }

  posibles.sort((a, b) => {
    const r1 = calcularRuta(a);
    const r2 = calcularRuta(b);
    return r1.tiempo - r2.tiempo;
  });

  posibles.forEach(r => {
    const calc = calcularRuta(r);

    contenedor.innerHTML += `
      <div class="card">
        <h3>${r.tipo}</h3>
        <p><strong>Ruta:</strong> ${r.origen} → ${r.destino}</p>
        <p><strong>Tiempo:</strong> ${calc.tiempo} min</p>
        <p><strong>Costo:</strong> RD$${calc.costo}</p>
        <button onclick='guardarFavorito(${JSON.stringify(r)})'>
          Guardar
        </button>
      </div>
    `;
  });
}

function guardarFavorito(ruta) {
  let fav = JSON.parse(localStorage.getItem("fav")) || [];

  const existe = fav.some(f =>
    f.origen === ruta.origen &&
    f.destino === ruta.destino &&
    f.tipo === ruta.tipo
  );

  if (!existe) {
    fav.push(ruta);
    localStorage.setItem("fav", JSON.stringify(fav));
    alert("Ruta guardada ✅");
  } else {
    alert("Ya está en favoritos ⚠️");
  }
}

document.getElementById("buscar").addEventListener("click", () => {
  const origen = document.getElementById("origen").value;
  const destino = document.getElementById("destino").value;

  if (origen === destino) {
    alert("El origen y destino no pueden ser iguales");
    return;
  }

  mostrarResultados(origen, destino);
});

cargarDatos();