const user = requireAuth("admin");
if (user) document.getElementById("welcomeMsg").textContent = `Hi, ${user.name} (admin)`;

const form = document.getElementById("productForm");
const formMsg = document.getElementById("formMsg");
const listMsg = document.getElementById("listMsg");
const tbody = document.getElementById("productTableBody");
const sortSelect = document.getElementById("sortSelect");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formTitle = document.getElementById("formTitle");

let editingId = null;

async function loadProducts() {
  listMsg.textContent = "";
  try {
    const sort = sortSelect.value;
    const products = await apiFetch(`/products?sort=${sort}`);
    renderProducts(products);
  } catch (err) {
    listMsg.textContent = err.message;
  }
}

function renderProducts(products) {
  tbody.innerHTML = "";
  if (products.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5">No products yet. Add one above.</td></tr>`;
    return;
  }
  products.forEach((p) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(p.name)}</td>
      <td><span class="badge">${escapeHtml(p.category || "general")}</span></td>
      <td>Rs.${p.price.toFixed(2)}</td>
      <td>${p.stock}</td>
      <td class="actions">
        <button class="btn secondary" data-edit="${p._id}">Edit</button>
        <button class="btn danger" data-delete="${p._id}">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("button[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => startEdit(products.find((p) => p._id === btn.getAttribute("data-edit"))));
  });
  tbody.querySelectorAll("button[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => deleteProduct(btn.getAttribute("data-delete")));
  });
}

function startEdit(product) {
  editingId = product._id;
  document.getElementById("productId").value = product._id;
  document.getElementById("name").value = product.name;
  document.getElementById("description").value = product.description || "";
  document.getElementById("price").value = product.price;
  document.getElementById("category").value = product.category || "";
  document.getElementById("stock").value = product.stock;

  formTitle.textContent = "Edit Product";
  submitBtn.textContent = "Update Product";
  cancelEditBtn.style.display = "inline-block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  editingId = null;
  form.reset();
  formTitle.textContent = "Add Product";
  submitBtn.textContent = "Add Product";
  cancelEditBtn.style.display = "none";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  formMsg.textContent = "";
  const payload = {
    name: document.getElementById("name").value,
    description: document.getElementById("description").value,
    price: Number(document.getElementById("price").value),
    category: document.getElementById("category").value,
    stock: Number(document.getElementById("stock").value),
  };

  try {
    if (editingId) {
      await apiFetch(`/products/${editingId}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
    } else {
      await apiFetch("/products", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }
    resetForm();
    loadProducts();
  } catch (err) {
    formMsg.textContent = err.message;
  }
});

cancelEditBtn.addEventListener("click", resetForm);

async function deleteProduct(id) {
  if (!confirm("Delete this product?")) return;
  listMsg.textContent = "";
  try {
    await apiFetch(`/products/${id}`, { method: "DELETE" });
    loadProducts();
  } catch (err) {
    listMsg.textContent = err.message;
  }
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

sortSelect.addEventListener("change", loadProducts);

loadProducts();
