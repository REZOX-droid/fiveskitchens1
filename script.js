/**
 * FIVE KITCHENS - Interactive Script
 * Lahore, Pakistan
 */

// 1. Centralized WhatsApp Configuration
const WHATSAPP_LINK = "https://wa.link/bnn98e";
const WHATSAPP_NUMBER = "923714044965"; // Kept for compiling contact form submissions

// 2. Initialize WhatsApp CTA Links on Page Load
document.addEventListener("DOMContentLoaded", () => {
  setupWhatsAppLinks();
  setupStickyNavbar();
  setupActiveNavLinkOnScroll();
  setupMenuFiltering();
  setupGalleryLightbox();
  setupFormValidationAndSubmission();
  setupBackToTop();
  setupScrollReveal();
  
  // Initialize language selection
  const savedLang = localStorage.getItem("selectedLanguage") || "en";
  switchLanguage(savedLang);
});

// Helper to set WhatsApp links dynamically
function setupWhatsAppLinks() {
  const whatsappBtns = document.querySelectorAll("[data-whatsapp-text]");
  whatsappBtns.forEach(btn => {
    btn.setAttribute("href", WHATSAPP_LINK);
    btn.setAttribute("target", "_blank");
  });
}

// 3. Sticky Navbar effect on Scroll
function setupStickyNavbar() {
  const navbar = document.querySelector(".navbar-custom");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });
}

// 4. ScrollSpy: Highlight Active Link in Navigation
function setupActiveNavLinkOnScroll() {
  const sections = document.querySelectorAll("section[id], header[id]");
  const navLinks = document.querySelectorAll(".nav-link-custom");
  
  window.addEventListener("scroll", () => {
    let currentId = "";
    const scrollPosition = window.scrollY + 120; // Offset for sticky navbar
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        currentId = section.getAttribute("id");
      }
    });
    
    navLinks.forEach(link => {
      link.classList.remove("active");
      const href = link.getAttribute("href");
      if (href === `#${currentId}` || (currentId === "hero" && href === "#")) {
        link.classList.add("active");
      }
    });
  });
}

// 5. Food Menu Filter
function setupMenuFiltering() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const foodItems = document.querySelectorAll(".food-item-col");
  
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      // Remove active from all buttons
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      
      const filterValue = btn.getAttribute("data-filter");
      
      foodItems.forEach(item => {
        if (filterValue === "all") {
          item.style.display = "block";
          setTimeout(() => { item.style.opacity = "1"; item.style.transform = "scale(1)"; }, 50);
        } else {
          const categories = item.getAttribute("data-category").split(" ");
          if (categories.includes(filterValue)) {
            item.style.display = "block";
            setTimeout(() => { item.style.opacity = "1"; item.style.transform = "scale(1)"; }, 50);
          } else {
            item.style.opacity = "0";
            item.style.transform = "scale(0.8)";
            setTimeout(() => { item.style.display = "none"; }, 300);
          }
        }
      });
    });
  });
}

// 6. Food Gallery Lightbox Modal
function setupGalleryLightbox() {
  const galleryItems = document.querySelectorAll(".gallery-item");
  const lightboxModal = document.getElementById("galleryLightboxModal");
  const lightboxImg = document.getElementById("lightboxImage");
  
  if (galleryItems.length > 0 && lightboxModal && lightboxImg) {
    const bsModal = new bootstrap.Modal(lightboxModal);
    
    galleryItems.forEach(item => {
      item.addEventListener("click", () => {
        const imgSrc = item.querySelector("img").getAttribute("src");
        const altText = item.querySelector("img").getAttribute("alt");
        lightboxImg.setAttribute("src", imgSrc);
        lightboxImg.setAttribute("alt", altText);
        bsModal.show();
      });
    });
  }
}

// 7. Contact/Order Form Validation & WhatsApp Order Summary
// ─────────────────────────────────────────────────────────────────────────
//  HOW THE ORDER REACHES YOUR WHATSAPP:
//
//  METHOD A (always works — zero setup):
//    Customer's WhatsApp opens pre-filled with the full order summary.
//    They tap Send → you receive the message instantly.
//
//  METHOD B (auto-notify YOU silently — free, optional):
//    CallMeBot API pings your number automatically without customer action.
//    Setup (one time only):
//      1. Save +34 644 59 74 79 as "CallMeBot" in your phone contacts.
//      2. WhatsApp that number: "I allow callmebot to send me messages"
//      3. You get an apikey back. Paste it in CALLMEBOT_APIKEY below.
// ─────────────────────────────────────────────────────────────────────────
const CALLMEBOT_APIKEY = ""; // ← paste CallMeBot apikey here to enable silent auto-notify

function generateOrderId() {
  const now = new Date();
  const pad = n => String(n).padStart(2, "0");
  return `FK-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${Math.floor(1000 + Math.random() * 9000)}`;
}

