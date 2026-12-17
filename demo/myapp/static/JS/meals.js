"use strict";
// API Card
// API Name: TheMealDB
// Base URL: https://www.themealdb.com/api/json/v1/1
// Endpoint used: /search.php?s={query}
// HTTP method: GET
// Status code seen: 200
// Fields used: idMeal, strMeal, strCategory, strArea, strMealThumb
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const searchForm = document.getElementById("searchForm");
const queryInput = document.getElementById("queryInput");
const searchBtn = document.getElementById("searchBtn");
const exportBtn = document.getElementById("exportBtn");
let currentItems = [];
async function getJSON(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return (await response.json());
    }
    finally {
        clearTimeout(timer);
    }
}
function setStatus(text) {
    statusEl.textContent = text;
}
function createCard(item) {
    const card = document.createElement("div");
    card.className = "card";
    const img = document.createElement("img");
    img.src = item.strMealThumb;
    img.alt = item.strMeal;
    const title = document.createElement("h3");
    title.textContent = item.strMeal;
    const detail = document.createElement("p");
    detail.textContent = item.strArea
        ? `${item.strCategory} - ${item.strArea}`
        : item.strCategory;
    card.appendChild(img);
    card.appendChild(title);
    card.appendChild(detail);
    return card;
}
function render(items) {
    resultsEl.innerHTML = "";
    currentItems = items;
    exportBtn.disabled = items.length === 0;
    if (items.length === 0) {
        setStatus("No results found.");
        return;
    }
    items.forEach((item) => resultsEl.appendChild(createCard(item)));
    setStatus(`Loaded ${items.length} result(s).`);
}
function buildURL(query) {
    const BASE_URL = "https://www.themealdb.com/api/json/v1/1/search.php";
    return `${BASE_URL}?s=${encodeURIComponent(query)}`;
}
async function search() {
    const query = queryInput.value.trim();
    if (!query) {
        setStatus("Please enter a search term.");
        return;
    }
    searchBtn.disabled = true;
    setStatus("Loading...");
    resultsEl.innerHTML = "";
    currentItems = [];
    exportBtn.disabled = true;
    try {
        const data = await getJSON(buildURL(query));
        const items = data.meals ?? [];
        render(items);
        localStorage.setItem("lastQuery", query);
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        setStatus(`Load failed: ${msg}`);
    }
    finally {
        searchBtn.disabled = false;
    }
}
searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    search();
});
window.addEventListener("DOMContentLoaded", () => {
    const lastQuery = localStorage.getItem("lastQuery");
    if (lastQuery) {
        queryInput.value = lastQuery;
    }
});
function escapeCSV(value) {
    return `"${value.replace(/"/g, '""')}"`;
}
function exportCSV(items) {
    if (items.length === 0) {
        setStatus("No data to export.");
        return;
    }
    const header = ["ID", "Name", "Category", "Area", "Image URL"];
    const rows = items.map((m) => [
        m.idMeal,
        m.strMeal,
        m.strCategory,
        m.strArea ?? "",
        m.strMealThumb,
    ]);
    const csvContent = [header, ...rows]
        .map((row) => row.map(escapeCSV).join(","))
        .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "meals_results.csv";
    a.click();
    URL.revokeObjectURL(url);
}
exportBtn.addEventListener("click", () => {
    exportCSV(currentItems);
});
