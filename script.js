/* ==========================================================================
   FoodieHub JavaScript
   Vanilla JS handling menu rendering, search, category filtering,
   shopping cart operations, automatic totals, and checkout.
   ========================================================================== */

// 1. Menu Data Array (Each object represents one food item)
const menuItems = [
  {
    id: 1,
    name: "Margherita Classic Pizza",
    category: "Pizza",
    price: 11.99,
    description:
      "Hand-stretched crust topped with San Marzano tomato sauce, fresh mozzarella, and sweet basil leaves.",
    image: "images/pizza-margherita.jpg",
  },
  {
    id: 2,
    name: "Pepperoni Feast Pizza",
    category: "Pizza",
    price: 14.49,
    description:
      "Crispy golden crust loaded with mozzarella cheese, double pepperoni slices, and Italian oregano.",
    image: "images/pizza-pepperoni.jpg",
  },
  {
    id: 3,
    name: "Classic Smash Burger",
    category: "Burger",
    price: 9.99,
    description:
      "Double seared patties with melted cheddar, crisp lettuce, ripe tomato, and signature sauce on brioche.",
    image: "images/burger-classic.jpg",
  },
  {
    id: 4,
    name: "Crispy Chicken Burger",
    category: "Burger",
    price: 10.49,
    description:
      "Crunchy spiced chicken fillet layered with tangy slaw, dill pickles, and creamy chipotle mayo.",
    image: "images/burger-crispy-chicken.jpg",
  },
  {
    id: 5,
    name: "Creamy Alfredo Pasta",
    category: "Pasta",
    price: 12.49,
    description:
      "Silky fettuccine tossed in rich garlic parmesan cream sauce, finished with cracked pepper and parsley.",
    image: "images/pasta-alfredo.jpg",
  },
  {
    id: 6,
    name: "Garlic Parmesan Rigatoni",
    category: "Pasta",
    price: 11.49,
    description:
      "Al dente rigatoni tossed in roasted garlic butter, aged parmesan shavings, cracked pepper, and fresh herbs.",
    image: "images/pasta-arrabbiata.jpg",
  },
  {
    id: 7,
    name: "Grilled Club Sandwich",
    category: "Sandwich",
    price: 8.99,
    description:
      "Toasted sourdough stacked with grilled chicken, melted cheddar cheese, crisp lettuce, and ripe tomato.",
    image: "images/sandwich-club.jpg",
  },
  {
    id: 8,
    name: "Herb Grilled Panini",
    category: "Sandwich",
    price: 8.49,
    description:
      "Golden char-grilled sourdough sandwich with herbed chicken, fresh greens, and signature house spread.",
    image: "images/sandwich-paneer.jpg",
  },
  {
    id: 9,
    name: "Virgin Mint Mojito",
    category: "Drinks",
    price: 4.99,
    description:
      "Sparkling chilled refresher crafted with muddled garden mint, fresh lime juice, and crushed ice.",
    image: "images/drink-mojito.jpg",
  },
  {
    id: 10,
    name: "Sparkling Lime Cooler",
    category: "Drinks",
    price: 4.49,
    description:
      "Crisp citrus soda poured over crushed ice with fresh mint sprigs and zesty lime wedges.",
    image: "images/drink-cooler.jpg",
  },
];

// 2. Application State
let activeCategory = "All";
let searchQuery = "";
let cart = loadCartFromStorage();
let toastTimer = null;

// 3. DOM Elements
const menuGrid = document.getElementById("menu-grid");
const emptyMenu = document.getElementById("empty-menu");
const searchInput = document.getElementById("search-input");
const clearSearchBtn = document.getElementById("clear-search-btn");
const resetFiltersBtn = document.getElementById("reset-filters-btn");
const categoryTabs = document.getElementById("category-tabs");

const navMenu = document.getElementById("nav-menu");
const hamburgerBtn = document.getElementById("hamburger-btn");
const navLinks = document.querySelectorAll(".nav-link");

const openCartBtn = document.getElementById("open-cart-btn");
const closeCartBtn = document.getElementById("close-cart-btn");
const cartOverlay = document.getElementById("cart-overlay");
const cartDrawer = document.getElementById("cart-drawer");
const cartCountEl = document.getElementById("cart-count");
const cartItemsEl = document.getElementById("cart-items");
const cartEmptyEl = document.getElementById("cart-empty");
const cartFooterEl = document.getElementById("cart-footer");

