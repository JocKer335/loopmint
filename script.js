const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector("[data-nav]");
requestAnimationFrame(() => {
  document.body.classList.add("is-ready");
});

navToggle?.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});

navLinks?.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    navLinks.classList.remove("open");
    navToggle?.setAttribute("aria-expanded", "false");
  }
});

const features = {
  sport: {
    label: "Live sport",
    badge: "SPORT OPTIONS",
    title: "Browse the sport categories available in your trial and check the events you want to watch.",
    tags: ["⚽ Football", "🏎️ Motorsport", "🏀 Basketball", "🥊 Combat sport", "⛳ Golf", "🎾 Tennis"]
  },
  films: {
    label: "Films and box sets",
    badge: "FILMS & SERIES",
    title: "Browse films, series, and documentaries in a simple on-demand guide.",
    tags: ["🍿 Film nights", "🎬 Recent additions", "📺 Series", "🎭 Drama", "💥 Action", "📚 Documentaries"]
  },
  channels: {
    label: "Regional channels",
    badge: "REGIONAL OPTIONS",
    title: "Ask which language and regional categories are available where you live.",
    tags: ["🌐 Languages", "📺 Local categories", "📰 News", "🧭 Regional groups", "🔎 Search", "💬 Ask support"]
  },
  kids: {
    label: "Kids and family",
    badge: "FAMILY VIEWING",
    title: "Keep family viewing easy to find and check which controls your player supports.",
    tags: ["🧸 Animation", "🎬 Family films", "📺 Kids' categories", "🔒 Player controls", "💬 Subtitles"]
  },
  catchup: {
    label: "Guide and catch-up",
    badge: "GUIDE FEATURES",
    title: "Use programme information and replay options where they are available.",
    tags: ["📅 Programme guide", "🔍 Search", "⭐ Favourites", "⏮️ Replay where offered", "📱 Device controls"]
  }
};

document.querySelectorAll(".feature-tabs button").forEach((button) => {
  button.addEventListener("click", () => {
    setFeature(button);
  });
});

function setFeature(button) {
  const display = document.getElementById("feature-display");
  document.querySelectorAll(".feature-tabs button").forEach((item) => item.classList.remove("active"));
  button.classList.add("active");
  display.classList.add("is-swapping");

  window.setTimeout(() => {
    const feature = features[button.dataset.feature];
    display.innerHTML = `
      <div class="display-header">
        <span class="live-dot-pulse">●</span>
        <span class="display-kicker">${feature.badge || feature.label}</span>
      </div>
      <h3>${feature.title}</h3>
      <div class="mini-grid">${feature.tags.map((tag) => `<span>${tag}</span>`).join("")}</div>
    `;
    display.classList.remove("is-swapping");
  }, 170);
}

let featureIndex = 0;
const featureButtons = [...document.querySelectorAll(".feature-tabs button")];
window.setInterval(() => {
  if (!featureButtons.length || document.hidden) return;
  featureIndex = (featureIndex + 1) % featureButtons.length;
  setFeature(featureButtons[featureIndex]);
}, 5200);

const deviceRoutes = {
  tv: "Smart TV route: install the recommended player, send the device ID, and we connect the guide from our side.",
  stick: "Fire Stick route: use the app store or Downloader path, send the device screen, then confirm playback.",
  phone: "Phone route: install the mobile player, scan or paste the setup details, and save your favourites."
};

document.querySelectorAll(".finder-buttons button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".finder-buttons button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    document.getElementById("device-result").textContent = deviceRoutes[button.dataset.device];
  });
});

document.getElementById("track-order")?.addEventListener("click", () => {
  const value = document.getElementById("order-code").value.trim() || "sample order";
  document.getElementById("timeline").innerHTML = `
    <span class="done">Order found: ${value}</span>
    <span class="done">Payment received</span>
    <span class="done">Activation queued</span>
    <span class="active">WhatsApp setup message ready</span>
  `;
});

/* SINGLE ACCORDION FAQ LOGIC */
const faqDetails = document.querySelectorAll(".faq-list details");
faqDetails.forEach((detail) => {
  detail.addEventListener("toggle", () => {
    if (detail.open) {
      faqDetails.forEach((otherDetail) => {
        if (otherDetail !== detail) {
          otherDetail.removeAttribute("open");
        }
      });
    }
  });
});

const dialogReturnFocus = new WeakMap();

function focusDialog(dialog, trigger = document.activeElement) {
  dialogReturnFocus.set(dialog, trigger);
  function moveFocusInside() {
    if (dialog.getAttribute("aria-hidden") !== "false" || dialog.contains(document.activeElement)) return;
    (dialog.querySelector('button, input:not([type="hidden"]), select') || dialog).focus();
  }

  requestAnimationFrame(moveFocusInside);
  // A fragment navigation can reset focus after a dialog opens during initial load.
  if (document.readyState !== "complete") {
    window.addEventListener("load", () => requestAnimationFrame(moveFocusInside), { once: true });
  }
}

function restoreDialogFocus(dialog) {
  const trigger = dialogReturnFocus.get(dialog);
  dialogReturnFocus.delete(dialog);
  if (trigger?.isConnected) trigger.focus();
}

document.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;
  const dialog = document.querySelector('[role="dialog"][aria-hidden="false"]');
  if (!dialog) return;
  const controls = [...dialog.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea, [tabindex="0"]')]
    .filter(element => !element.disabled && element.getClientRects().length && getComputedStyle(element).visibility !== "hidden");
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (!first) {
    event.preventDefault();
    dialog.focus();
  } else if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
    event.preventDefault();
    first.focus();
  }
});

/* CHECKOUT MODAL LOGIC */
const checkoutModal = document.getElementById("checkout-modal");
const checkoutClose = document.getElementById("checkout-close");
const planOptCards = document.querySelectorAll(".plan-opt-card");
const paymentOptCards = document.querySelectorAll(".payment-opt-card");
const btnDeviceMinus = document.getElementById("btn-device-minus");
const btnDevicePlus = document.getElementById("btn-device-plus");
const deviceCountVal = document.getElementById("device-count-val");
const screenDiscountTag = document.getElementById("screen-discount-tag");
const sumPlanName = document.getElementById("sum-plan-name");
const sumPlanPrice = document.getElementById("sum-plan-price");
const sumExtraDevices = document.getElementById("sum-extra-devices");
const sumDiscountStatus = document.getElementById("sum-discount-status");
const sumTotalToday = document.getElementById("sum-total-today");
const btnSubmitWhatsapp = document.getElementById("btn-submit-whatsapp");
const btnInquireWhatsapp = document.getElementById("btn-inquire-whatsapp");
let selectedPaymentMethod = document.querySelector(".payment-opt-card.active")?.dataset.pm || "Link (Stripe)";
function navigateToWhatsApp(url) {
  if (typeof window.trackLoopMintWhatsAppContact === "function") {
    window.trackLoopMintWhatsAppContact("sales");
  }
  if (typeof window.__loopmintCaptureWhatsApp === "function") {
    window.__loopmintCaptureWhatsApp(url);
    return;
  }
  if (window.self !== window.top && window.location.hash === "#trial-embed") {
    window.parent.postMessage({ type: "loopmint-trial-whatsapp", url }, "*");
    return;
  }
  window.location.assign(url);
}

