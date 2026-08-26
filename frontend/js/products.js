const user = requireAuth(); // any logged-in role can view products
if (user) document.getElementById("welcomeMsg").textContent = `Hi, ${user.name}`;

const tbody = document.getElementById("productTableBody");
const sortSelect = document.getElementById("sortSelect");
const searchInput = document.getElementById("searchInput");
const msg = document.getElementById("msg");

let debounceTimer;

async function loadProducts() {
  msg.textContent = "";
  try {
    const sort = sortSelect.value;
    const search = searchInput.value.trim();
    const params = new URLSearchParams();
    if (sort) params.set("sort", sort);
    if (search) params.set("search", search);

    const products = await apiFetch(`/products?${params.toString()}`);
    renderProducts(products);
  } catch (err) {
    msg.textContent = err.message;
  }
}

function renderProducts(products) {
  tbody.innerHTML = "";
  if (products.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6">No products found.</td></tr>`;
    return;
  }
  products.forEach((p) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(p.name)}</td>
      <td><span class="badge">${escapeHtml(p.category || "general")}</span></td>
      <td>Rs. ${p.price.toFixed(2)}</td>
      <td>${p.stock}</td>
      <td><input type="number" min="1" value="1" class="qty-input" id="qty-${p._id}" /></td>
      <td><button class="btn" data-id="${p._id}">Add to Cart</button></td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("button[data-id]").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(btn.getAttribute("data-id")));
  });
}

async function addToCart(productId) {
  msg.textContent = "";
  const qtyInput = document.getElementById(`qty-${productId}`);
  const quantity = Number(qtyInput.value) || 1;
  try {
    await apiFetch("/cart/add", {
      method: "POST",
      body: JSON.stringify({ productId, quantity }),
    });
    msg.className = "success";
    msg.textContent = "Added to cart!";
    setTimeout(() => (msg.textContent = ""), 1500);
  } catch (err) {
    msg.className = "error";
    msg.textContent = err.message;
  }
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

sortSelect.addEventListener("change", loadProducts);
searchInput.addEventListener("input", () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(loadProducts, 350);
});

loadProducts();