function buildOrderSummaryMessage(fields) {
  const { orderId, name, phone, orderType, people, date, message, submittedAt } = fields;
  return (
`🍛 *NEW ORDER — FIVE KITCHENS*
━━━━━━━━━━━━━━━━━━━━━
📋 *Order ID:* ${orderId}
🕐 *Submitted:* ${submittedAt}
━━━━━━━━━━━━━━━━━━━━━
👤 *Customer Name:* ${name}
📞 *Phone Number:* ${phone}
🍽️ *Order Type:* ${orderType}
👥 *Number of People:* ${people}
📅 *Preferred Date:* ${date}
━━━━━━━━━━━━━━━━━━━━━
💬 *Special Requirements:*
${message || "None specified"}
━━━━━━━━━━━━━━━━━━━━━
✅ Please confirm & reply to the customer.
📍 Five Kitchens — Johar Town, PIA Society, Lahore`
  );
}

async function sendCallMeBotNotify(summary) {
  if (!CALLMEBOT_APIKEY) return false;
  try {
    const cleanPhone = WHATSAPP_NUMBER.replace(/[^\d+]/g, ""); // Ensure only digits/plus
    const url = `https://api.callmebot.com/whatsapp.php?phone=${cleanPhone}&text=${encodeURIComponent(summary)}&apikey=${CALLMEBOT_APIKEY}`;
    await fetch(url, { mode: "no-cors" });
    return true;
  } catch (err) {
    console.warn("CallMeBot notify failed:", err.message);
    return false;
  }
}

function setupFormValidationAndSubmission() {
  const form = document.getElementById("orderForm");
  const successAlert = document.getElementById("orderSuccessAlert");

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      e.stopPropagation();
      form.classList.add("was-validated");
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.innerHTML : "Send Order Request";

    // Set loading state on button
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Sending Order Request...`;
    }

    // Collect all values
    const name      = document.getElementById("formName").value.trim();
    const phone     = document.getElementById("formPhone").value.trim();
    const orderType = document.getElementById("formOrderType").value;
    const people    = document.getElementById("formPeople").value.trim();
    const date      = document.getElementById("formDate").value;
    const message   = document.getElementById("formMessage").value.trim();
    const orderId   = generateOrderId();

    // Timestamp in Pakistan Standard Time
    const submittedAt = new Date().toLocaleString("en-PK", {
      timeZone: "Asia/Karachi",
      day:    "2-digit",
      month:  "short",
      year:   "numeric",
      hour:   "2-digit",
      minute: "2-digit"
    });

    const fields  = { orderId, name, phone, orderType, people, date, message, submittedAt };
    const summary = buildOrderSummaryMessage(fields);

    let sentSilently = false;
    if (CALLMEBOT_APIKEY) {
      sentSilently = await sendCallMeBotNotify(summary);
    }

    if (sentSilently) {
      // ── SILENT MODE ──
      // CallMeBot sent the message in the background. No popup opens.
      if (successAlert) {
        successAlert.innerHTML = `
          <i class="bi bi-check-circle-fill me-2"></i>
          <strong>Order #${orderId} Sent Successfully!</strong><br>
          Your request was sent directly to Five Kitchens. We will message you on WhatsApp to confirm details shortly.`;
        successAlert.className = "alert alert-success mb-4"; // Ensure it is success colored
        successAlert.classList.remove("d-none");
        successAlert.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      if (submitBtn) {
        submitBtn.innerHTML = `<i class="bi bi-check-lg me-2"></i>✓ Sent for Order!`;
        submitBtn.classList.remove("btn-premium-primary");
        submitBtn.classList.add("btn-success");
      }

      form.reset();
      form.classList.remove("was-validated");

      // Reset button state after 5 seconds
      setTimeout(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnText;
          submitBtn.classList.remove("btn-success");
          submitBtn.classList.add("btn-premium-primary");
        }
      }, 5000);

    } else {
      // ── POPUP FALLBACK MODE ──
      // CallMeBot is not configured. Open WhatsApp with pre-filled message.
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summary)}`;

      if (successAlert) {
        successAlert.innerHTML = `
          <i class="bi bi-check-circle-fill me-2"></i>
          <strong>Order #${orderId} Prepared!</strong><br>
          WhatsApp is opening now to send your order details directly to Five Kitchens.`;
        successAlert.className = "alert alert-success mb-4";
        successAlert.classList.remove("d-none");
        successAlert.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      if (submitBtn) {
        submitBtn.innerHTML = `<i class="bi bi-whatsapp me-2"></i>Opening WhatsApp...`;
      }

      form.reset();
      form.classList.remove("was-validated");

      // Open WhatsApp after brief delay
      setTimeout(() => {
        window.open(waUrl, "_blank");
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnText;
        }
      }, 1600);
    }
  });
}