// Ireland is on GMT at midnight after 31 December 2026.
const yearEndCutoff = Date.parse("2027-01-01T00:00:00Z");
function yearEndOfferActive() {
  return Date.now() < yearEndCutoff;
}
function viewingPlanLabel(tier, plan) {
  return tier === "VIP" && plan === "1 Year" && yearEndOfferActive() ? "1 Year + 1 free month" : plan;
}

/* CURRENCY SWITCHER LOGIC */
const playerActivationByPlan = {
  "1 Month": "Sold separately",
  "6 Months": "Free for 1 year",
  "1 Year": "Free for 1 year",
  "2 Years": "Free lifetime activation",
  "3 Years": "Free lifetime activation"
};

let currentCurrency = "EUR"; // "EUR" or "USD"

const currencyConfig = {
  EUR: { symbol: "€", name: "EUR" },
  USD: { symbol: "$", name: "USD" }
};

const planDataMap = {
  "1 Month": { EUR: 12, USD: 14, original: { EUR: 20, USD: 23 }, renewal: { EUR: 17, USD: 20 }, intro: true, period: { EUR: "first month", USD: "first month" } },
  "6 Months": { EUR: 55, USD: 64, original: { EUR: 65, USD: 75 }, period: { EUR: "/ 6 months", USD: "/ 6 mos" } },
  "1 Year": { EUR: 85, USD: 99, original: { EUR: 95, USD: 110 }, period: { EUR: "/ year", USD: "/ yr" } },
  "2 Years": { EUR: 150, USD: 174, original: { EUR: 180, USD: 209 }, period: { EUR: "/ 2 years", USD: "/ 2 yrs" } },
  "3 Years": { EUR: 200, USD: 232, original: { EUR: 250, USD: 290 }, period: { EUR: "/ 3 years", USD: "/ 3 yrs" } }
};

const proPricesEUR = {
  "1 Month": { price: 9.99, original: 15 },
  "6 Months": { price: 45, original: 60 },
  "1 Year": { price: 65, original: 80 },
  "2 Years": { price: 110, original: 150 },
  "3 Years": { price: 150, original: 180 }
};
const proRenewalEUR = 12;
// Match the VIP catalog's fixed USD pricing ratio and whole-dollar rounding.
const proUsdRate = 1.16;
const formatAmount = (value) => Number.isInteger(value) ? String(value) : value.toFixed(2);

let currentPlan = { tier: "VIP", name: "6 Months" };
let extraDevices = 0;

function planOffer(tier, name, currency = currentCurrency) {
  const plan = planDataMap[name];
  const symbol = currencyConfig[currency].symbol;
  const proAmount = (amount) => {
    if (currency === "EUR") return amount;
    const precision = Number.isInteger(amount) ? 1 : 100;
    return Math.round(amount * proUsdRate * precision) / precision;
  };
  const isPro = tier === "Pro";
  const renewal = plan.intro ? (isPro ? proAmount(proRenewalEUR) : plan.renewal[currency]) : null;

  return {
    price: isPro ? proAmount(proPricesEUR[name].price) : plan[currency],
    original: isPro ? proAmount(proPricesEUR[name].original) : plan.original[currency],
    renewalLabel: renewal === null ? "" : `${symbol}${formatAmount(renewal)}/month`,
    period: plan.period[currency],
    symbol,
    activation: playerActivationByPlan[name]
  };
}

const economizerMatrixData = {
  EUR: {
    chips: [
      "New clients · then €17 / month",
      "€9.17 / mo · Save 15%",
      "€7.08 / mo · Save 11%",
      "€6.25 / mo · Save 17%",
      "€5.56 / mo · Save 20%"
    ],
    upfront: ['€12 <span class="txt-green">(first month)</span>', "€55", "€85", "€150", "<strong>€200</strong>"],
    monthly: [
      '<span class="rate-tag rate-base">€12 first month</span>',
      '<span class="rate-tag rate-good">€9.17 / mo</span>',
      '<span class="rate-tag rate-great">€7.08 / mo</span>',
      '<span class="rate-tag rate-great">€6.25 / mo</span>',
      '<span class="rate-tag rate-best">€5.56 / mo 🔥</span>'
    ],
    daily: ['€0.40 / day <span class="txt-green">(first month)</span>', "€0.30 / day", "€0.23 / day", "€0.21 / day", "<strong>€0.18 / day</strong>"],
    total3Yr: [
      '1 month',
      '6 months',
      '12 months',
      '24 months',
      '<strong>36 months</strong>'
    ],
    savings: [
      '<span class="save-badge">Save €8</span>',
      '<span class="save-badge">Save €10</span>',
      '<span class="save-badge save-great">Save €10</span>',
      '<span class="save-badge save-great">Save €30</span>',
      '<span class="save-badge save-best">Longest fixed term</span>'
    ],
    keep: [
      '<strong>€12 first month for new clients</strong></li><li>Live & on-demand content</li><li>Setup help on WhatsApp</li><li>Player activation available separately',
      'Everything in 1 Month</li><li>Lower €9.17/mo rate</li><li>Setup Refresh Help',
      'Everything in 6 Months</li><li><strong>€7.08 monthly equivalent</strong></li><li>Setup guidance</li><li>15% OFF Multi-Screen Perks',
      '<strong>24 total months</strong></li><li><strong>€6.25 monthly equivalent</strong></li><li>Support for active plans</li><li>Price set for 2 years',
      '<strong>36 total months</strong></li><li><strong>€5.56 monthly equivalent</strong></li><li>Setup guidance</li><li>Price set for 3 years'
    ],
    lose: [
      'Returns to €17/month after the introductory month</li><li>Must renew every month</li><li>Monthly renewal needed',
      'Higher rate than 1 Year</li><li>Must renew twice per year</li><li>Shorter price commitment',
      'Requires yearly renewal',
      'Two-year upfront commitment</li><li>Three-year plan has a slightly lower monthly equivalent',
      '<div class="zero-loss-badge">LONGEST PLAN • LOWEST MONTHLY RATE</div>'
    ]
  },
  USD: {
    chips: [
      "New clients · then $20 / month",
      "$10.67 / mo · Save 15%",
      "$8.25 / mo · Save 10%",
      "$7.25 / mo · Save 17%",
      "$6.44 / mo · Save 20%"
    ],
    upfront: ['$14 <span class="txt-green">(first month)</span>', "$64", "$99", "$174", "<strong>$232</strong>"],
    monthly: [
      '<span class="rate-tag rate-base">$14 first month</span>',
      '<span class="rate-tag rate-good">$10.67 / mo</span>',
      '<span class="rate-tag rate-great">$8.25 / mo</span>',
      '<span class="rate-tag rate-great">$7.25 / mo</span>',
      '<span class="rate-tag rate-best">$6.44 / mo 🔥</span>'
    ],
    daily: ['$0.47 / day <span class="txt-green">(first month)</span>', "$0.36 / day", "$0.27 / day", "$0.24 / day", "<strong>$0.21 / day</strong>"],
    total3Yr: [
      '1 month',
      '6 months',
      '12 months',
      '24 months',
      '<strong>36 months</strong>'
    ],
    savings: [
      '<span class="save-badge">Introductory offer</span>',
      '<span class="save-badge">Six-month price</span>',
      '<span class="save-badge save-great">Annual price</span>',
      '<span class="save-badge save-great">Two-year price</span>',
      '<span class="save-badge save-best">Longest fixed term</span>'
    ],
    keep: [
      '<strong>$14 first month for new clients</strong></li><li>Live & on-demand content</li><li>Setup help on WhatsApp</li><li>Player activation available separately',
      'Everything in 1 Month</li><li>Lower $10.67/mo rate</li><li>Setup Refresh Help',
      'Everything in 6 Months</li><li><strong>$8.25 monthly equivalent</strong></li><li>Setup guidance</li><li>15% OFF Multi-Screen Perks',
      '<strong>24 total months</strong></li><li><strong>$7.25 monthly equivalent</strong></li><li>Support for active plans</li><li>Price set for 2 years',
      '<strong>36 total months</strong></li><li><strong>$6.44 monthly equivalent</strong></li><li>Setup guidance</li><li>Price set for 3 years'
    ],
    lose: [
      'Returns to $20/month after the introductory month</li><li>Must renew every month</li><li>Monthly renewal needed',
      'Higher rate than 1 Year</li><li>Must renew twice per year</li><li>Shorter price commitment',
      'Requires yearly renewal',
      'Two-year upfront commitment</li><li>Three-year plan has a slightly lower monthly equivalent',
      '<div class="zero-loss-badge">LONGEST PLAN • LOWEST MONTHLY RATE</div>'
    ]
  }
};

