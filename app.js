// GENTLEMEN — Luxury Men's Grooming House
// Interactive behaviors: navigation, scroll reveals, service filtering, centralized INR pricing, booking dialog & gallery lightbox

// Centralized location & currency configuration
const SALON_LOCATION = {
  label: "Kerala, India",
  referencePrefix: "KL",
  locale: "en-IN",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Kerala%2C+India",
};

const CURRENCY_CONFIG = {
  code: "INR",
  symbol: "₹",
  locale: "en-IN",
};

const formatCurrency = (amount) =>
  `${CURRENCY_CONFIG.symbol}${Number(amount).toLocaleString(CURRENCY_CONFIG.locale)}`;

const SERVICE_META = {
  "Classic Haircut": { duration: "35 min", price: 250 },
  "Premium Haircut": { duration: "45 min", price: 400 },
  "Architectural Skin Fade": { duration: "45 min", price: 450 },
  "Beard Trim": { duration: "25 min", price: 200 },
  "Traditional Hot-Towel Wet Shave": { duration: "40 min", price: 350 },
  "Haircut & Beard Styling": { duration: "60 min", price: 550 },
  "Hair Spa": { duration: "45 min", price: 800 },
  "Hair Colouring": { duration: "60 min", price: 1000 },
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Footer year
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Header scroll backdrop
const siteHeader = document.getElementById("siteHeader");
const heroImage = document.getElementById("heroImage");

const onScroll = () => {
  const scrollY = window.scrollY;
  siteHeader?.classList.toggle("is-scrolled", scrollY > 36);

  if (!prefersReducedMotion && heroImage && scrollY < window.innerHeight * 1.2) {
    const offset = scrollY * 0.14;
    heroImage.style.transform = `translate3d(0, ${offset}px, 0) scale(${1 + scrollY * 0.00018})`;
  }
};

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Mobile navigation drawer
const menuToggle = document.getElementById("menuToggle");
const mobileDrawer = document.getElementById("mobileDrawer");

const setDrawerOpen = (open) => {
  if (!menuToggle || !mobileDrawer) return;
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  mobileDrawer.classList.toggle("is-open", open);
  mobileDrawer.setAttribute("aria-hidden", String(!open));
  document.body.classList.toggle("no-scroll", open);
};

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  setDrawerOpen(!isOpen);
});

document.querySelectorAll("[data-close-drawer]").forEach((el) => {
  el.addEventListener("click", () => setDrawerOpen(false));
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileDrawer?.classList.contains("is-open")) {
    setDrawerOpen(false);
  }
});

// Active navigation highlight on scroll
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-link[data-section]");

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute("id");
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.section === id);
      });
    });
  },
  { rootMargin: "-42% 0px -48% 0px", threshold: 0 }
);

sections.forEach((section) => navObserver.observe(section));

// Subtle scroll reveals
const revealTargets = document.querySelectorAll(".reveal");
if (prefersReducedMotion) {
  revealTargets.forEach((el) => el.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));
}

// Sync all visible service prices & booking options from centralized INR config
document.querySelectorAll("[data-service-price]").forEach((cell) => {
  const meta = SERVICE_META[cell.dataset.servicePrice];
  if (meta) {
    cell.textContent = formatCurrency(meta.price);
  }
});

const syncBookingServiceOptions = () => {
  const select = document.getElementById("bookService");
  if (!select) return;
  Array.from(select.options).forEach((option) => {
    const meta = SERVICE_META[option.value];
    if (meta) {
      option.textContent = `${option.value} — ${meta.duration} · ${formatCurrency(meta.price)}`;
    }
  });
};

syncBookingServiceOptions();

// Service category filtering
const filterTabs = document.querySelectorAll(".filter-tab");
const serviceRows = document.querySelectorAll(".service-row");

filterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const filter = tab.dataset.filter;
    filterTabs.forEach((other) => {
      const active = other === tab;
      other.classList.toggle("is-active", active);
      other.setAttribute("aria-selected", String(active));
    });

    serviceRows.forEach((row) => {
      const show = filter === "all" || row.dataset.category === filter;
      row.hidden = !show;
    });
  });
});

// Booking dialog
const bookingDialog = document.getElementById("bookingDialog");
const bookingForm = document.getElementById("bookingForm");
const bookingConfirmation = document.getElementById("bookingConfirmation");
const bookingConfirmSummary = document.getElementById("bookingConfirmSummary");
const bookingRef = document.getElementById("bookingRef");
const bookingFeedback = document.getElementById("bookingFeedback");
const bookingSummaryText = document.getElementById("bookingSummaryText");
const bookServiceSelect = document.getElementById("bookService");
const bookDateInput = document.getElementById("bookDate");
const bookHouseSelect = document.getElementById("bookHouse");

// Pre-fill minimum date to today
if (bookDateInput) {
  const today = new Date();
  const iso = today.toISOString().split("T")[0];
  bookDateInput.min = iso;
  bookDateInput.value = iso;
}

const updateBookingSummary = () => {
  if (!bookServiceSelect || !bookingSummaryText) return;
  const meta = SERVICE_META[bookServiceSelect.value];
  if (!meta) return;
  bookingSummaryText.textContent = `${meta.duration} · ${formatCurrency(meta.price)} (${CURRENCY_CONFIG.code})`;
};

bookServiceSelect?.addEventListener("change", updateBookingSummary);
updateBookingSummary();

