// Converteê — lógica de conversão e interação com a página.

const categories = {
  temperature: {
    label: "Temperatura",
    units: [
      { id: "c", name: "Celsius (°C)" },
      { id: "f", name: "Fahrenheit (°F)" },
      { id: "k", name: "Kelvin (K)" }
    ],
    convert(value, from, to) {
      let celsius;
      if (from === "c") celsius = value;
      if (from === "f") celsius = (value - 32) * 5 / 9;
      if (from === "k") celsius = value - 273.15;

      if (to === "c") return celsius;
      if (to === "f") return celsius * 9 / 5 + 32;
      if (to === "k") return celsius + 273.15;
      return NaN;
    }
  },
  length: {
    label: "Comprimento",
    units: [
      { id: "mm", name: "Milímetro (mm)" },
      { id: "cm", name: "Centímetro (cm)" },
      { id: "m", name: "Metro (m)" },
      { id: "km", name: "Quilômetro (km)" },
      { id: "in", name: "Polegada (in)" },
      { id: "ft", name: "Pé (ft)" }
    ],
    // Fator de cada unidade em metros.
    factors: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048 },
    convert(value, from, to) {
      return value * this.factors[from] / this.factors[to];
    }
  },
  mass: {
    label: "Massa",
    units: [
      { id: "mg", name: "Miligrama (mg)" },
      { id: "g", name: "Grama (g)" },
      { id: "kg", name: "Quilograma (kg)" },
      { id: "t", name: "Tonelada (t)" },
      { id: "lb", name: "Libra (lb)" }
    ],
    // Fator de cada unidade em gramas.
    factors: { mg: 0.001, g: 1, kg: 1000, t: 1000000, lb: 453.59237 },
    convert(value, from, to) {
      return value * this.factors[from] / this.factors[to];
    }
  }
};

const form = document.querySelector("#converter-form");
const valueInput = document.querySelector("#from-value");
const fromUnit = document.querySelector("#from-unit");
const toUnit = document.querySelector("#to-unit");
const resultOutput = document.querySelector("#to-value");
const feedback = document.querySelector("#feedback");
const swapButton = document.querySelector("#swap-button");
const categoryButtons = document.querySelectorAll(".category-button");

let currentCategory = "temperature";

function populateUnits(categoryKey) {
  const units = categories[categoryKey].units;

  [fromUnit, toUnit].forEach((select) => {
    select.replaceChildren();
    units.forEach((unit) => {
      const option = document.createElement("option");
      option.value = unit.id;
      option.textContent = unit.name;
      select.append(option);
    });
  });

  // Seleções iniciais úteis para cada categoria.
  if (categoryKey === "temperature") {
    fromUnit.value = "c";
    toUnit.value = "f";
  } else if (categoryKey === "length") {
    fromUnit.value = "m";
    toUnit.value = "km";
  } else {
    fromUnit.value = "kg";
    toUnit.value = "g";
  }
  updateConversion();
}

function formatNumber(number) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 6
  }).format(number);
}

function showError(message) {
  resultOutput.textContent = "—";
  feedback.textContent = message;
  feedback.classList.add("error");
}

function updateConversion() {
  const rawValue = valueInput.value.trim();

  if (rawValue === "") {
    showError("Digite um valor para realizar a conversão.");
    return;
  }

  const value = Number(rawValue);
  if (!Number.isFinite(value)) {
    showError("Informe um número válido.");
    return;
  }

  const category = categories[currentCategory];
  const result = category.convert(value, fromUnit.value, toUnit.value);

  if (!Number.isFinite(result)) {
    showError("Não foi possível realizar essa conversão.");
    return;
  }

  // Kelvin não pode assumir valores abaixo de zero absoluto.
  if (currentCategory === "temperature" && (
    (fromUnit.value === "k" && value < 0) ||
    (toUnit.value === "k" && result < 0)
  )) {
    showError("A temperatura não pode ser inferior ao zero absoluto.");
    return;
  }

  resultOutput.textContent = formatNumber(result);
  feedback.textContent = `${formatNumber(value)} ${fromUnit.value} equivalem a ${formatNumber(result)} ${toUnit.value}.`;
  feedback.classList.remove("error");
}

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentCategory = button.dataset.category;

    categoryButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    valueInput.value = "";
    populateUnits(currentCategory);
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateConversion();
});

valueInput.addEventListener("input", updateConversion);
fromUnit.addEventListener("change", updateConversion);
toUnit.addEventListener("change", updateConversion);

swapButton.addEventListener("click", () => {
  const previousFrom = fromUnit.value;
  fromUnit.value = toUnit.value;
  toUnit.value = previousFrom;
  updateConversion();
});

// Inicializa a tela com uma conversão de exemplo.
populateUnits(currentCategory);