function setCurrency(curr) {
  currentCurrency = curr;
  const sym = currencyConfig[curr].symbol;

  // Sync toggle buttons
  document.querySelectorAll(".currency-toggle-btn").forEach((btn) => {
    const active = btn.dataset.curr === curr;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  const matrix = economizerMatrixData[curr];
  const annualPrice = planDataMap["1 Year"][curr];
  const bonus = yearEndOfferActive();
  const annualRate = sym + (annualPrice / 13).toFixed(2);
  const bonusBadge = document.getElementById("vip-annual-bonus");
  if (bonusBadge) bonusBadge.hidden = !bonus;

  // Update Page Pricing Cards & Breakdown Chips
  document.querySelectorAll(".pricing-tier .price-card").forEach((card) => {
    const tier = card.closest(".pricing-tier").dataset.tier;
    const button = card.querySelector("button[data-plan]");
    const name = button.dataset.plan;
    const offer = planOffer(tier, name, curr);
    const amountEl = card.querySelector(".current-price");
    const originalAmountEl = card.querySelector(".original-price");
    const chipEl = card.querySelector(".monthly-breakdown-chip");
    amountEl.textContent = `${sym}${formatAmount(offer.price)}`;
    button.dataset.price = amountEl.textContent;
    if (originalAmountEl) originalAmountEl.textContent = `${sym}${offer.original}`;
    if (tier === "VIP") {
      const index = Object.keys(planDataMap).indexOf(name);
      chipEl.textContent = name === "1 Year" && bonus ? `13 months · ${annualRate} / mo` : matrix.chips[index];
    } else if (chipEl) {
      if (offer.renewalLabel) {
        chipEl.textContent = `Then ${offer.renewalLabel}`;
      } else {
        const [length, unit] = name.split(" ");
        const months = Number(length) * (unit.startsWith("Year") ? 12 : 1);
        const saving = Math.round((1 - offer.price / offer.original) * 100);
        chipEl.textContent = `${sym}${(offer.price / months).toFixed(2)} / mo · Save ${saving}%`;
      }
    }
  });

  // Update Economizer Table Matrix
  if (matrix) {
    const updateRow = (rowId, dataArray, isList = false, listClass = "") => {
      const row = document.getElementById(rowId);
      if (!row) return;
      const cells = row.querySelectorAll("td");
      // cells[0] is header column
      for (let i = 0; i < 5; i++) {
        if (cells[i + 1]) {
          if (isList) {
            cells[i + 1].innerHTML = dataArray[i].includes("zero-loss-badge")
              ? dataArray[i]
              : `<ul class="eco-list ${listClass}"><li>${dataArray[i]}</li></ul>`;
          } else {
            cells[i + 1].innerHTML = dataArray[i];
          }
        }
      }
    };

    updateRow("eco-upfront-row", matrix.upfront);
    updateRow("eco-monthly-row", matrix.monthly);
    updateRow("eco-daily-row", matrix.daily);
    updateRow("eco-total3yr-row", matrix.total3Yr);
    updateRow("eco-savings-row", matrix.savings);
    updateRow("eco-keep-row", matrix.keep, true, "keep");
    updateRow("eco-lose-row", matrix.lose, true, "lose");
    if (bonus) {
      const annualCell = row => document.getElementById(row)?.querySelectorAll("td")[3];
      const annualValues = {
        "eco-total3yr-row": "13 months (1 free)",
        "eco-monthly-row": annualRate + " / mo",
        "eco-daily-row": sym + (annualPrice / (365.25 * 13 / 12)).toFixed(2) + " / day",
        "eco-keep-row": "One extra month of viewing, setup guidance and multi-screen options"
      };
      for (const [row, value] of Object.entries(annualValues)) {
        const cell = annualCell(row);
        if (cell) cell.textContent = value;
      }
    }
  }

  updateCheckoutPlans();
  updateOrderSummary();
}

function updateCheckoutPlans() {
  const tierHeading = document.getElementById("checkout-plan-tier");
  tierHeading.textContent = `${currentPlan.tier} server plans`;
  planOptCards.forEach((card) => {
    const offer = planOffer(currentPlan.tier, card.dataset.plan);
    const priceSpan = card.querySelector(".plan-opt-price");
    const active = card.dataset.plan === currentPlan.name;
    card.dataset.price = offer.price;
    card.dataset.period = offer.period;
    card.classList.toggle("active", active);
    card.setAttribute("aria-pressed", String(active));
    priceSpan.classList.toggle("intro-price", Boolean(offer.renewalLabel));
    priceSpan.classList.toggle("plan-no-original", offer.original === null);
    const originalMarkup = offer.original === null
      ? ""
      : `<span class="plan-opt-original">${offer.symbol}${offer.original}</span>`;
    const renewalNote = offer.renewalLabel
      ? `<small class="plan-opt-note">Then ${offer.renewalLabel}</small>`
      : "";
    priceSpan.innerHTML = `${originalMarkup}<span class="plan-opt-current">${offer.symbol}${formatAmount(offer.price)} ${offer.period}</span>${renewalNote}`;
  });
}

// Bind Currency Toggle Buttons
document.querySelectorAll(".currency-toggle-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setCurrency(btn.dataset.curr);
  });
});

