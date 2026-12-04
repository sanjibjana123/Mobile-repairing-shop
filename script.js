// Mobile Repair Services Data
const repairServices = [
  { id: 1, name: "LCD / OLED Display Replacement", category: "hardware", time: "45 mins", price: 1500, desc: "Full touch & display assembly replacement with original brightness." },
  { id: 2, name: "Original Battery Replacement", category: "battery", time: "30 mins", price: 900, desc: "High-capacity zero-cycle battery with 90-day replacement warranty." },
  { id: 3, name: "Charging Port / Type-C Flex", category: "battery", time: "40 mins", price: 450, desc: "Fix slow charging, loose cable connection, or dead charging jack." },
  { id: 4, name: "Ear Speaker & Loud Ringer Fix", category: "hardware", time: "35 mins", price: 500, desc: "Clear call audio and distortion-free loudspeaker replacement." },
  { id: 5, name: "Water / Liquid Damage Recovery", category: "hardware", time: "2 hours", price: 750, desc: "Ultrasonic motherboard chemical cleaning & short-circuit repair." },
  { id: 6, name: "Back Glass / Panel Replacement", category: "hardware", time: "1 hour", price: 650, desc: "Precision laser-fitted rear glass panel for cracked back covers." },
  { id: 7, name: "OS Flashing, FRP & Hang Fix", category: "software", time: "45 mins", price: 350, desc: "Official firmware installation, boot-loop fix, and virus cleanup." },
  { id: 8, name: "Camera Lens Glass Repair", category: "software", time: "25 mins", price: 300, desc: "Scratch-free sapphire camera glass replacement for blurry photos." }
];

let selectedRepairs = [];

// DOM Elements
const productGrid = document.getElementById("productGrid");
const rateTableBody = document.getElementById("rateTableBody");
const deviceTierSelect = document.getElementById("deviceTier");
const calcItemSelect = document.getElementById("calcItem");
const calcQtyInput = document.getElementById("calcQty");
const pickupCheck = document.getElementById("pickupCheck");
const temperedCheck = document.getElementById("temperedCheck");
const billList = document.getElementById("billList");

// 1. Mobile Navigation Toggle
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("navMenu").classList.toggle("show");
});