const cartSubtotalEl = document.getElementById("cart-subtotal");
const cartDeliveryEl = document.getElementById("cart-delivery");
const cartTotalEl = document.getElementById("cart-total");

const clearCartBtn = document.getElementById("clear-cart-btn");
const checkoutBtn = document.getElementById("checkout-btn");
const checkoutForm = document.getElementById("checkout-form");
const backToCartBtn = document.getElementById("back-to-cart-btn");
const customerNameInput = document.getElementById("customer-name");
const customerAddressInput = document.getElementById("customer-address");
const customerPhoneInput = document.getElementById("customer-phone");
const checkoutError = document.getElementById("checkout-error");

const orderSuccessEl = document.getElementById("order-success");
const orderSuccessMsg = document.getElementById("order-success-message");
const orderSummaryBox = document.getElementById("order-summary-box");
const newOrderBtn = document.getElementById("new-order-btn");

const contactForm = document.getElementById("contact-form");
const contactFeedback = document.getElementById("contact-feedback");
const toastEl = document.getElementById("toast");

// 4. Helper Functions for LocalStorage & Currency Formatting
function loadCartFromStorage() {
  try {
    const saved = localStorage.getItem("foodiehub_cart");
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
}

function saveCartToStorage() {
  try {
    localStorage.setItem("foodiehub_cart", JSON.stringify(cart));
  } catch (error) {
    // Ignore storage errors if running in restricted mode
  }
}

function formatPrice(amount) {
  return `$${amount.toFixed(2)}`;
}

// 5. Render Food Menu Cards
function renderMenu() {
  // Filter items based on selected category and search query
  const filteredItems = menuItems.filter((item) => {
    const matchesCategory =
      activeCategory === "All" || item.category === activeCategory;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  // Clear existing cards
  menuGrid.innerHTML = "";

  // Show empty state if no items match
  if (filteredItems.length === 0) {
    emptyMenu.classList.remove("hidden");
    return;
  }

  emptyMenu.classList.add("hidden");

  // Create and append a card for each matching food item
  filteredItems.forEach((item) => {
    const card = document.createElement("article");
    card.className = "food-card";

    card.innerHTML = `
      <div class="food-img-box">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
        <span class="food-category-pill">${item.category}</span>
      </div>
      <div class="food-card-body">
        <div class="food-title-row">
          <h3 class="food-name">${item.name}</h3>
          <span class="food-price">${formatPrice(item.price)}</span>
        </div>
        <p class="food-desc">${item.description}</p>
        <button type="button" class="add-to-cart-btn" data-id="${item.id}">
          + Add to Cart
        </button>
      </div>
    `;

    menuGrid.appendChild(card);
  });
}

// 6. Cart Operations (Add, Increase/Decrease Quantity, Remove, Clear)
function addToCart(itemId) {
  const foodItem = menuItems.find((item) => item.id === itemId);
  if (!foodItem) return;

  // Check if item already exists in cart
  const existingItem = cart.find((item) => item.id === itemId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: foodItem.id,
      name: foodItem.name,
      price: foodItem.price,
      image: foodItem.image,
      quantity: 1,
    });
  }

  saveCartToStorage();
  renderCart();
  showToast(`Added "${foodItem.name}" to your cart!`);
}

function updateQuantity(itemId, change) {
  const cartItem = cart.find((item) => item.id === itemId);
  if (!cartItem) return;

  cartItem.quantity += change;

  // Remove the item automatically if quantity reaches 0
  if (cartItem.quantity <= 0) {
    cart = cart.filter((item) => item.id !== itemId);
  }

  saveCartToStorage();
  renderCart();
}

function removeItemFromCart(itemId) {
  cart = cart.filter((item) => item.id !== itemId);
  saveCartToStorage();
  renderCart();
  showToast("Item removed from cart.");
}

function clearCart() {
  if (cart.length === 0) return;
  cart = [];
  saveCartToStorage();
  renderCart();
  showToast("Cart cleared.");
}

// 7. Automatic Total Price Calculation
function calculateTotals() {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  // Free delivery when cart is empty or subtotal >= $25.00; otherwise $2.99
  const deliveryFee = subtotal === 0 || subtotal >= 25 ? 0 : 2.99;
  const total = subtotal + deliveryFee;

  return { subtotal, deliveryFee, total };
}

// 8. Render Cart Drawer UI
function renderCart() {
  // Update total item count badge in navbar
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCountEl.textContent = totalItems;

  // Reset checkout/success view if cart becomes empty
  if (cart.length === 0) {
    cartItemsEl.innerHTML = "";
    cartItemsEl.classList.add("hidden");
    checkoutForm.classList.add("hidden");

    if (orderSuccessEl.classList.contains("hidden")) {
      cartEmptyEl.classList.remove("hidden");
    }

    cartFooterEl.classList.add("hidden");
    return;
  }

  // Show cart items when cart has items
  cartEmptyEl.classList.add("hidden");
  orderSuccessEl.classList.add("hidden");

  // Only show cart list if checkout form is not currently active
  if (checkoutForm.classList.contains("hidden")) {
    cartItemsEl.classList.remove("hidden");
    cartFooterEl.classList.remove("hidden");
  }

  cartItemsEl.innerHTML = "";

  cart.forEach((item) => {
    const itemSubtotal = item.price * item.quantity;
    const cartRow = document.createElement("div");
    cartRow.className = "cart-item";

    cartRow.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="cart-item-img" />
      <div class="cart-item-info">
        <div class="cart-item-top">
          <h4 class="cart-item-name">${item.name}</h4>
          <button
            type="button"
            class="remove-item-btn"
            data-action="remove"
            data-id="${item.id}"
            aria-label="Remove ${item.name}"
          >
            Remove
          </button>
        </div>
        <p class="cart-item-price">${formatPrice(item.price)} each</p>
        <div class="cart-item-bottom">
          <div class="qty-controls">
            <button
              type="button"
              class="qty-btn"
              data-action="decrease"
              data-id="${item.id}"
              aria-label="Decrease quantity of ${item.name}"
            >
              -
            </button>
            <span class="qty-value">${item.quantity}</span>
            <button
              type="button"
              class="qty-btn"
              data-action="increase"
              data-id="${item.id}"
              aria-label="Increase quantity of ${item.name}"
            >
              +
            </button>
          </div>
          <span class="cart-item-subtotal">${formatPrice(itemSubtotal)}</span>
        </div>
      </div>
    `;

    cartItemsEl.appendChild(cartRow);
  });

  // Update calculated totals in the footer
  const { subtotal, deliveryFee, total } = calculateTotals();
  cartSubtotalEl.textContent = formatPrice(subtotal);
  cartDeliveryEl.textContent =
    deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee);
  cartTotalEl.textContent = formatPrice(total);
}

// 9. Cart Drawer Open / Close Controls
function openCartDrawer() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeCartDrawer() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.add("hidden");
  document.body.style.overflow = "";
}

function showCartListView() {
  checkoutForm.classList.add("hidden");
  orderSuccessEl.classList.add("hidden");
  checkoutError.classList.add("hidden");
  renderCart();
}

function showCheckoutView() {
  if (cart.length === 0) return;
  cartItemsEl.classList.add("hidden");
  cartFooterEl.classList.add("hidden");
  orderSuccessEl.classList.add("hidden");
  checkoutForm.classList.remove("hidden");
  checkoutError.classList.add("hidden");
  customerNameInput.focus();
}

// 10. Toast Notification Helper
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}

// 11. Event Listeners

// Category Filter Clicks
categoryTabs.addEventListener("click", (event) => {
  const clickedBtn = event.target.closest(".category-btn");
  if (!clickedBtn) return;

  // Update active button style
  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.classList.remove("active");
  });
  clickedBtn.classList.add("active");

  activeCategory = clickedBtn.dataset.category;
  renderMenu();
});

// Live Search Input
searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value;
  clearSearchBtn.classList.toggle("hidden", searchQuery.trim() === "");
  renderMenu();
});

// Clear Search Button
clearSearchBtn.addEventListener("click", () => {
  searchQuery = "";
  searchInput.value = "";
  clearSearchBtn.classList.add("hidden");
  renderMenu();
  searchInput.focus();
});

// Reset All Filters Button (in empty search state)
resetFiltersBtn.addEventListener("click", () => {
  searchQuery = "";
  searchInput.value = "";
  clearSearchBtn.classList.add("hidden");
  activeCategory = "All";

  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.category === "All");
  });

  renderMenu();
});

// Add to Cart Clicks (Event Delegation on menuGrid)
menuGrid.addEventListener("click", (event) => {
  const addBtn = event.target.closest(".add-to-cart-btn");
  if (!addBtn) return;

  const itemId = Number(addBtn.dataset.id);
  addToCart(itemId);
});

// Cart Item Actions: Increase, Decrease, Remove (Event Delegation on cartItemsEl)
cartItemsEl.addEventListener("click", (event) => {
  const actionBtn = event.target.closest("[data-action]");
  if (!actionBtn) return;

  const itemId = Number(actionBtn.dataset.id);
  const action = actionBtn.dataset.action;

  if (action === "increase") {
    updateQuantity(itemId, 1);
  } else if (action === "decrease") {
    updateQuantity(itemId, -1);
  } else if (action === "remove") {
    removeItemFromCart(itemId);
  }
});

// Clear Cart Button
clearCartBtn.addEventListener("click", clearCart);

// Drawer Open / Close Events
openCartBtn.addEventListener("click", () => {
  showCartListView();
  openCartDrawer();
});

closeCartBtn.addEventListener("click", closeCartDrawer);
cartOverlay.addEventListener("click", closeCartDrawer);

// Close Cart on Escape Key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) {
    closeCartDrawer();
  }
});

// Checkout Flow Buttons
checkoutBtn.addEventListener("click", showCheckoutView);
backToCartBtn.addEventListener("click", showCartListView);

// Handle Checkout Form Submission
checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const customerName = customerNameInput.value.trim();
  const customerAddress = customerAddressInput.value.trim();
  const customerPhone = customerPhoneInput.value.trim();

  // Validate required fields
  if (!customerName || !customerAddress) {
    checkoutError.textContent =
      "Please enter both your full name and delivery address.";
    checkoutError.classList.remove("hidden");
    return;
  }

  checkoutError.classList.add("hidden");

  // Capture order details before clearing the cart
  const { total } = calculateTotals();
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Show Order Confirmation Screen safely (avoiding raw HTML injection)
  checkoutForm.classList.add("hidden");
  orderSuccessEl.classList.remove("hidden");

  orderSuccessMsg.textContent = `Thank you, ${customerName}! Your order of ${itemCount} item(s) is being prepared.`;
  orderSummaryBox.innerHTML = "";

  const addSummaryLine = (label, value) => {
    const p = document.createElement("p");
    const strong = document.createElement("strong");
    strong.textContent = `${label}: `;
    p.appendChild(strong);
    p.appendChild(document.createTextNode(value));
    orderSummaryBox.appendChild(p);
  };

  addSummaryLine("Deliver To", customerName);
  addSummaryLine("Address", customerAddress);
  if (customerPhone) {
    addSummaryLine("Phone", customerPhone);
  }

  const itemsHeading = document.createElement("p");
  const itemsStrong = document.createElement("strong");
  itemsStrong.textContent = "Items:";
  itemsHeading.appendChild(itemsStrong);
  orderSummaryBox.appendChild(itemsHeading);

  const itemsList = document.createElement("ul");
  itemsList.style.margin = "6px 0 10px 18px";
  cart.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.quantity} × ${item.name} (${formatPrice(
      item.price * item.quantity
    )})`;
    itemsList.appendChild(li);
  });
  orderSummaryBox.appendChild(itemsList);

  addSummaryLine("Total Paid", formatPrice(total));

  // Clear cart and reset form
  cart = [];
  saveCartToStorage();
  checkoutForm.reset();
  renderCart();
});

// Start a New Order from Success Screen
newOrderBtn.addEventListener("click", () => {
  showCartListView();
  closeCartDrawer();
});

// Mobile Hamburger Menu Toggle
hamburgerBtn.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
});

// Close mobile menu & highlight active link on click
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    navMenu.classList.remove("open");
    hamburgerBtn.setAttribute("aria-expanded", "false");
  });
});

// Contact Form Submission Feedback
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("contact-name").value.trim();

  contactFeedback.textContent = `Thanks, ${name}! Your message has been received. We will reply shortly.`;
  contactFeedback.classList.remove("hidden");
  contactForm.reset();
});

// 12. Initial Render on Page Load
renderMenu();
renderCart();