function openCheckoutModal(tier, planName, trigger) {
  if (!checkoutModal) return;
  closeTrialModal();
  currentPlan = { tier, name: planName };
  updateCheckoutPlans();
  updateOrderSummary();

  checkoutModal.classList.add("open");
  checkoutModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  focusDialog(checkoutModal, trigger);
}

function closeCheckoutModal() {
  if (!checkoutModal) return;
  const wasOpen = checkoutModal.classList.contains("open");
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (wasOpen) restoreDialogFocus(checkoutModal);
}

function updateOrderSummary() {
  const { tier, name } = currentPlan;
  const offer = planOffer(tier, name);
  const sym = offer.symbol;
  const activationSummary = document.getElementById("sum-player-activation");
  if (activationSummary) activationSummary.textContent = offer.activation;
  const separateActivation = document.getElementById("sum-separate-activation");
  if (separateActivation) separateActivation.hidden = name !== "1 Month";
  const totalTVs = 1 + extraDevices; // main TV + extras
  const priceCents = Math.round(offer.price * 100);
  const deviceAddOnPrice = extraDevices * priceCents / 100;
  const subtotalCents = priceCents * totalTVs;
  const hasDiscount = extraDevices >= 1; // 2+ TVs triggers 15% OFF
  const discountCents = hasDiscount ? Math.round(subtotalCents * 15 / 100) : 0;
  const total = (subtotalCents - discountCents) / 100;

  if (hasDiscount) {
    screenDiscountTag?.classList.remove("hidden");
    if (sumDiscountStatus) {
      sumDiscountStatus.textContent = `-${sym}${formatAmount(discountCents / 100)} (15% OFF)`;
      sumDiscountStatus.classList.remove("disabled-status");
    }
  } else {
    screenDiscountTag?.classList.add("hidden");
    if (sumDiscountStatus) {
      sumDiscountStatus.textContent = "No extras";
      sumDiscountStatus.classList.add("disabled-status");
    }
  }

  if (sumPlanName) sumPlanName.textContent = `${tier} \u00b7 ${viewingPlanLabel(tier, name)}`;
  if (sumPlanPrice) {
    const renewalNote = offer.renewalLabel
      ? `<small class="summary-offer-note">Then ${offer.renewalLabel}</small>`
      : "";
    const originalMarkup = offer.original === null
      ? ""
      : `<span class="summary-original-price">${sym}${offer.original}</span>`;
    sumPlanPrice.classList.toggle("intro-price", Boolean(offer.renewalLabel));
    sumPlanPrice.classList.toggle("plan-no-original", offer.original === null);
    sumPlanPrice.innerHTML = `${originalMarkup}<span class="summary-current-price">${sym}${formatAmount(offer.price)}</span>${renewalNote}`;
  }
  if (sumExtraDevices) {
    sumExtraDevices.textContent = extraDevices === 0
      ? "None added"
      : `+${extraDevices} TV${extraDevices > 1 ? 's' : ''} (+${sym}${formatAmount(deviceAddOnPrice)})`;
  }
  if (sumTotalToday) sumTotalToday.textContent = `${sym}${formatAmount(total)}`;

  // Update stepper limit label
  const stepperLimit = document.querySelector(".stepper-limit");
  if (stepperLimit) stepperLimit.textContent = `${extraDevices}/4`;
}

// Attach event listeners to all pricing section buttons
document.querySelectorAll(".pricing-tier .price-card button[data-plan]").forEach((button) => {
  button.addEventListener("click", () => {
    openCheckoutModal(button.closest(".pricing-tier").dataset.tier, button.dataset.plan, button);
  });
});

// Plan option card click inside modal
planOptCards.forEach((card) => {
  card.addEventListener("click", () => {
    currentPlan.name = card.dataset.plan;
    updateCheckoutPlans();
    updateOrderSummary();
  });
});