// 8. Back To Top Action

function setupBackToTop() {
  const backToTopBtn = document.getElementById("backToTopBtn");
  if (backToTopBtn) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 400) {
        backToTopBtn.classList.add("show");
      } else {
        backToTopBtn.classList.remove("show");
      }
    });
    
    backToTopBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

// 9. Scroll Reveal Animations (Simple Lightweight Observer)
function setupScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal-on-scroll");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate-fade-in-up");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    
    revealElements.forEach(el => observer.observe(el));
  } else {
    // Fallback if observer is not supported
    revealElements.forEach(el => el.classList.add("animate-fade-in-up"));
  }
}

// 10. Translation Dictionary & Switcher Logic
const TRANSLATIONS = {
  en: {
    // Navbar
    "nav_home": "Home",
    "nav_menu": "Menu",
    "nav_services": "Services",
    "nav_gallery": "Gallery",
    "nav_about": "About",
    "nav_contact": "Contact",
    
    // Hero
    "hero_badge": "Serving Lahore • Fresh • Hygienic • Homemade",
    "hero_title": "Fresh Desi Food.<br><span>Made for Every Gathering.</span>",
    "hero_desc": "Homemade-style Pakistani food prepared fresh for offices, hostels, events, gatherings and bulk orders across Lahore.",
    "btn_explore": "Explore Our Menu",
    
    // Why Us
    "why_subtitle": "Why Us",
    "why_title": "Why Choose Five Kitchens?",
    "why_card1_title": "Freshly Prepared",
    "why_card1_desc": "Meals prepared fresh for every order, served piping hot.",
    "why_card2_title": "Hygienic",
    "why_card2_desc": "Clean preparation and careful food handling processes.",
    "why_card3_title": "Bulk Friendly",
    "why_card3_desc": "Perfect portions and pricing for massive family & corporate orders.",
    "why_card4_title": "Lahore Delivery",
    "why_card4_desc": "Serving delicious home-cooked meals across all major sectors of Lahore.",
    
    // Services
    "services_subtitle": "What We Offer",
    "services_title": "Our Food Services",
    "service1_title": "Office Meals",
    "service1_desc": "Reliable, daily or weekly customized Desi meals for offices, tech rooms, startup teams and corporate environments.",
    "service2_title": "Hostel Meals",
    "service2_desc": "Affordable and highly filling home-style meals for students, hostel communities, and long-term accommodation residents.",
    "service3_title": "Event Catering",
    "service3_desc": "Fresh, delicious, and traditional Pakistani cuisines prepared for weddings, birthdays, gatherings, and custom milestones.",
    "service4_title": "Bulk Orders",
    "service4_desc": "Large quantity boxes or serving dishes of biryani, karahis, and sweet dishes prepared dynamically to match your exact requests.",
    
    // Menu Section
    "menu_subtitle": "Best Sellers",
    "menu_title": "Popular From Our Kitchen",
    "btn_filter_all": "All Items",
    "btn_filter_rice": "Rice Cuisines",
    "btn_filter_curry": "Traditional Curries",
    "btn_filter_daal": "Daal & Pulses",
    "btn_filter_veg": "Vegetarian",
    "btn_filter_specials": "Catering Specials",
    "btn_view_menu": "<i class=\"bi bi-file-earmark-arrow-down me-2\"></i> View & Download Full Menu Card",
    
    // Food Cards
    "food1_title": "Chicken Biryani",
    "food1_desc": "Aromatic long grain basmati rice layered with cooked chicken, spices, and fresh mint.",
    "food1_price": "Starting from Rs. 280",
    "food2_title": "Chicken Karahi",
    "food2_desc": "Tender chicken cooked with tomatoes, green chilies, ginger, and freshly ground spices in a wok.",
    "food2_price": "Price on request",
    "food3_title": "Chicken Qorma",
    "food3_desc": "A rich Mughlai style curry cooked with fried onions, yogurt, almonds, and aromatic spices.",
    "food3_price": "Price on request",
    "food4_title": "Special Daal Mash",
    "food4_desc": "Buttery, fried white lentils topped with crispy onions, fresh coriander, and julienne ginger.",
    "food4_price": "Starting from Rs. 160",
    "food5_title": "Mixed Sabzi",
    "food5_desc": "A seasonal mixture of fresh peas, carrots, potatoes, and spices sauteed in home-style ghee.",
    "food5_price": "Starting from Rs. 150",
    "food6_title": "Premium Matar Pulao",
    "food6_desc": "Fragrant basmati rice cooked to perfection with sweet peas and aromatic garam masala spices.",
    "food6_price": "Starting from Rs. 200",
    "btn_order_now": "Order Now",
    "btn_inquire_price": "Inquire Price",
    
    // Bulk Order CTA
    "bulk_subtitle": "Large Quantities Made Easy",
    "bulk_title": "Planning a Large Order?",
    "bulk_desc": "From office lunches to grand family gatherings, we prepare fresh home-style Desi food according to your quantity, budget, and custom menu requirements.",
    "btn_bulk_quote": "Get a Bulk Quote",
    "btn_wa_us": "<i class=\"bi bi-whatsapp\"></i> WhatsApp Us",
    
    // How it works
    "how_subtitle": "Our Process",
    "how_title": "How It Works",
    "step1_title": "Choose Your Food",
    "step1_desc": "Select from our variety of authentic biryanis, curries, and vegetarian options.",
    "step2_title": "Tell Us Your Quantity",
    "step2_desc": "Let us know the number of people, preferred dishes, and your delivery date.",
    "step3_title": "Confirm Your Order",
    "step3_desc": "Align menu details, timing details, and settle the order confirmation securely.",
    "step4_title": "Enjoy Fresh Food",
    "step4_desc": "Receive fresh, hot, and hygienic Desi food at your doorstep in Lahore.",
    
    // Gallery
    "gallery_subtitle": "Real Creations",
    "gallery_title": "Made Fresh. Served With Love.",
    
    // Office Meals
    "office_subtitle": "Corporate Plans",
    "office_title": "Office Meals Made Simple",
    "office_desc": "Keep your team energized and well-fed with fresh, budget-friendly, home-cooked Desi lunches delivered daily to your workplace.",
    "office_li1": "<i class=\"bi bi-patch-check-fill text-maroon me-2\"></i> Discounted bulk pricing metrics for companies",
    "office_li2": "<i class=\"bi bi-patch-check-fill text-maroon me-2\"></i> Custom-scheduled weekly and monthly meal rotations",
    "office_li3": "<i class=\"bi bi-patch-check-fill text-maroon me-2\"></i> Strictly fresh ingredients and low-oil options",
    "office_li4": "<i class=\"bi bi-patch-check-fill text-maroon me-2\"></i> Easy adjustment of quantity counts on 24hr notice",
    "office_li5": "<i class=\"bi bi-patch-check-fill text-maroon me-2\"></i> Reliable, on-time delivery across Lahore's business hubs",
    "btn_office_plan": "Request Office Meal Plan",
    
    // Hostel Meals
    "hostel_subtitle": "Student Friendly",
    "hostel_title": "Affordable Meals for Hostels",
    "hostel_desc": "Nutritious, high-portion, and budget-friendly Desi meals catering specifically to hostel residents, student communities, and groups away from home.",
    "hostel_desc2": "We understand the craving for home-cooked food. Our recipes are designed to taste exactly like mother's cooking, using healthy oils and fresh ingredients while keeping pricing fully affordable for student budgets.",
    "btn_hostel_plan": "Ask About Hostel Plans",
    
    // Reviews
    "review_subtitle": "Testimonials",
    "review_title": "What Our Customers Say",
    "review1_quote": "\"We ordered Chicken Biryani for our corporate event of 120 people in Gulberg. The food arrived perfectly hot, and the taste was exceptionally clean and home-like. Highly recommended!\"",
    "review1_author": "Hamza Malik",
    "review1_role": "HR Lead, DevTech Solutions",
    "review2_quote": "\"Finding affordable and hygienic food in Lahore hostels is tough. Five Kitchens has been sending daily meals to our hostel block. The food quality has been consistent and delicious.\"",
    "review2_author": "Zainab Raza",
    "review2_role": "LUMS Student, Hostel Block C Coordinator",
    "review3_quote": "\"Five Kitchens managed all the curry and rice items for our family gather of 50 people. Every guest praised the taste, especially the Chicken Karahi. Outstanding catering team!\"",
    "review3_author": "Ayesha Bibi",
    "review3_role": "Home Organizer, DHA Phase 5",
    
    // FAQ
    "faq_subtitle": "FAQ",
    "faq_title": "Frequently Asked Questions",
    "faq1_q": "Do you deliver across Lahore?",
    "faq1_a": "Yes, we deliver bulk catering orders, office meals, and hostel meals to almost all major locations in Lahore, including Gulberg, DHA, Johar Town, Model Town, Barkat Market, and Iqbal Town.",
    "faq2_q": "What is the minimum bulk order?",
    "faq2_a": "For bulk orders, our minimum portion size is generally 15-20 people depending on the specific items selected. Feel free to message us to check customized menus.",
    "faq3_q": "Do you provide office meal plans?",
    "faq3_a": "Yes! We provide customizable weekly and monthly contract plans for office teams, featuring rotating Desi menus with fresh ingredients.",
    "faq4_q": "Can I customize the menu?",
    "faq4_a": "Absolutely. We can adapt spice levels, oil amounts, and specific item options to align with corporate diet guidelines or specific gathering profiles.",
    "faq5_q": "How early should I place a catering order?",
    "faq5_a": "For large catering orders or gathering events, we recommend booking at least 2 to 3 days in advance so we can procure fresh ingredients and arrange transport logistics.",
    "faq6_q": "Do you provide food for events?",
    "faq6_a": "Yes, we provide premium buffet setups or boxed meals for family get-togethers, small events, parties, and corporate lunches.",
    "faq7_q": "How can I place an order?",
    "faq7_a": "You can fill out the contact form below, click any \"Order on WhatsApp\" button, or contact us directly at our phone number. We will confirm the price quote and timing instantly.",
    
    // Contact Form
    "contact_subtitle": "Place Your Order",
    "contact_title": "Let's Plan Your Order",
    "contact_info_title": "Get in Touch",
    "contact_info_desc": "Have a question or want a customized quote? Feel free to contact us on social networks or visit our booking lines.",
    "contact_loc_title": "Our Location",
    "contact_loc_desc": "Johar Town, PIA Society, Lahore, Pakistan",
    "contact_phone_title": "Phone Number",
    "contact_insta_title": "Instagram",
    "contact_wa_title": "WhatsApp Fastline",
    "contact_form_title": "Order Request Form",
    "contact_label_name": "Name",
    "contact_label_phone": "Phone Number",
    "contact_label_ordertype": "Order Type",
    "contact_label_people": "Number of People",
    "contact_label_date": "Preferred Date",
    "contact_label_msg": "Message / Custom Requirements",
    "contact_btn_submit": "Send Order Request",
    
    // Footer
    "footer_desc": "Fresh Desi Food • Bulk Orders • Lahore<br>Providing high-quality home-cooked traditional cuisines and scheduled lunch box deliveries to students and corporate clients.",
    "footer_links_title": "Quick Links",
    "footer_support_title": "Support & Policies",
    "footer_policy1": "Privacy Policy",
    "footer_policy2": "Terms & Conditions",
    "footer_policy3": "Lahore Delivery Map",
    "footer_policy4": "Bulk Discounts",
    "footer_copy": "© 2026 Five Kitchens. All Rights Reserved. Designed for premium catering in Lahore, PK."
  },
  ur: {
    // Navbar
    "nav_home": "ہوم",
    "nav_menu": "مینو",
    "nav_services": "سروسز",
    "nav_gallery": "گیلری",
    "nav_about": "ہمارے بارے میں",
    "nav_contact": "رابطہ کریں",
    
    // Hero
    "hero_badge": "لاہور میں خدمات • تازہ • حفظان صحت کے مطابق • گھر جیسا کھانا",
    "hero_title": "تازہ دیسی کھانا۔<br><span>ہر تقریب کے لیے تیار کردہ۔</span>",
    "hero_desc": "لاہور بھر میں دفاتر، ہاسٹلز، تقریبات اور ہول سیل آرڈرز کے لیے تازہ تیار کردہ گھر کے اسٹائل کا پاکستانی کھانا۔",
    "btn_explore": "ہمارا مینو دیکھیں",
    
    // Why Us
    "why_subtitle": "ہم کیوں؟",
    "why_title": "فائیو کچنز کا انتخاب کیوں کریں؟",
    "why_card1_title": "تازہ تیار کردہ",
    "why_card1_desc": "ہر آرڈر کے لیے تازہ کھانا تیار کیا جاتا ہے اور گرم گرم پیش کیا جاتا ہے۔",
    "why_card2_title": "حفظان صحت کے مطابق",
    "why_card2_desc": "کھانے کی تیاری اور ہینڈلنگ کے دوران صفائی ستحرائی کا خاص خیال رکھا جاتا ہے۔",
    "why_card3_title": "بلک فرینڈلی",
    "why_card3_desc": "بڑی فیملیز اور کارپوریٹ آرڈرز کے لیے بہترین مقدار اور قیمتیں۔",
    "why_card4_title": "لاہور میں ڈلیوری",
    "why_card4_desc": "لاہور کے تمام بڑے علاقوں میں مزیدار گھر کے کھانے فراہم کرنا۔",
    
    // Services
    "services_subtitle": "ہم کیا پیش کرتے ہیں",
    "services_title": "ہماری فوڈ سروسز",
    "service1_title": "دفاتر کے کھانے",
    "service1_desc": "دفاتر، ٹیموں اور کام کی جگہوں کے لیے روزانہ یا ہفتہ وار دیسی کھانا۔",
    "service2_title": "ہاسٹل کے کھانے",
    "service2_desc": "طلباء اور ہاسٹل میں رہنے والوں کے لیے سستا اور پیٹ بھرنے والا کھانا۔",
    "service3_title": "تقریبات کی کیٹرنگ",
    "service3_desc": "شادیوں، سالگرہ اور دیگر فیملی تقریبات کے لیے لذیذ روایتی پاکستانی کھانے۔",
    "service4_title": "بلک آرڈرز",
    "service4_desc": "آپ کی ضرورت کے مطابق بڑی مقدار میں بریانی، کڑاہی اور دیگر پکوان۔",
    
    // Menu Section
    "menu_subtitle": "بہترین پکوان",
    "menu_title": "ہمارے کچن سے مقبول پکوان",
    "btn_filter_all": "تمام پکوان",
    "btn_filter_rice": "چاول کے پکوان",
    "btn_filter_curry": "روایتی سالن",
    "btn_filter_daal": "دالیں",
    "btn_filter_veg": "سبزیاں",
    "btn_filter_specials": "خاص پکوان",
    "btn_view_menu": "<i class=\"bi bi-file-earmark-arrow-down me-2\"></i> مکمل مینو کارڈ دیکھیں اور ڈاؤن لوڈ کریں",
    
    // Food Cards
    "food1_title": "چکن بریانی",
    "food1_desc": "عمدہ باسمتی چاول، لذیذ چکن، دیسی مصالحوں اور پودینے کی خوشبو سے تیار کردہ۔",
    "food1_price": "Rs. 280 سے شروع",
    "food2_title": "چکن کڑاہی",
    "food2_desc": "ٹماٹر، ہری مرچ، ادرک اور تازہ مصالحوں کے ساتھ کڑاہی میں تیار کردہ چکن۔",
    "food2_price": "طلب کرنے پر قیمت",
    "food3_title": "چکن قورمہ",
    "food3_desc": "تلی ہوئی پیاز، دہی، بادام اور خوشبودار مصالحوں سے تیار کردہ شاہی سالن۔",
    "food3_price": "طلب کرنے پر قیمت",
    "food4_title": "خاص دال ماش",
    "food4_desc": "مکھن، ہری مرچ، پیاز کے تڑکے اور ادرک سے سجی ہوئی فرائی دال ماش۔",
    "food4_price": "Rs. 160 سے شروع",
    "food5_title": "مکس سبزی",
    "food5_desc": "مٹر، گاجر، آلو اور مصالحوں کے ساتھ دیسی گھی میں تیار کردہ سبزی۔",
    "food5_price": "Rs. 150 سے شروع",
    "food6_title": "پریمیم مٹر پلاؤ",
    "food6_desc": "خوشبودار باسمتی چاول، مٹر اور گرم مصالحے سے تیار کردہ پلاؤ۔",
    "food6_price": "Rs. 200 سے شروع",
    "btn_order_now": "آرڈر کریں",
    "btn_inquire_price": "قیمت معلوم کریں",
    
    // Bulk Order CTA
    "bulk_subtitle": "بڑی مقدار میں آرڈر اب آسان",
    "bulk_title": "بڑے آرڈر کی منصوبہ بندی کر رہے ہیں؟",
    "bulk_desc": "دفتر کے لنچ سے لے کر خاندانی تقریبات تک، ہم آپ کے بجٹ اور مینو کے مطابق تازہ دیسی کھانا تیار کرتے ہیں۔",
    "btn_bulk_quote": "قیمت معلوم کریں",
    "btn_wa_us": "<i class=\"bi bi-whatsapp\"></i> واٹس ایپ کریں",
    
    // How it works
    "how_subtitle": "ہمارا طریقہ کار",
    "how_title": "یہ کیسے کام کرتا ہے",
    "step1_title": "کھانا منتخب کریں",
    "step1_desc": "ہماری بریانی، سالن اور سبزیوں کی اقسام میں سے پسندیدہ کھانا چنیں۔",
    "step2_title": "مقدار بتائیں",
    "step2_desc": "افراد کی تعداد، پسندیدہ مینو اور ڈلیوری کی تاریخ منتخب کریں۔",
    "step3_title": "آرڈر کنفرم کریں",
    "step3_desc": "مینو کی تفصیلات، وقت اور ادائیگی کی تصدیق کریں۔",
    "step4_title": "کھانے سے لطف اندوز ہوں",
    "step4_desc": "لاہور میں اپنے دروازے پر تازہ، گرم اور صاف دیسی کھانا وصول کریں۔",
    
    // Gallery
    "gallery_subtitle": "ہماری تیاریاں",
    "gallery_title": "تازہ تیار کردہ۔ محبت سے پیش کردہ۔",
    
    // Office Meals
    "office_subtitle": "کارپوریٹ پلانز",
    "office_title": "دفاتر کے کھانے اب بالکل آسان",
    "office_desc": "اپنی ٹیم کو روزانہ کی بنیاد پر تازہ، سستے اور گھر جیسے دیسی لنچ فراہم کر کے متحرک رکھیں۔",
    "office_li1": "<i class=\"bi bi-patch-check-fill text-maroon me-2\"></i> کمپنیوں کے لیے خصوصی ڈسکاؤنٹ ریٹس",
    "office_li2": "<i class=\"bi bi-patch-check-fill text-maroon me-2\"></i> ہفتہ وار اور ماہانہ بنیاد پر تبدیل ہونے والا مینو",
    "office_li3": "<i class=\"bi bi-patch-check-fill text-maroon me-2\"></i> صرف تازہ اجزاء اور کم تیل کا استعمال",
    "office_li4": "<i class=\"bi bi-patch-check-fill text-maroon me-2\"></i> آرڈر کی مقدار میں 24 گھنٹے پہلے تبدیلی کی سہولت",
    "office_li5": "<i class=\"bi bi-patch-check-fill text-maroon me-2\"></i> لاہور کے تمام کاروباری مراکز میں بروقت ڈلیوری",
    "btn_office_plan": "آفس میل پلان کی درخواست کریں",
    
    // Hostel Meals
    "hostel_subtitle": "طلباء کے لیے آسان",
    "hostel_title": "ہاسٹل کے سستے کھانے",
    "hostel_desc": "ہاسٹل اور طلباء کے لیے غذائیت سے بھرپور، زیادہ مقدار اور سستے دیسی کھانے۔",
    "hostel_desc2": "ہم گھر کے کھانے کی خواہش کو سمجھتے ہیں۔ ہمارے کھانے ماں کے ہاتھ کے ذائقے جیسے ہیں، جو سستے داموں دستیاب ہیں۔",
    "btn_hostel_plan": "ہاسٹل پلانز کے بارے میں پوچھیں",
    
    // Reviews
    "review_subtitle": "رائے",
    "review_title": "ہمارے گاہک کیا کہتے ہیں",
    "review1_quote": "\"ہم نے گلبرگ میں 120 لوگوں کی کارپوریٹ تقریب کے لیے چکن بریانی کا آرڈر دیا۔ کھانا بالکل گرم پہنچا اور ذائقہ بہت ہی عمدہ اور گھر جیسا تھا۔ انتہائی تجویز کردہ!\"",
    "review1_author": "حمزہ ملک",
    "review1_role": "ایچ آر ہیڈ، ڈیو ٹیک سلوشنز",
    "review2_quote": "\"لاہور کے ہاسٹلز میں صاف ستھرا اور سستا کھانا ملنا مشکل ہے۔ فائیو کچنز ہمارے ہاسٹل بلاک کو روزانہ کھانا بھیج رہا ہے۔ معیار بہترین ہے۔\"",
    "review2_author": "زینب رضا",
    "review2_role": "لمز سٹوڈنٹ، ہاسٹل بلاک کوآرڈینیٹر",
    "review3_quote": "\"فائیو کچنز نے ہمارے 50 افراد کے خاندانی اجتماع کے لیے تمام سالن اور چاول تیار کیے۔ ہر مہمان نے ذائقے کی تعریف کی، خاص طور پر چکن کڑاہی کی۔ بہترین کیٹرنگ!\"",
    "review3_author": "عائشہ بی بی",
    "review3_role": "ہاؤس وائف، ڈی ایچ اے فیز 5",
    
    // FAQ
    "faq_subtitle": "سوالات",
    "faq_title": "عام طور پر پوچھے جانے والے سوالات",
    "faq1_q": "کیا آپ پورے لاہور میں ڈلیوری دیتے ہیں؟",
    "faq1_a": "جی ہاں، ہم لاہور کے تمام بڑے علاقوں بشمول گلبرگ، ڈی ایچ اے، جوهر ٹاؤن، ماڈل ٹاؤن، برکت مارکیٹ اور اقبال ٹاؤن میں بلک آرڈرز اور ہاسٹل/آفس کھانے فراہم کرتے ہیں۔",
    "faq2_q": "بلک آرڈر کی کم از کم مقدار کیا ہے؟",
    "faq2_a": "بلک آرڈر کے لیے کم از کم 15 سے 20 افراد کا کھانا لازمی ہے۔ تفصیلی مینو کے لیے آپ ہمیں واٹس ایپ پر پیغام بھیج سکتے ہیں۔",
    "faq3_q": "کیا آپ آفس میل پلان فراہم کرتے ہیں؟",
    "faq3_a": "جی ہاں! ہم دفاتر کے لیے ہفتہ وار اور ماہانہ پلانز فراہم کرتے ہیں جس میں روزانہ مختلف دیسی کھانے شامل ہوتے ہیں۔",
    "faq4_q": "کیا میں مینو کو تبدیل کروا سکتا ہوں؟",
    "faq4_a": "جی بالکل۔ ہم آپ کی ضرورت کے مطابق مصالحوں، تیل کی مقدار اور پکوانوں میں تبدیلی کر سکتے ہیں۔",
    "faq5_q": "کیٹرنگ کا آرڈر کتنے دن پہلے دینا چاہیے؟",
    "faq5_a": "بڑے آرڈرز یا خاندانی تقریبات کے لیے ہم کم از کم 2 سے 3 دن پہلے بکنگ کروانے کی تجویز دیتے ہیں تاکہ ہم تازہ اشیاء کا انتظام کر سکیں۔",
    "faq6_q": "کیا آپ تقریبات کے لیے کھانا فراہم کرتے ہیں؟",
    "faq6_a": "جی ہاں، ہم خاندانی اجتماعات، چھوٹی تقریبات، سالگرہ اور کارپوریٹ لنچ کے لیے بوفے یا باکس پیک کھانا فراہم کرتے ہیں۔",
    "faq7_q": "میں اپنا آرڈر کیسے بک کروا سکتا ہوں؟",
    "faq7_a": "آپ نیچے دیا گیا فارم بھر سکتے ہیں، کسی بھی \"واٹس ایپ\" بٹن پر کلک کر سکتے ہیں، یا براہ راست ہمارے فون نمبر پر رابطہ کر سکتے ہیں۔ ہم فوری جواب دیں گے۔",
    
    // Contact Form
    "contact_subtitle": "آرڈر بک کریں",
    "contact_title": "آئیں آپ کا آرڈر پلان کریں",
    "contact_info_title": "رابطہ فارم",
    "contact_info_desc": "کوئی سوال ہے یا مینو کی قیمت جاننا چاہتے ہیں؟ بلا جھجھک ہم سے رابطہ کریں۔",
    "contact_loc_title": "ہماری جگہ",
    "contact_loc_desc": "جوہر ٹاؤن، پی آئی اے سوسائٹی، لاہور، پاکستان",
    "contact_phone_title": "فون نمبر",
    "contact_insta_title": "انسٹاگرام",
    "contact_wa_title": "واٹس ایپ لائن",
    "contact_form_title": "آرڈر کی درخواست کا فارم",
    "contact_label_name": "نام",
    "contact_label_phone": "فون نمبر",
    "contact_label_ordertype": "آرڈر کی قسم",
    "contact_label_people": "افراد کی تعداد",
    "contact_label_date": "پسندیدہ تاریخ",
    "contact_label_msg": "پیغام / مینو کی تفصیلات",
    "contact_btn_submit": "درخواست بھیجیں",
    
    // Footer
    "footer_desc": "تازہ دیسی کھانا • بلک آرڈرز • لاہور<br>دفاتر، ہاسٹلز اور تقریبات کے لیے لذیذ گھر کا کھانا اور لنچ بکس فراہم کرنے والی سب سے قابل اعتماد سروس۔",
    "footer_links_title": "اہم لنکس",
    "footer_support_title": "مدد اور پالیسی",
    "footer_policy1": "رازداری کی پالیسی",
    "footer_policy2": "شرائط و ضوابط",
    "footer_policy3": "لاہور ڈلیوری نقشہ",
    "footer_policy4": "بلک ڈسکاؤنٹس",
    "footer_copy": "© 2026 فائیو کچنز۔ جملہ حقوق محفوظ ہیں۔ لاہور، پاکستان۔"
  }
};

