const denominaciones = [200, 100, 50, 20, 10];

// URLs de ejemplo (cámbialas por las tuyas luego)
const imagenesBilletes = {
  200: "https://i.pinimg.com/1200x/18/af/27/18af27f697fceeac8a5e4571f451516b.jpg",
  100: "https://i.pinimg.com/1200x/05/e0/13/05e013d12c5848bb0b415fdfafd9ced7.jpg",
  50:  "https://i.pinimg.com/1200x/9a/50/95/9a5095c3c6d6f263ed9ca99debbd4a38.jpg",
  20:  "https://i.pinimg.com/736x/23/5d/04/235d04250694202c089d96c7804330ea.jpg",
  10:  "https://i.pinimg.com/736x/98/b6/06/98b6068fad8c03fe3de8464a91c91a87.jpg"
};

// Reloj
function actualizarReloj() {
  document.getElementById("current-time").textContent =
    new Date().toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" });
}
actualizarReloj();
setInterval(actualizarReloj, 1000);

// Teclado
function agregarDigito(d) {
  const input = document.getElementById("monto");
  const val = input.value;
  limpiarError();

  if (val === "0") input.value = d;
  else if (val.length < 6) input.value += d;
}

function limpiarMonto() {
  document.getElementById("monto").value = "0";
  limpiarError();
}

function limpiarError() {
  document.getElementById("error-container").innerHTML = "";
}

// Validación y proceso
function procesarRetiro() {
  const str = document.getElementById("monto").value.trim();
  if (!str || str === "0") return mostrarError("Ingrese un monto válido.");

  const monto = parseInt(str);
  if (isNaN(monto)) return mostrarError("Solo números permitidos.");
  if (monto <= 0) return mostrarError("El monto debe ser mayor que 0.");
  if (monto % 10 !== 0) return mostrarError("Debe ser múltiplo de 10.");

  const desglose = calcularBilletes(monto);
  simularDispensado(desglose, () => mostrarResultado(monto, desglose));
}

// Cálculo
function calcularBilletes(monto) {
  let restante = monto;
  const r = {};
  denominaciones.forEach(d => {
    if (restante >= d) {
      r[d] = Math.floor(restante / d);
      restante %= d;
    }
  });
  return r;
}

// Animación con IMÁGENES
function simularDispensado(desglose, callback) {
  const slot = document.getElementById("slot-opening");
  slot.innerHTML = '<div class="slot-light"></div>';

  const secuencia = [];
  for (let den in desglose) {
    for (let i = 0; i < desglose[den]; i++) {
      secuencia.push(den);
    }
  }

  let i = 0;
  const interval = setInterval(() => {
    if (i < secuencia.length) {
      const den = secuencia[i];

      const bill = document.createElement("div");
      bill.className = "dispensing-bill";

      const img = document.createElement("img");
      img.src = imagenesBilletes[den];
      img.alt = `Billete ${den}`;

      bill.appendChild(img);
      slot.appendChild(bill);

      setTimeout(() => bill.remove(), 1000);
      i++;
    } else {
      clearInterval(interval);
      setTimeout(callback, 400);
    }
  }, 300);
}

// Errores
function mostrarError(msg) {
  document.getElementById("error-container").innerHTML = `
    <div class="alert alert-danger alert-dismissible fade show">
      ⚠️ ${msg}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>`;
}

// Modal
function mostrarResultado(monto, desglose) {
  document.getElementById("total-display").textContent =
    monto.toLocaleString("es-BO");

  const cont = document.getElementById("billetes-container");
  cont.innerHTML = "";

  denominaciones.forEach(d => {
    if (desglose[d]) {
      cont.innerHTML += `
        <div class="billete">
          <div class="billete-img">
            <img src="${imagenesBilletes[d]}" alt="Billete ${d}">
          </div>
          <div class="billete-info">Billete de ${d} Bs</div>
          <div class="billete-cantidad">× ${desglose[d]}</div>
        </div>`;
    }
  });

  new bootstrap.Modal(document.getElementById("resultModal")).show();
}