// Payment route card click
paymentOptCards.forEach((card) => {
  card.addEventListener("click", () => {
    paymentOptCards.forEach((item) => {
      const active = item === card;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    selectedPaymentMethod = card.dataset.pm;
  });
});

// Stepper controls for extra devices
btnDeviceMinus?.addEventListener("click", () => {
  if (extraDevices > 0) {
    extraDevices--;
    if (deviceCountVal) deviceCountVal.textContent = extraDevices;
    updateOrderSummary();
  }
});

btnDevicePlus?.addEventListener("click", () => {
  if (extraDevices < 4) {
    extraDevices++;
    if (deviceCountVal) deviceCountVal.textContent = extraDevices;
    updateOrderSummary();
  }
});

// Toggle Priority Setup Request
const priorityToggleBtn = document.getElementById("priority-toggle");
priorityToggleBtn?.addEventListener("click", () => {
  const isActive = priorityToggleBtn.classList.contains("active");
  if (isActive) {
    priorityToggleBtn.classList.remove("active");
    priorityToggleBtn.textContent = "Not requested";
  } else {
    priorityToggleBtn.classList.add("active");
    priorityToggleBtn.textContent = "Requested";
  }
});

// Submit via WhatsApp
btnSubmitWhatsapp?.addEventListener("click", () => {
  const firstNameEl = document.getElementById("co-first-name");
  const whatsappEl = document.getElementById("co-whatsapp");
  const deviceEl = document.getElementById("co-device");
  const consentEl = document.getElementById("co-consent");
  const consentBox = document.getElementById("consent-row-box");

  const firstName = firstNameEl?.value.trim() || "";
  const lastName = document.getElementById("co-last-name")?.value.trim() || "";
  const countryCode = document.getElementById("co-country")?.value || "+353";
  const whatsappNum = whatsappEl?.value.trim() || "";
  const countryName = document.querySelector("#co-country-picker .curr-name")?.textContent.trim() || "Ireland";
  const fullWhatsAppNumber = normalizeInternationalNumber(countryCode, whatsappNum);
  const device = deviceEl?.value || "";

  let valid = true;

  // Validate Name
  if (!firstName) {
    firstNameEl?.focus();
    firstNameEl?.classList.add("input-error");
    valid = false;
  } else {
    firstNameEl?.classList.remove("input-error");
  }

  // Validate Phone
  if (!fullWhatsAppNumber) {
    if (valid) whatsappEl?.focus();
    whatsappEl?.classList.add("input-error");
    valid = false;
  } else {
    whatsappEl?.classList.remove("input-error");
  }

  if (!device) {
    if (valid) deviceEl?.focus();
    deviceEl?.classList.add("input-error");
    valid = false;
  } else {
    deviceEl?.classList.remove("input-error");
  }

  // Validate Obligatory Consent Checkbox
  if (!consentEl?.checked) {
    consentBox?.classList.add("shake-error");
    setTimeout(() => consentBox?.classList.remove("shake-error"), 800);
    valid = false;
  }

  if (!valid) return;

  const { tier, name } = currentPlan;
  const offer = planOffer(tier, name);
  const totalStr = sumTotalToday.textContent;
  const fullName = `${firstName} ${lastName}`.trim() || "Customer";
  const priorityRequested = priorityToggleBtn?.classList.contains("active") ? "Yes, when available" : "No";

  const introOfferLine = offer.renewalLabel
    ? `Offer: First month for new clients; then ${offer.renewalLabel}\n`
    : "";
  const message = `Hello LoopMint,\nI would like to place an order.\n\n` +
    `CUSTOMER DETAILS\n` +
    `Name: ${fullName}\n` +
    `WhatsApp country code: ${countryName} (${countryCode})\n` +
    `WhatsApp: ${fullWhatsAppNumber}\n` +
    `Device: ${device}\n\n` +
    `ORDER DETAILS\n` +
    `Server: ${tier}\n` +
    `Plan: ${viewingPlanLabel(tier, name)}\n` + introOfferLine +
    `Player-app activation: ${offer.activation} (compatible app; licence terms apply)\n` +
    `Screens: ${1 + extraDevices}\n` +
    `Total shown: ${totalStr} (${currentCurrency})\n` +
    `Payment preference: ${selectedPaymentMethod}\n` +
    `Setup help requested: ${priorityRequested}\n\n` +
    `Please confirm availability and send the next steps on WhatsApp.`;

  const encodedMsg = encodeURIComponent(message);
  navigateToWhatsApp(`https://wa.me/447907504571?text=${encodedMsg}`);
});

// Inquire via WhatsApp (Pre-filled Auto Message with Selected Plan Details)
btnInquireWhatsapp?.addEventListener("click", () => {
  const { tier, name } = currentPlan;
  const offer = planOffer(tier, name);
  const planPrice = `${offer.symbol}${formatAmount(offer.price)} ${currentCurrency}`;
  const introText = offer.renewalLabel
    ? ` first-month offer for new clients (${planPrice}, then ${offer.renewalLabel})`
    : ` plan (${planPrice})`;
  const inquireMsg = `Hello LoopMint Sales & Setup! I'm interested in the ${tier} ${viewingPlanLabel(tier, name)}${introText} and have a question before completing my order. Can you help me?`;
  navigateToWhatsApp(`https://wa.me/447907504571?text=${encodeURIComponent(inquireMsg)}`);
});

// Modal close handlers
checkoutClose?.addEventListener("click", closeCheckoutModal);

checkoutModal?.addEventListener("click", (e) => {
  if (e.target === checkoutModal) {
    closeCheckoutModal();
  }
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && checkoutModal?.classList.contains("open")) {
    closeCheckoutModal();
  }
});

const faqSearch = document.getElementById("faq-search");
const faqItems = [...document.querySelectorAll(".faq-list details")];

faqSearch?.addEventListener("input", () => {
  const query = faqSearch.value.trim().toLowerCase();
  faqItems.forEach((item) => {
    const match = !query || item.textContent.toLowerCase().includes(query);
    item.hidden = !match;
    if (query && match) item.open = true;
  });
});

// Day / Night Theme Toggle with Persistence
const themeToggleBtns = document.querySelectorAll(".theme-toggle");

const sunIcon = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
const moonIcon = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

function applyTheme(theme) {
  if (theme === "dim") {
    document.body.classList.add("theme-dim");
    document.body.classList.remove("theme-bright");
    themeToggleBtns.forEach(btn => {
      btn.innerHTML = sunIcon;
      btn.setAttribute("aria-label", "Switch to Bright Mode");
      btn.setAttribute("title", "Switch to Bright Mode");
    });
  } else {
    document.body.classList.add("theme-bright");
    document.body.classList.remove("theme-dim");
    themeToggleBtns.forEach(btn => {
      btn.innerHTML = moonIcon;
      btn.setAttribute("aria-label", "Switch to Night Mode");
      btn.setAttribute("title", "Switch to Night Mode");
    });
  }
}

const savedTheme = localStorage.getItem("loopmint_theme") || "dim";
applyTheme(savedTheme);

themeToggleBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    const isDim = document.body.classList.contains("theme-dim");
    const newTheme = isDim ? "bright" : "dim";
    localStorage.setItem("loopmint_theme", newTheme);
    applyTheme(newTheme);
  });
});

const revealTargets = [
  ".narrow-center",
  ".section-title",
  ".content-board article",
  ".trust-grid article",
  ".setup-card",
  ".media-grid article",
  ".stat-band article",
  ".review-grid article",
  ".price-card",
  ".tool-layout > article",
  ".faq-layout > div",
  ".guide-row article",
  ".footer-grid > *"
].join(",");

