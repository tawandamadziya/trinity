const state = { items: [] };
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

$("#year").textContent = new Date().getFullYear();

const menuButton = $(".menu-button");
menuButton.addEventListener("click", () => {
  const open = $(".nav-links").classList.toggle("open");
  menuButton.setAttribute("aria-expanded", open);
});
$$(".nav-links a").forEach(link => link.addEventListener("click", () => $(".nav-links").classList.remove("open")));

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: .12 });
$$(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 4, 3) * 80}ms`;
  revealObserver.observe(element);
});

let currentFilter = "all";
let query = "";
function filterProducts() {
  $$(".product-card").forEach(card => {
    const categoryMatch = currentFilter === "all" || card.dataset.category.includes(currentFilter);
    const searchMatch = card.dataset.name.includes(query);
    card.classList.toggle("hidden", !(categoryMatch && searchMatch));
  });
}
$$(".filter").forEach(button => button.addEventListener("click", () => {
  $$(".filter").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  currentFilter = button.dataset.filter;
  filterProducts();
}));
$("#product-search").addEventListener("input", event => {
  query = event.target.value.trim().toLowerCase();
  filterProducts();
});

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function updateQuote() {
  const total = state.items.reduce((sum, item) => sum + item.price, 0);
  $("#quote-total").textContent = `$${total.toFixed(2)}`;
  $("#quote-count").textContent = state.items.length ? `${state.items.length} item${state.items.length === 1 ? "" : "s"} selected · final bulk discount confirmed in quote` : "No items added yet";
  $("#quote-message").value = state.items.map(item => `1 × ${item.name} — $${item.price.toFixed(2)}`).join("\n");
}

$$(".add-quote").forEach(button => button.addEventListener("click", () => {
  state.items.push({ name: button.dataset.product, price: Number(button.dataset.price) });
  updateQuote();
  showToast(`${button.dataset.product} added to your quote`);
  button.querySelector("span").textContent = "Added";
  setTimeout(() => button.querySelector("span").textContent = "Add to quote", 1200);
}));

$("#quote-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const items = form.get("message") || "Please send me your product catalogue.";
  const message = [
    "Hello Trinity Plasticwear! I would like a quote.",
    `Name: ${form.get("name")}`,
    `Phone: ${form.get("phone")}`,
    `Order type: ${form.get("type")}`,
    `Delivery area: ${form.get("area") || "To be confirmed"}`,
    `Delivery estimate: ${form.get("delivery") ? "Yes" : "No"}`,
    "",
    "Products:",
    items
  ].join("\n");
  const selectedWhatsAppNumber = form.get("whatsapp");
  window.open(`https://wa.me/${selectedWhatsAppNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});
