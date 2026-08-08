/**
 * FIVE KITCHENS - Product Database & Store Knowledge
 * ===================================================
 * HOW TO ADD A PRODUCT:
 *   1. Copy an existing object in the products array.
 *   2. Give it a unique id.
 *   3. Fill in the fields. Set price/discount to null if unknown.
 *   4. The AI will automatically use this data.
 *
 * HOW TO ADD A DISCOUNT:
 *   Set  discount: "10%"  and optionally  originalPrice: 350
 *   The AI will ONLY mention a discount if this field is non-null.
 *
 * HOW TO MARK UNAVAILABLE:
 *   Set  available: false
 *   The AI will NOT claim the item is available.
 */

// ─────────────────────────────────────────────────────────
//  STORE KNOWLEDGE  (edit this to update AI context)
// ─────────────────────────────────────────────────────────
const storeKnowledge = {
  businessName:   "Five Kitchens",
  tagline:        "Fresh Desi Food. Made for Every Gathering.",
  location:       "Johar Town, PIA Society, Lahore, Pakistan",
  businessType:   "Lahore-based Desi food and bulk catering business",
  cuisine:        "Pakistani and Desi food",
  deliveryArea:   "Lahore",
  orderingMethod: "WhatsApp",
  whatsapp:       "03714044965",
  whatsappLink:   "https://wa.link/bnn98e",
  instagram:      "https://www.instagram.com/fiveskitchens/",
  facebook:       "https://www.facebook.com/profile.php?id=61584205407138",
  services: [
    "Bulk food orders",
    "Office meals (daily / weekly / monthly plans)",
    "Hostel meals for students",
    "Event catering",
    "Family gatherings",
    "Corporate gatherings",
    "Food delivery within Lahore"
  ],
  operatingHours: "9:00 AM – 10:00 PM, 7 days a week",
  brandTone:      "Friendly, helpful, professional and warm",
  highlights: [
    "Freshly prepared for every order",
    "Hygienic preparation process",
    "Bulk-friendly portions and pricing",
    "Delivery available across Lahore"
  ]
};

// ─────────────────────────────────────────────────────────
//  PRODUCT DATABASE  (add / edit products here freely)
// ─────────────────────────────────────────────────────────
const products = [
  {
    id:           "biryani-001",
    name:         "Chicken Biryani",
    category:     "rice",
    description:  "Aromatic long grain basmati rice layered with cooked chicken, spices, and fresh mint. One of our top-selling dishes.",
    price:        "Starting from Rs. 280",
    originalPrice: null,
    discount:     null,
    servingInfo:  "Suitable for individual plates and bulk tray orders",
    ingredients:  ["Basmati rice", "Chicken", "Mint", "Aromatic spices"],
    tags:         ["popular", "bulk-friendly", "office-meal", "best-seller", "event-catering"],
    available:    true,
    bulkOrder:    true,
    image:        "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&q=80&w=600"
  },
  {
    id:           "karahi-001",
    name:         "Chicken Karahi",
    category:     "curry",
    description:  "Tender chicken cooked with tomatoes, green chilies, ginger, and freshly ground spices in a wok. A classic Pakistani dish.",
    price:        "Price on request",
    originalPrice: null,
    discount:     null,
    servingInfo:  "Available in small and large wok portions",
    ingredients:  ["Chicken", "Tomatoes", "Green chilies", "Ginger", "Spices"],
    tags:         ["popular", "spicy", "bulk-friendly", "event-catering"],
    available:    true,
    bulkOrder:    true,
    image:        "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&q=80&w=600"
  },
  {
    id:           "qorma-001",
    name:         "Chicken Qorma",
    category:     "curry",
    description:  "A rich Mughlai-style curry cooked with fried onions, yogurt, almonds, and aromatic spices. Ideal for weddings and formal gatherings.",
    price:        "Price on request",
    originalPrice: null,
    discount:     null,
    servingInfo:  "Recommended for events and family gatherings",
    ingredients:  ["Chicken", "Fried onions", "Yogurt", "Almonds", "Aromatic spices"],
    tags:         ["popular", "event-catering", "family-gathering", "bulk-friendly"],
    available:    true,
    bulkOrder:    true,
    image:        "https://images.unsplash.com/photo-1547825407-2d060104b7c8?auto=format&fit=crop&q=80&w=600"
  },
  {
    id:           "daal-001",
    name:         "Special Daal Mash",
    category:     "daal",
    description:  "Buttery, fried white lentils topped with crispy onions, fresh coriander, and julienne ginger. A traditional everyday Desi staple.",
    price:        "Starting from Rs. 160",
    originalPrice: null,
    discount:     null,
    servingInfo:  "Great side dish with roti or rice; suitable for hostel and office meal plans",
    ingredients:  ["White lentils (Mash daal)", "Onions", "Coriander", "Ginger", "Ghee"],
    tags:         ["vegetarian", "hostel-meal", "office-meal", "bulk-friendly", "daal"],
    available:    true,
    bulkOrder:    true,
    image:        "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&q=80&w=600"
  },
  {
    id:           "sabzi-001",
    name:         "Mixed Sabzi",
    category:     "veg",
    description:  "A seasonal mixture of fresh peas, carrots, potatoes, and spices sauteed in home-style ghee.",
    price:        "Starting from Rs. 150",
    originalPrice: null,
    discount:     null,
    servingInfo:  "Vegetarian-friendly; ideal for hostel or office meal rotation",
    ingredients:  ["Peas", "Carrots", "Potatoes", "Ghee", "Spices"],
    tags:         ["vegetarian", "hostel-meal", "office-meal", "bulk-friendly"],
    available:    true,
    bulkOrder:    true,
    image:        "https://images.unsplash.com/photo-1601356616077-695728ecf769?auto=format&fit=crop&q=80&w=600"
  },
  {
    id:           "pulao-001",
    name:         "Premium Matar Pulao",
    category:     "rice",
    description:  "Fragrant basmati rice cooked to perfection with sweet peas and aromatic garam masala spices.",
    price:        "Starting from Rs. 200",
    originalPrice: null,
    discount:     null,
    servingInfo:  "Excellent pairing with any curry; suitable for bulk orders",
    ingredients:  ["Basmati rice", "Green peas", "Garam masala", "Onions"],
    tags:         ["vegetarian", "bulk-friendly", "office-meal", "hostel-meal"],
    available:    true,
    bulkOrder:    true,
    image:        "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&q=80&w=600"
  }
];