document.querySelectorAll(revealTargets).forEach((element) => {
  element.classList.add("reveal");
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

const guideRow = document.querySelector(".guide-row");
let guideDirection = 1;

window.setInterval(() => {
  if (!guideRow || document.hidden || guideRow.matches(":hover")) return;
  const maxScroll = guideRow.scrollWidth - guideRow.clientWidth;
  if (maxScroll <= 0) return;
  if (guideRow.scrollLeft >= maxScroll - 8) guideDirection = -1;
  if (guideRow.scrollLeft <= 8) guideDirection = 1;
  guideRow.scrollBy({ left: guideDirection * 260, behavior: "smooth" });
}, 4200);

// Keep the primary navigation visible while the page scrolls.
const siteHeader = document.querySelector(".site-header");

window.addEventListener("scroll", () => {
  const currentScrollY = window.scrollY;

  if (currentScrollY > 40) {
    siteHeader?.classList.add("is-scrolled");
  } else {
    siteHeader?.classList.remove("is-scrolled");
  }

  siteHeader?.classList.remove("is-hidden");
}, { passive: true });

// Keep the published counts visible until the band enters the viewport.
const statBand = document.getElementById("stat-band");
const statNumbers = document.querySelectorAll(".stat-number");
let activeCounterAnimations = [];

function formatNumber(num) {
  return Math.floor(num).toLocaleString("en-US");
}

function startCounterAnimation() {
  activeCounterAnimations.forEach(cancelAnimationFrame);
  activeCounterAnimations = [];

  statNumbers.forEach((el) => {
    const target = parseInt(el.getAttribute("data-target"), 10);
    const start = parseInt(el.getAttribute("data-start"), 10) || 0;
    const duration = 1100; // Fast 1.1s count up
    const startTime = performance.now();

    function updateCount(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOutProgress = 1 - Math.pow(1 - progress, 2);
      const currentValue = start + (target - start) * easeOutProgress;

      el.textContent = formatNumber(currentValue);

      if (progress < 1) {
        const animId = requestAnimationFrame(updateCount);
        activeCounterAnimations.push(animId);
      } else {
        el.textContent = formatNumber(target);
      }
    }

    const animId = requestAnimationFrame(updateCount);
    activeCounterAnimations.push(animId);
  });
}

if (statBand) {
  let hasAnimated = false;
  const statObserver = new IntersectionObserver(
    (entries) => {
      if (hasAnimated || !entries.some((entry) => entry.isIntersecting)) return;
      hasAnimated = true;
      statObserver.disconnect();
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        startCounterAnimation();
      }
    },
    { threshold: 0.25 }
  );

  statObserver.observe(statBand);
}

/* FREE TRIAL MODAL LOGIC */
const trialModal = document.getElementById("trial-modal");
const trialClose = document.getElementById("trial-close");

function openTrialModal(trigger) {
  if (!trialModal || trialModal.classList.contains("open")) return;
  closeCheckoutModal();
  trialModal.classList.add("open");
  trialModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  focusDialog(trialModal, trigger);
}

function closeTrialModal() {
  if (!trialModal) return;
  const wasOpen = trialModal.classList.contains("open");
  trialModal.classList.remove("open");
  trialModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (wasOpen) restoreDialogFocus(trialModal);
  if (window.self !== window.top && window.location.hash === "#trial-embed") {
    window.parent.postMessage({ type: "loopmint-trial-close" }, "*");
  }
}

function openLinkedTrial() {
  if (window.self === window.top && location.hash === "#trial") {
    openTrialModal(document.querySelector(".trial-route-cta"));
  }
}

if (window.self !== window.top && location.hash === "#trial-embed") {
  openTrialModal();
} else {
  openLinkedTrial();
  window.addEventListener("hashchange", openLinkedTrial);
}

// Bind all "Free Trial" buttons and links across the site to open the Free Trial Modal
document.querySelectorAll('a[href="#trial"], .dock-cta, .whatsapp-float, .header-trial-btn, .hero-primary-btn, .btn-open-trial-modal').forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    openTrialModal(btn);
  });
});

// Modal close button
trialClose?.addEventListener("click", closeTrialModal);

trialModal?.addEventListener("click", (e) => {
  if (e.target === trialModal) {
    closeTrialModal();
  }
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && trialModal?.classList.contains("open")) {
    closeTrialModal();
  }
});

// Form submit helper for WhatsApp trial request
function sendTrialWhatsApp(nameId, countryId, phoneId) {
  const name = document.getElementById(nameId)?.value.trim() || "Customer";
  const countryInput = document.getElementById(countryId);
  const country = countryInput?.value || "+353";
  const countryName = countryInput?.closest(".custom-country-picker")?.querySelector(".curr-name")?.textContent.trim() || "Ireland";
  const phoneInput = document.getElementById(phoneId);
  const phone = phoneInput?.value.trim() || "";
  const fullWhatsAppNumber = normalizeInternationalNumber(country, phone);
  const device = document.getElementById("trial-device")?.value || "Not selected";

  if (!fullWhatsAppNumber) {
    phoneInput?.setCustomValidity("Enter a valid WhatsApp number, including the country code when pasted.");
    phoneInput?.reportValidity();
    return false;
  }
  phoneInput?.setCustomValidity("");

  const message = `Hello LoopMint,\nI would like to request a free 24-hour trial.\n\n` +
    `TRIAL DETAILS\n` +
    `Name: ${name}\n` +
    `WhatsApp country code: ${countryName} (${country})\n` +
    `WhatsApp: ${fullWhatsAppNumber}\n` +
    `Device: ${device}\n\n` +
    `Please send the matching setup steps and trial details.`;

  navigateToWhatsApp(`https://wa.me/447907504571?text=${encodeURIComponent(message)}`);
  return true;
}

document.getElementById("trial-modal-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  if (sendTrialWhatsApp("trial-first-name", "trial-country", "trial-whatsapp")) closeTrialModal();
});

document.getElementById("trial-section-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  sendTrialWhatsApp("section-first-name", "section-country", "section-whatsapp");
});

document.querySelectorAll("#trial-whatsapp, #co-whatsapp").forEach((input) => {
  input.addEventListener("input", () => input.setCustomValidity(""));
});

document.getElementById("step-trial-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  sendTrialWhatsApp("step-first-name", "step-country", "step-whatsapp");
});