const openBookingModal = (serviceName) => {
  if (!bookingDialog) return;
  if (serviceName && bookServiceSelect) {
    bookServiceSelect.value = serviceName;
    updateBookingSummary();
  }
  if (bookingForm && bookingConfirmation) {
    bookingForm.hidden = false;
    bookingConfirmation.hidden = true;
  }
  if (bookingFeedback) {
    bookingFeedback.textContent = "";
    bookingFeedback.classList.remove("is-error");
  }
  if (!bookingDialog.open) {
    bookingDialog.showModal();
    document.body.classList.add("no-scroll");
  }
};

document.querySelectorAll("[data-open-booking]").forEach((trigger) => {
  trigger.addEventListener("click", () => openBookingModal());
});

document.querySelectorAll("[data-book-service]").forEach((trigger) => {
  trigger.addEventListener("click", () => openBookingModal(trigger.dataset.bookService));
});

// Close handlers & backdrop click for all dialogs
document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const dialog = document.getElementById(btn.dataset.closeDialog);
    dialog?.close();
  });
});

document.querySelectorAll(".modal-dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    if (!mobileDrawer?.classList.contains("is-open")) {
      document.body.classList.remove("no-scroll");
    }
  });
});

// Booking form submit
bookingForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!bookingFeedback) return;

  const formData = new FormData(bookingForm);
  const clientName = String(formData.get("clientName") || "").trim();
  const clientContact = String(formData.get("clientContact") || "").trim();
  const date = String(formData.get("date") || "").trim();
  const time = String(formData.get("time") || "").trim();
  const service = String(formData.get("service") || "").trim();
  const house = String(formData.get("house") || "").trim();
  const barber = String(formData.get("barber") || "").trim();

  if (!clientName || !clientContact || !date) {
    bookingFeedback.textContent = "Please complete your name, contact details, and preferred date.";
    bookingFeedback.classList.add("is-error");
    return;
  }

  bookingFeedback.textContent = "";
  bookingFeedback.classList.remove("is-error");

  const selectedMeta = SERVICE_META[service];
  const priceLabel = selectedMeta ? ` (${formatCurrency(selectedMeta.price)} ${CURRENCY_CONFIG.code})` : "";
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const reference = `GTM-${SALON_LOCATION.referencePrefix}-${randomDigits}`;

  const formattedDate = new Date(`${date}T12:00:00`).toLocaleDateString(SALON_LOCATION.locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  if (bookingConfirmSummary) {
    bookingConfirmSummary.textContent = `${clientName}, your ${service}${priceLabel} with ${barber} at ${house} is held for ${formattedDate} at ${time}. Our concierge will send a private confirmation to ${clientContact}.`;
  }
  if (bookingRef) {
    bookingRef.textContent = reference;
  }

  bookingForm.hidden = true;
  if (bookingConfirmation) bookingConfirmation.hidden = false;
});

document.getElementById("resetBookingBtn")?.addEventListener("click", () => {
  if (!bookingForm || !bookingConfirmation) return;
  bookingForm.reset();
  if (bookDateInput) {
    bookDateInput.value = new Date().toISOString().split("T")[0];
  }
  if (bookHouseSelect) {
    bookHouseSelect.selectedIndex = 0;
  }
  updateBookingSummary();
  bookingConfirmation.hidden = true;
  bookingForm.hidden = false;
});

// Gallery lightbox
const galleryItems = Array.from(document.querySelectorAll(".gallery-item[data-lightbox-src]"));
const lightboxDialog = document.getElementById("lightboxDialog");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxMeta = document.getElementById("lightboxMeta");
let currentGalleryIndex = 0;

const renderLightboxSlide = (index) => {
  const item = galleryItems[index];
  if (!item || !lightboxImage || !lightboxTitle || !lightboxMeta) return;
  lightboxImage.src = item.dataset.lightboxSrc || "";
  lightboxImage.alt = item.querySelector("img")?.alt || "";
  lightboxTitle.textContent = item.dataset.lightboxTitle || "";
  lightboxMeta.textContent = item.dataset.lightboxMeta || "";
};

galleryItems.forEach((item, index) => {
  item.addEventListener("click", () => {
    currentGalleryIndex = index;
    renderLightboxSlide(currentGalleryIndex);
    if (lightboxDialog && !lightboxDialog.open) {
      lightboxDialog.showModal();
      document.body.classList.add("no-scroll");
    }
  });
});

const stepLightbox = (direction) => {
  if (!galleryItems.length) return;
  currentGalleryIndex = (currentGalleryIndex + direction + galleryItems.length) % galleryItems.length;
  renderLightboxSlide(currentGalleryIndex);
};

document.getElementById("lightboxPrev")?.addEventListener("click", () => stepLightbox(-1));
document.getElementById("lightboxNext")?.addEventListener("click", () => stepLightbox(1));

window.addEventListener("keydown", (event) => {
  if (!lightboxDialog?.open) return;
  if (event.key === "ArrowLeft") stepLightbox(-1);
  if (event.key === "ArrowRight") stepLightbox(1);
});

// Contact form validation & feedback
const contactForm = document.getElementById("contactForm");
const contactFeedback = document.getElementById("contactFeedback");

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contactFeedback) return;

  const data = new FormData(contactForm);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const message = String(data.get("message") || "").trim();
  const location = String(data.get("location") || SALON_LOCATION.label);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!name || !emailValid || !message) {
    contactFeedback.textContent = "Please enter your name, a valid email address, and your inquiry.";
    contactFeedback.classList.add("is-error");
    return;
  }

  contactFeedback.classList.remove("is-error");
  contactFeedback.textContent = `Thank you, ${name}. Your note has been routed to our ${location} concierge desk.`;
  contactForm.reset();
});
