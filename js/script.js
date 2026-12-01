
/* ========================================
   DATE 1.0 — FUNCIONALIDADES
   ======================================== */

"use strict";

/* Elementos */
const themeToggle = document.getElementById("themeToggle");

const differenceForm = document.getElementById("differenceForm");
const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");
const differenceResult = document.getElementById("differenceResult");

const adjustForm = document.getElementById("adjustForm");
const baseDateInput = document.getElementById("baseDate");
const dayAmountInput = document.getElementById("dayAmount");
const adjustmentTypeInput = document.getElementById("adjustmentType");
const adjustResult = document.getElementById("adjustResult");

const infoForm = document.getElementById("infoForm");
const infoDateInput = document.getElementById("infoDate");
const infoResult = document.getElementById("infoResult");

/* Formatação */
const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
});

const weekdayFormatter = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long"
});

const monthFormatter = new Intl.DateTimeFormat("pt-BR", {
    month: "long"
});

const shortDateFormatter = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
});

/* Trabalha com datas locais, evitando conversões UTC indevidas. */
function parseDate(value) {
    if (!value) {
        return null;
    }

    const parts = value.split("-").map(Number);

    if (parts.length !== 3 || parts.some(Number.isNaN)) {
        return null;
    }

    const [year, month, day] = parts;
    const date = new Date(year, month - 1, day);

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    date.setHours(12, 0, 0, 0);

    return date;
}

/* Converte uma data em um número de dias UTC.
   Isso evita diferenças incorretas em períodos de horário de verão. */
function dateToDayNumber(date) {
    return Math.floor(
        Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate()
        ) / 86400000
    );
}

function formatDate(date) {
    return dateFormatter.format(date);
}

function formatShortDate(date) {
    return shortDateFormatter.format(date);
}

function capitalize(text) {
    return text.charAt(0).toLocaleUpperCase("pt-BR") + text.slice(1);
}

/* Exibição de resultados */
function showResult(element, content) {
    element.innerHTML = content;
    element.hidden = false;
}

function showError(element, message) {
    showResult(
        element,
        `<p class="result-error">${message}</p>`
    );
}

function clearResult(element) {
    element.hidden = true;
    element.innerHTML = "";
}

/* Tema claro e escuro */
const sunIcon = `
    <svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4"></circle>
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path>
    </svg>
`;

const moonIcon = `
    <svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"></path>
    </svg>
`;

function setTheme(theme) {
    const isLight = theme === "light";

    document.documentElement.dataset.theme = isLight ? "light" : "dark";

    themeToggle.innerHTML = isLight ? moonIcon : sunIcon;
    themeToggle.setAttribute(
        "aria-label",
        isLight ? "Ativar tema escuro" : "Ativar tema claro"
    );
    themeToggle.setAttribute("aria-pressed", String(isLight));

    document
        .querySelector('meta[name="theme-color"]')
        .setAttribute("content", isLight ? "#f5f6fa" : "#0b0d12");
}

themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.dataset.theme || "dark";
    setTheme(currentTheme === "dark" ? "light" : "dark");
});

/* Diferença entre duas datas */
differenceForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const startDate = parseDate(startDateInput.value);
    const endDate = parseDate(endDateInput.value);

    if (!startDate || !endDate) {
        showError(differenceResult, "Informe duas datas válidas.");
        return;
    }

    const difference = Math.abs(
        dateToDayNumber(endDate) - dateToDayNumber(startDate)
    );

    const dayLabel = difference === 1 ? "dia" : "dias";

    const chronologicalOrder = startDate <= endDate;

    const firstDate = chronologicalOrder ? startDate : endDate;
    const lastDate = chronologicalOrder ? endDate : startDate;

    showResult(
        differenceResult,
        `
            <span class="result-label">Diferença encontrada</span>
            <strong class="result-value">
                ${difference.toLocaleString("pt-BR")} ${dayLabel}
            </strong>
            <p class="result-description">
                De ${formatShortDate(firstDate)} até ${formatShortDate(lastDate)}.
            </p>
        `
    );
});

/* Adicionar ou subtrair dias */
adjustForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const baseDate = parseDate(baseDateInput.value);
    const amount = Number(dayAmountInput.value);
    const operation = adjustmentTypeInput.value;

    if (!baseDate) {
        showError(adjustResult, "Informe uma data válida.");
        return;
    }

    if (
        !Number.isInteger(amount) ||
        amount < 0 ||
        amount > 1000000
    ) {
        showError(
            adjustResult,
            "Informe uma quantidade inteira entre 0 e 1.000.000 de dias."
        );
        return;
    }

    const adjustedDate = new Date(baseDate);
    const adjustment = operation === "add" ? amount : -amount;

    adjustedDate.setDate(adjustedDate.getDate() + adjustment);

    if (Number.isNaN(adjustedDate.getTime())) {
        showError(adjustResult, "Não foi possível calcular essa data.");
        return;
    }

    const operationLabel = operation === "add" ? "Adicionando" : "Subtraindo";
    const dayLabel = amount === 1 ? "dia" : "dias";

    showResult(
        adjustResult,
        `
            <span class="result-label">Nova data</span>
            <strong class="result-value">
                ${formatDate(adjustedDate)}
            </strong>
            <p class="result-description">
                ${operationLabel} ${amount.toLocaleString("pt-BR")} ${dayLabel}
                ${amount === 1 ? "à" : "à"} data ${formatShortDate(baseDate)}.
            </p>
        `
    );
});

/* Consultar informações de uma data */
infoForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const date = parseDate(infoDateInput.value);

    if (!date) {
        showError(infoResult, "Informe uma data válida.");
        return;
    }

    const weekday = capitalize(weekdayFormatter.format(date));
    const month = capitalize(monthFormatter.format(date));
    const year = date.getFullYear();

    showResult(
        infoResult,
        `
            <span class="result-label">Data consultada</span>
            <strong class="result-value">
                ${weekday}
            </strong>

            <div class="result-details">
                <div class="result-detail">
                    <span>Dia</span>
                    <strong>${String(date.getDate()).padStart(2, "0")}</strong>
                </div>

                <div class="result-detail">
                    <span>Mês</span>
                    <strong>${month}</strong>
                </div>

                <div class="result-detail">
                    <span>Ano</span>
                    <strong>${year}</strong>
                </div>

                <div class="result-detail">
                    <span>Data completa</span>
                    <strong>${formatShortDate(date)}</strong>
                </div>
            </div>
        `
    );
});

/* Limpa resultados quando os campos são alterados */
startDateInput.addEventListener("input", () => {
    clearResult(differenceResult);
});

endDateInput.addEventListener("input", () => {
    clearResult(differenceResult);
});

baseDateInput.addEventListener("input", () => {
    clearResult(adjustResult);
});

dayAmountInput.addEventListener("input", () => {
    clearResult(adjustResult);
});

adjustmentTypeInput.addEventListener("change", () => {
    clearResult(adjustResult);
});

infoDateInput.addEventListener("input", () => {
    clearResult(infoResult);
});

/* Inicialização */
setTheme("dark");