/* CUSTOM COUNTRY PICKER DROPDOWN LOGIC */
const countryDialOptions = [["AC","+247"],["AD","+376"],["AE","+971"],["AF","+93"],["AG","+1"],["AI","+1"],["AL","+355"],["AM","+374"],["AO","+244"],["AR","+54"],["AS","+1"],["AT","+43"],["AU","+61"],["AW","+297"],["AX","+358"],["AZ","+994"],["BA","+387"],["BB","+1"],["BD","+880"],["BE","+32"],["BF","+226"],["BG","+359"],["BH","+973"],["BI","+257"],["BJ","+229"],["BL","+590"],["BM","+1"],["BN","+673"],["BO","+591"],["BQ","+599"],["BR","+55"],["BS","+1"],["BT","+975"],["BW","+267"],["BY","+375"],["BZ","+501"],["CA","+1"],["CC","+61"],["CD","+243"],["CF","+236"],["CG","+242"],["CH","+41"],["CI","+225"],["CK","+682"],["CL","+56"],["CM","+237"],["CN","+86"],["CO","+57"],["CR","+506"],["CU","+53"],["CV","+238"],["CW","+599"],["CX","+61"],["CY","+357"],["CZ","+420"],["DE","+49"],["DJ","+253"],["DK","+45"],["DM","+1"],["DO","+1"],["DZ","+213"],["EC","+593"],["EE","+372"],["EG","+20"],["EH","+212"],["ER","+291"],["ES","+34"],["ET","+251"],["FI","+358"],["FJ","+679"],["FK","+500"],["FM","+691"],["FO","+298"],["FR","+33"],["GA","+241"],["GB","+44"],["GD","+1"],["GE","+995"],["GF","+594"],["GG","+44"],["GH","+233"],["GI","+350"],["GL","+299"],["GM","+220"],["GN","+224"],["GP","+590"],["GQ","+240"],["GR","+30"],["GT","+502"],["GU","+1"],["GW","+245"],["GY","+592"],["HK","+852"],["HN","+504"],["HR","+385"],["HT","+509"],["HU","+36"],["ID","+62"],["IE","+353"],["IL","+972"],["IM","+44"],["IN","+91"],["IO","+246"],["IQ","+964"],["IR","+98"],["IS","+354"],["IT","+39"],["JE","+44"],["JM","+1"],["JO","+962"],["JP","+81"],["KE","+254"],["KG","+996"],["KH","+855"],["KI","+686"],["KM","+269"],["KN","+1"],["KP","+850"],["KR","+82"],["KW","+965"],["KY","+1"],["KZ","+7"],["LA","+856"],["LB","+961"],["LC","+1"],["LI","+423"],["LK","+94"],["LR","+231"],["LS","+266"],["LT","+370"],["LU","+352"],["LV","+371"],["LY","+218"],["MA","+212"],["MC","+377"],["MD","+373"],["ME","+382"],["MF","+590"],["MG","+261"],["MH","+692"],["MK","+389"],["ML","+223"],["MM","+95"],["MN","+976"],["MO","+853"],["MP","+1"],["MQ","+596"],["MR","+222"],["MS","+1"],["MT","+356"],["MU","+230"],["MV","+960"],["MW","+265"],["MX","+52"],["MY","+60"],["MZ","+258"],["NA","+264"],["NC","+687"],["NE","+227"],["NF","+672"],["NG","+234"],["NI","+505"],["NL","+31"],["NO","+47"],["NP","+977"],["NR","+674"],["NU","+683"],["NZ","+64"],["OM","+968"],["PA","+507"],["PE","+51"],["PF","+689"],["PG","+675"],["PH","+63"],["PK","+92"],["PL","+48"],["PM","+508"],["PR","+1"],["PS","+970"],["PT","+351"],["PW","+680"],["PY","+595"],["QA","+974"],["RE","+262"],["RO","+40"],["RS","+381"],["RU","+7"],["RW","+250"],["SA","+966"],["SB","+677"],["SC","+248"],["SD","+249"],["SE","+46"],["SG","+65"],["SH","+290"],["SI","+386"],["SJ","+47"],["SK","+421"],["SL","+232"],["SM","+378"],["SN","+221"],["SO","+252"],["SR","+597"],["SS","+211"],["ST","+239"],["SV","+503"],["SX","+1"],["SY","+963"],["SZ","+268"],["TA","+290"],["TC","+1"],["TD","+235"],["TG","+228"],["TH","+66"],["TJ","+992"],["TK","+690"],["TL","+670"],["TM","+993"],["TN","+216"],["TO","+676"],["TR","+90"],["TT","+1"],["TV","+688"],["TW","+886"],["TZ","+255"],["UA","+380"],["UG","+256"],["US","+1"],["UY","+598"],["UZ","+998"],["VA","+39"],["VC","+1"],["VE","+58"],["VG","+1"],["VI","+1"],["VN","+84"],["VU","+678"],["WF","+681"],["WS","+685"],["XK","+383"],["YE","+967"],["YT","+262"],["ZA","+27"],["ZM","+260"],["ZW","+263"]];
const countryNameFormatter = typeof Intl.DisplayNames === "function"
  ? new Intl.DisplayNames(["en"], { type: "region" })
  : null;
const preferredCountryCodes = ["IE", "GB", "NL", "FR", "DE", "ES", "PT", "MA", "US", "CA", "AU"];

function getCountryName(code) {
  try {
    return countryNameFormatter?.of(code) || code;
  } catch {
    return code;
  }
}

function normalizeInternationalNumber(dialCode, rawNumber) {
  const raw = String(rawNumber || "").trim();
  const pastedInternational = raw.startsWith("+");
  const numberDigits = raw.replace(/\D/g, "");
  const dialDigits = String(dialCode || "").replace(/\D/g, "");
  const localDigits = numberDigits.replace(/^0+/, "");
  const completeDigits = pastedInternational ? numberDigits : dialDigits + localDigits;
  return completeDigits.length >= 7 && completeDigits.length <= 15 ? "+" + completeDigits : "";
}

document.querySelectorAll(".custom-country-picker").forEach((picker) => {
  const btn = picker.querySelector(".country-trigger-btn");
  const hiddenInput = picker.querySelector("input[type='hidden']");
  const dropdown = picker.querySelector(".country-dropdown-menu");
  const menu = picker.querySelector(".country-menu-scroll");
  const currCode = picker.querySelector(".curr-code");
  const currName = picker.querySelector(".curr-name");
  const currDial = picker.querySelector(".curr-dial");

  if (!btn || !hiddenInput || !menu || !dropdown) return;

  const pickerId = picker.id || `country-picker-${Math.random().toString(36).slice(2)}`;
  const menuId = `${pickerId}-menu`;
  menu.id = menuId;
  menu.setAttribute("role", "listbox");
  btn.setAttribute("aria-haspopup", "listbox");
  btn.setAttribute("aria-controls", menuId);
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-label", "Choose country calling code");

  const searchInput = document.createElement("input");
  searchInput.type = "search";
  searchInput.className = "country-search-input";
  searchInput.placeholder = "Search country or code";
  searchInput.setAttribute("aria-label", "Search countries");
  dropdown.insertBefore(searchInput, menu);

  let menuBuilt = false;
  const populateCountryMenu = () => {
    if (menuBuilt) return;
    const selectedCode = currCode?.textContent.trim() || "IE";
    const countryEntries = countryDialOptions
      .map(([code, dial]) => ({ code, dial, name: getCountryName(code) }))
      .sort((a, b) => {
      const aPriority = preferredCountryCodes.indexOf(a.code);
      const bPriority = preferredCountryCodes.indexOf(b.code);
      if (aPriority !== -1 || bPriority !== -1) {
        if (aPriority === -1) return 1;
        if (bPriority === -1) return -1;
        return aPriority - bPriority;
      }
      return a.name.localeCompare(b.name);
      });

    menu.replaceChildren(...countryEntries.map(({ code, dial, name }) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = `country-item${code === selectedCode ? " active" : ""}`;
      item.dataset.code = code;
      item.dataset.name = name;
      item.dataset.dial = dial;
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(code === selectedCode));
      item.innerHTML = `<span class="c-code">${code}</span><strong class="c-name">${name}</strong><span class="c-dial">${dial}</span>`;
      return item;
    }));
    menuBuilt = true;
  };
  picker._loopmintEnsureCountries = populateCountryMenu;

  const closePicker = () => {
    picker.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
  };

  const applyCountrySelection = (item) => {
    menu.querySelectorAll(".country-item").forEach((entry) => {
      const selected = entry === item;
      entry.classList.toggle("active", selected);
      entry.setAttribute("aria-selected", String(selected));
    });

    if (currCode) currCode.textContent = item.dataset.code;
    if (currName) currName.textContent = item.dataset.name;
    if (currDial) currDial.textContent = item.dataset.dial;
    hiddenInput.value = item.dataset.dial;
    closePicker();
  };
  picker._loopmintSelectCountry = applyCountrySelection;

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    document.querySelectorAll(".custom-country-picker").forEach((p) => {
      if (p !== picker) {
        p.classList.remove("open");
        p.querySelector(".country-trigger-btn")?.setAttribute("aria-expanded", "false");
      }
    });
    populateCountryMenu();
    const open = picker.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
    if (open) {
      searchInput.value = "";
      menu.querySelectorAll(".country-item").forEach((item) => { item.hidden = false; });
      window.setTimeout(() => searchInput.focus(), 0);
    }
  });

  searchInput.addEventListener("click", (event) => event.stopPropagation());
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    menu.querySelectorAll(".country-item").forEach((item) => {
      item.hidden = !`${item.dataset.name} ${item.dataset.code} ${item.dataset.dial}`.toLowerCase().includes(query);
    });
  });

  menu.addEventListener("click", (event) => {
    const item = event.target.closest(".country-item");
    if (!item) return;
    event.stopPropagation();
    applyCountrySelection(item);
    btn.focus();
  });

  picker.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closePicker();
      btn.focus();
    }
  });
});