// 2. Render Service Cards & Rate Table
function renderServices(filter = "all") {
  productGrid.innerHTML = "";
  const filtered = filter === "all" ? repairServices : repairServices.filter(s => s.category === filter);

  filtered.forEach(item => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div>
        <span class="product-tag">${item.category} • ⏱ ${item.time}</span>
        <h4>${item.name}</h4>
        <p>${item.desc}</p>
      </div>
      <div class="product-footer">
        <span class="price">₹${item.price}</span>
        <button class="add-btn" onclick="quickAddToCalculator(${item.id})">+ Add to Estimate</button>
      </div>
    `;
    productGrid.appendChild(card);
  });
}

function renderRateTable() {
  rateTableBody.innerHTML = repairServices.map(s => `
    <tr>
      <td><strong>${s.name}</strong></td>
      <td style="text-transform: capitalize;">${s.category}</td>
      <td>${s.time}</td>
      <td>₹${s.price}</td>
    </tr>
  `).join("");
}

// Category Filter Buttons
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelector(".filter-btn.active").classList.remove("active");
    btn.classList.add("active");
    renderServices(btn.dataset.category);
  });
});

// 3. Repair Cost Calculator Logic
function populateCalculatorDropdown() {
  calcItemSelect.innerHTML = repairServices.map(s =>
    `<option value="${s.id}">${s.name} (Base: ₹${s.price})</option>`
  ).join("");
}

function quickAddToCalculator(serviceId) {
  const service = repairServices.find(s => s.id === serviceId);
  addRepairToEstimate(service, 1);
  document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
}

document.getElementById("addToCalcBtn").addEventListener("click", () => {
  const service = repairServices.find(s => s.id === Number(calcItemSelect.value));
  const qty = parseInt(calcQtyInput.value, 10);

  if (!qty || qty < 1) {
    alert("Please enter a valid device quantity.");
    return;
  }
  addRepairToEstimate(service, qty);
});

function addRepairToEstimate(service, qty) {
  const tierMultiplier = parseFloat(deviceTierSelect.value);
  const tierName = deviceTierSelect.options[deviceTierSelect.selectedIndex].text.split("(")[0].trim();
  const unitRate = Math.round(service.price * tierMultiplier);

  const existing = selectedRepairs.find(item => item.id === service.id && item.tierName === tierName);
  if (existing) {
    existing.qty += qty;
  } else {
    selectedRepairs.push({
      id: service.id,
      name: service.name,
      tierName,
      unitRate,
      qty
    });
  }
  renderBill();
}

function removeBillItem(index) {
  selectedRepairs.splice(index, 1);
  renderBill();
}

document.getElementById("clearBillBtn").addEventListener("click", () => {
  selectedRepairs = [];
  pickupCheck.checked = false;
  temperedCheck.checked = false;
  renderBill();
});

pickupCheck.addEventListener("change", renderBill);
temperedCheck.addEventListener("change", renderBill);

function renderBill() {
  if (selectedRepairs.length === 0) {
    billList.innerHTML = `<li class="empty-msg">No repairs selected yet. Choose a service to calculate cost.</li>`;
  } else {
    billList.innerHTML = selectedRepairs.map((item, idx) => {
      const lineTotal = item.unitRate * item.qty;
      return `
        <li>
          <span>
            <strong>${item.name}</strong> × ${item.qty}<br />
            <small style="color:#64748b;">${item.tierName} (@ ₹${item.unitRate})</small>
          </span>
          <span>
            ₹${lineTotal.toFixed(2)}
            <button type="button" class="remove-item" onclick="removeBillItem(${idx})">×</button>
          </span>
        </li>
      `;
    }).join("");
  }

  const subtotal = selectedRepairs.reduce((sum, item) => sum + item.unitRate * item.qty, 0);
  const totalRepairCount = selectedRepairs.reduce((sum, item) => sum + item.qty, 0);

  let addons = 0;
  if (subtotal > 0 && pickupCheck.checked) addons += 99;
  if (subtotal > 0 && temperedCheck.checked) addons += 199;

  // 10% Combo Discount if 2 or more repairs are booked
  const discount = totalRepairCount >= 2 ? subtotal * 0.10 : 0;
  const taxableAmount = subtotal + addons - discount;
  const gst = taxableAmount * 0.18;
  const grandTotal = taxableAmount + gst;

  document.getElementById("subTotal").textContent = `₹${subtotal.toFixed(2)}`;
  document.getElementById("addonCharge").textContent = `₹${addons.toFixed(2)}`;
  document.getElementById("discountAmt").textContent = `-₹${discount.toFixed(2)}`;
  document.getElementById("gstAmt").textContent = `₹${gst.toFixed(2)}`;
  document.getElementById("grandTotal").textContent = `₹${grandTotal.toFixed(2)}`;
}

// Copy Estimate to Booking Form
document.getElementById("copyToOrderBtn").addEventListener("click", () => {
  if (selectedRepairs.length === 0) {
    alert("Please add at least one repair service first!");
    return;
  }
  const lines = selectedRepairs.map(i => `• ${i.name} [${i.tierName}] × ${i.qty} = ₹${(i.unitRate * i.qty).toFixed(2)}`);
  if (pickupCheck.checked) lines.push("• Doorstep Pickup & Drop (+₹99)");
  if (temperedCheck.checked) lines.push("• 9H Tempered Glass (+₹199)");
  lines.push(`Estimated Total (incl. 18% GST): ${document.getElementById("grandTotal").textContent}`);

  document.getElementById("orderDetails").value = lines.join("\n");
  document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
});

// 4. Form Validation
document.getElementById("orderForm").addEventListener("submit", function (e) {
  e.preventDefault();
  let isValid = true;

  const name = document.getElementById("custName").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  const model = document.getElementById("phoneModel").value.trim();
  const details = document.getElementById("orderDetails").value.trim();

  // Clear previous errors
  document.querySelectorAll(".error-msg").forEach(el => el.textContent = "");

  if (name.length < 3) {
    document.getElementById("nameError").textContent = "Please enter your full name (min 3 characters).";
    isValid = false;
  }

  if (!/^[6-9]\d{9}$/.test(phone)) {
    document.getElementById("phoneError").textContent = "Enter a valid 10-digit Indian mobile number.";
    isValid = false;
  }

  if (model.length < 3) {
    document.getElementById("modelError").textContent = "Please enter your phone brand & model.";
    isValid = false;
  }

  if (details.length < 5) {
    document.getElementById("detailsError").textContent = "Please describe the phone issue or required repair.";
    isValid = false;
  }

  if (isValid) {
    const ticketId = "QF" + Math.floor(10000 + Math.random() * 90000);
    const successBanner = document.getElementById("formSuccess");
    successBanner.style.display = "block";
    successBanner.innerHTML = `✅ <strong>Repair Ticket Created (#${ticketId})!</strong> Thank you, <strong>${name}</strong>. Our technician will call you on <strong>${phone}</strong> shortly regarding your <strong>${model}</strong>.`;
    this.reset();
  }
});

// Initialize Page
renderServices();
renderRateTable();
populateCalculatorDropdown();
