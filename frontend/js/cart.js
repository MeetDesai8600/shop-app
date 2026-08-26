const user = requireAuth();
if (user) document.getElementById("welcomeMsg").textContent = `Hi, ${user.name}`;

const cartBody = document.getElementById("cartTableBody");
const totalPriceEl = document.getElementById("totalPrice");
const msg = document.getElementById("msg");

async function loadCart() {
  msg.textContent = "";
  try {
    const data = await apiFetch("/cart");
    renderCart(data);
  } catch (err) {
    msg.textContent = err.message;
  }
}

function renderCart(data) {
  cartBody.innerHTML = "";
  if (!data.items || data.items.length === 0) {
    cartBody.innerHTML = `<tr><td colspan="5">Your cart is empty.</td></tr>`;
  } else {
    data.items.forEach((item) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${escapeHtml(item.product.name)}</td>
        <td>Rs ${item.product.price.toFixed(2)}</td>
        <td><input type="number" min="1" value="${item.quantity}" class="qty-input" data-id="${item.product._id}" /></td>
        <td>Rs ${item.subtotal.toFixed(2)}</td>
        <td><button class="btn danger" data-remove="${item.product._id}">Remove</button></td>
      `;
      cartBody.appendChild(tr);
    });
  }

  // TOTAL PRICE OF CART PRODUCTS
  totalPriceEl.textContent = data.totalPrice.toFixed(2);

  cartBody.querySelectorAll("input[data-id]").forEach((input) => {
    input.addEventListener("change", () => updateQty(input.getAttribute("data-id"), input.value));
  });
  cartBody.querySelectorAll("button[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => removeItem(btn.getAttribute("data-remove")));
  });
}

async function updateQty(productId, quantity) {
  msg.textContent = "";
  try {
    const data = await apiFetch(`/cart/${productId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity: Number(quantity) }),
    });
    renderCart(data);
  } catch (err) {
    msg.textContent = err.message;
  }
}

async function removeItem(productId) {
  msg.textContent = "";
  try {
    const data = await apiFetch(`/cart/${productId}`, { method: "DELETE" });
    renderCart(data);
  } catch (err) {
    msg.textContent = err.message;
  }
}

document.getElementById("clearCartBtn").addEventListener("click", async () => {
  msg.textContent = "";
  try {
    const data = await apiFetch("/cart", { method: "DELETE" });
    renderCart(data);
  } catch (err) {
    msg.textContent = err.message;
  }
});

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

loadCart();