document.addEventListener("click", () => {
  document.querySelectorAll(".custom-country-picker").forEach((picker) => {
    picker.classList.remove("open");
    picker.querySelector(".country-trigger-btn")?.setAttribute("aria-expanded", "false");
  });
});

[["co-whatsapp", "co-country-picker"], ["trial-whatsapp", "trial-country-picker"]].forEach(([phoneId, pickerId]) => {
  const phoneInput = document.getElementById(phoneId);
  const picker = document.getElementById(pickerId);
  phoneInput?.addEventListener("input", () => {
    const raw = phoneInput.value.trim();
    if (!raw.startsWith("+") || !picker?._loopmintSelectCountry) return;

    const numberDigits = raw.replace(/\D/g, "");
    const currentDial = picker.querySelector("input[type='hidden']")?.value.replace(/\D/g, "") || "";
    if (currentDial && numberDigits.startsWith(currentDial)) return;

    picker._loopmintEnsureCountries?.();
    const matches = [...picker.querySelectorAll(".country-item")]
      .filter((item) => numberDigits.startsWith(item.dataset.dial.replace(/\D/g, "")))
      .sort((a, b) => {
        const dialLength = b.dataset.dial.length - a.dataset.dial.length;
        if (dialLength) return dialLength;
        const aPriority = preferredCountryCodes.indexOf(a.dataset.code);
        const bPriority = preferredCountryCodes.indexOf(b.dataset.code);
        if (aPriority === -1 && bPriority === -1) return 0;
        if (aPriority === -1) return 1;
        if (bPriority === -1) return -1;
        return aPriority - bPriority;
      });

    if (matches[0]) picker._loopmintSelectCountry(matches[0]);
  });
});

/* EXIT INTENT POPUP LOGIC (Not requested auto-popup on cursor leave) */
/*
let exitIntentTriggered = false;
document.addEventListener("mouseleave", (e) => {
  if (e.clientY <= 0 && !exitIntentTriggered) {
    const hasSeenExitModal = sessionStorage.getItem("loopmint_exit_seen");
    if (!hasSeenExitModal) {
      exitIntentTriggered = true;
      sessionStorage.setItem("loopmint_exit_seen", "true");
      openTrialModal();
    }
  }
});
*/


// -------------------------------------------------------------
// GLOBAL ANCHOR & CTA BUTTON NAVIGATION HANDLER
// -------------------------------------------------------------
document.addEventListener("click", (e) => {
  if (e.defaultPrevented) return;
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;

  const targetId = link.getAttribute("href");
  if (!targetId || targetId === "#") return;

  // Open modal directly if trial CTA
  if (targetId === "#trial") {
    e.preventDefault();
    openTrialModal(link);
    return;
  }

  const targetEl = document.querySelector(targetId);
  if (targetEl) {
    e.preventDefault();
    const navHeight = Math.max(96, siteHeader?.getBoundingClientRect().height || 0);
    const elementPosition = targetEl.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - navHeight - 20;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth"
    });
  }
});

// Dynamic Active Section Highlighting in Top Navbar
const navSections = document.querySelectorAll("section[id]");
const navLinksArr = document.querySelectorAll(".nav-links a[href^='#']");

function highlightNavOnScroll() {
  const scrollY = window.pageYOffset;
  const markerY = scrollY + Math.max(130, siteHeader?.getBoundingClientRect().height || 0);
  let activeSectionId = "";

  navSections.forEach((section) => {
    const rect = section.getBoundingClientRect();
    const sectionTop = rect.top + scrollY;
    const sectionBottom = sectionTop + rect.height;

    if (markerY >= sectionTop && markerY < sectionBottom) {
      activeSectionId = section.id;
    }
  });

  navLinksArr.forEach((link) => {
    link.classList.toggle("active-nav", link.getAttribute("href") === `#${activeSectionId}`);
  });
}
window.addEventListener("scroll", highlightNavOnScroll);
window.addEventListener("load", highlightNavOnScroll);

function initialisePricingServerPicker() {
  const picker = document.getElementById("pricing-server-picker");
  if (!picker) return;

  const choices = [...picker.querySelectorAll("button[aria-controls]")];
  const panels = choices.map(button => document.getElementById(button.getAttribute("aria-controls")));

  function selectPanel(panel) {
    panels.forEach((item, index) => {
      const selected = item === panel;
      item.hidden = !selected;
      choices[index].setAttribute("aria-pressed", String(selected));
    });
  }

  function linkedPanel() {
    return panels.find(panel => location.hash === "#" + panel.id);
  }

  selectPanel(linkedPanel() || panels[0]);
  choices.forEach((button, index) => {
    button.addEventListener("click", () => selectPanel(panels[index]));
  });
  window.addEventListener("hashchange", () => {
    const panel = linkedPanel();
    if (!panel) return;
    selectPanel(panel);
    panel.scrollIntoView();
  });
  picker.hidden = false;
}

function initialiseYearEndOffer() {
  const dialog = document.getElementById("year-end-offer");
  if (!dialog || window.self !== window.top || !yearEndOfferActive()) return;

  const sessionKey = "loopmint_annual_offer_2026_seen";
  let seen = false;
  try { seen = sessionStorage.getItem(sessionKey) === "1"; } catch { /* Storage is optional. */ }
  if (!seen && !location.hash && typeof dialog.showModal === "function") {
    dialog.showModal();
    try { sessionStorage.setItem(sessionKey, "1"); } catch { /* Storage is optional. */ }
  }
  dialog.querySelector(".year-end-claim").addEventListener("click", event => {
    if (!yearEndOfferActive()) event.preventDefault();
    dialog.close();
  });

  function refreshOffer() {
    setCurrency(currentCurrency);
    if (!yearEndOfferActive()) {
      if (dialog.open) dialog.close();
      window.removeEventListener("pageshow", refreshOffer);
      return;
    }
  }
  window.addEventListener("pageshow", refreshOffer);
  // Use bounded timeouts because this offer can run longer than one JS timer.
  function waitForExpiry() {
    const remaining = yearEndCutoff - Date.now();
    if (remaining <= 0) refreshOffer();
    else window.setTimeout(waitForExpiry, Math.min(remaining, 2147483647));
  }
  waitForExpiry();
}
setCurrency(currentCurrency);
initialisePricingServerPicker();
initialiseYearEndOffer();