function switchLanguage(lang) {
  const body = document.body;
  if (lang === "ur") {
    body.setAttribute("dir", "rtl");
  } else {
    body.removeAttribute("dir");
  }
  
  // Toggle switcher button active class
  const btnEn = document.getElementById("btnLangEn");
  const btnUr = document.getElementById("btnLangUr");
  if (btnEn && btnUr) {
    if (lang === "en") {
      btnEn.classList.add("active");
      btnUr.classList.remove("active");
    } else {
      btnUr.classList.add("active");
      btnEn.classList.remove("active");
    }
  }
  
  // Translate elements
  const elements = document.querySelectorAll("[data-translate]");
  elements.forEach(el => {
    const key = el.getAttribute("data-translate");
    if (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) {
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
        el.setAttribute("placeholder", TRANSLATIONS[lang][key]);
      } else {
        el.innerHTML = TRANSLATIONS[lang][key];
      }
    }
  });
  
  // Update select input placeholder option if any
  const orderTypeSelect = document.getElementById("formOrderType");
  if (orderTypeSelect) {
    const placeholderOpt = orderTypeSelect.options[0];
    if (lang === "ur") {
      placeholderOpt.text = "آرڈر کی قسم منتخب کریں";
    } else {
      placeholderOpt.text = "Select Order Type";
    }
  }

  // Save preference
  localStorage.setItem("selectedLanguage", lang);
}
