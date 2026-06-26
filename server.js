const express = require("express");
const bodyParser = require("body-parser");
const app = express();

app.use(express.static("."));
app.use(bodyParser.json());

// Store orders in memory (in production, use a database)
let orders = [];
let orderCounter = 1000;
let lastOrderType = null;

/* ----------------------------------------------------------------
   Full menu — kept in sync with the Menu page (page2.html)
   ---------------------------------------------------------------- */
const menuItems = {
    // PIZZAS
    margherita:            { name: "Pizza Margherita",     price: 12.99, emoji: "🍕", category: "pizza" },
    pepperoni:             { name: "Pepperoni Pizza",      price: 13.99, emoji: "🍕", category: "pizza" },
    veggie_pizza:          { name: "Veggie Pizza",         price: 11.99, emoji: "🍕", category: "pizza" },
    bbq_chicken_pizza:     { name: "BBQ Chicken Pizza",    price: 14.99, emoji: "🍕", category: "pizza" },
    meat_lovers_pizza:     { name: "Meat Lovers Pizza",    price: 15.99, emoji: "🍕", category: "pizza" },

    // BURGERS
    deluxe_burger:         { name: "Deluxe Burger",        price: 10.99, emoji: "🍔", category: "burger" },
    classic_cheeseburger:  { name: "Classic Cheeseburger", price: 8.99,  emoji: "🍔", category: "burger" },
    mushroom_burger:       { name: "Mushroom Burger",      price: 11.99, emoji: "🍔", category: "burger" },
    spicy_jalapeno_burger: { name: "Spicy Jalapeño Burger",price: 10.99, emoji: "🍔", category: "burger" },
    triple_burger:         { name: "Triple Burger",        price: 14.99, emoji: "🍔", category: "burger" },

    // NOODLES
    noodle_bowl:           { name: "Noodle Bowl",          price: 9.99,  emoji: "🍜", category: "noodle" },
    spicy_ramen:           { name: "Spicy Ramen",          price: 10.99, emoji: "🍜", category: "noodle" },
    pad_thai:              { name: "Pad Thai",             price: 10.49, emoji: "🍜", category: "noodle" },
    lo_mein:               { name: "Lo Mein",              price: 9.49,  emoji: "🍜", category: "noodle" },
    soba_noodles:          { name: "Soba Noodles",         price: 11.99, emoji: "🍜", category: "noodle" },

    // TACOS
    taco_combo:            { name: "Taco Combo",           price: 11.99, emoji: "🌮", category: "taco" },
    beef_tacos:            { name: "Beef Tacos",           price: 10.99, emoji: "🌮", category: "taco" },
    chicken_tacos:         { name: "Chicken Tacos",        price: 11.49, emoji: "🌮", category: "taco" },
    fish_tacos:            { name: "Fish Tacos",           price: 12.99, emoji: "🌮", category: "taco" },
    veggie_tacos:          { name: "Veggie Tacos",         price: 9.99,  emoji: "🌮", category: "taco" },

    // SALADS
    garden_salad:          { name: "Garden Salad",         price: 8.99,  emoji: "🥗", category: "salad" },
    caesar_salad:          { name: "Caesar Salad",         price: 9.99,  emoji: "🥗", category: "salad" },
    grilled_chicken_salad: { name: "Grilled Chicken Salad",price: 11.99, emoji: "🥗", category: "salad" },

    // DRINKS
    cold_beverage:         { name: "Cold Beverage",        price: 2.99,  emoji: "🥤", category: "drink" },
    fresh_juice:           { name: "Fresh Juice",          price: 3.99,  emoji: "🧃", category: "drink" },
    coffee:                { name: "Coffee",               price: 3.49,  emoji: "☕", category: "drink" },

    // DESSERTS
    chocolate_cake:        { name: "Chocolate Cake",       price: 5.99,  emoji: "🍰", category: "dessert" },
    cookies:               { name: "Cookies",              price: 4.99,  emoji: "🍪", category: "dessert" },
    ice_cream:             { name: "Ice Cream",            price: 4.49,  emoji: "🍦", category: "dessert" },

    // SIDES
    spicy_wings:           { name: "Spicy Wings",          price: 9.99,  emoji: "🍗", category: "side" },
    french_fries:          { name: "French Fries",         price: 3.99,  emoji: "🍟", category: "side" },
    onion_rings:           { name: "Onion Rings",          price: 4.99,  emoji: "🧅", category: "side" }
};

// Category metadata (display order, emoji, label, singular word for prompts)
const categories = {
    pizza:   { emoji: "🍕", label: "PIZZAS",   word: "pizza" },
    burger:  { emoji: "🍔", label: "BURGERS",  word: "burger" },
    noodle:  { emoji: "🍜", label: "NOODLES",  word: "noodle" },
    taco:    { emoji: "🌮", label: "TACOS",    word: "taco" },
    salad:   { emoji: "🥗", label: "SALADS",   word: "salad" },
    drink:   { emoji: "🥤", label: "DRINKS",   word: "drink" },
    dessert: { emoji: "🍰", label: "DESSERTS", word: "dessert" },
    side:    { emoji: "🍟", label: "SIDES",    word: "side" }
};

// Build category -> [itemKeys] from the menu, preserving insertion order
const categoryKeys = {};
Object.keys(categories).forEach(cat => { categoryKeys[cat] = []; });
Object.keys(menuItems).forEach(key => { categoryKeys[menuItems[key].category].push(key); });

// Aliases for matching a specific item by name (most specific first)
const itemAliases = [
    ["meat_lovers_pizza", ["meat lovers", "meat lover"]],
    ["bbq_chicken_pizza", ["bbq chicken", "bbq"]],
    ["veggie_pizza", ["veggie pizza"]],
    ["pepperoni", ["pepperoni"]],
    ["margherita", ["margherita", "margarita"]],
    ["classic_cheeseburger", ["classic cheeseburger", "cheeseburger"]],
    ["deluxe_burger", ["deluxe burger", "deluxe"]],
    ["mushroom_burger", ["mushroom"]],
    ["spicy_jalapeno_burger", ["jalape", "spicy jalapeno"]],
    ["triple_burger", ["triple"]],
    ["noodle_bowl", ["noodle bowl"]],
    ["spicy_ramen", ["ramen"]],
    ["pad_thai", ["pad thai"]],
    ["lo_mein", ["lo mein"]],
    ["soba_noodles", ["soba"]],
    ["taco_combo", ["taco combo"]],
    ["beef_tacos", ["beef taco", "beef"]],
    ["chicken_tacos", ["chicken taco"]],
    ["fish_tacos", ["fish taco", "fish"]],
    ["veggie_tacos", ["veggie taco"]],
    ["grilled_chicken_salad", ["grilled chicken"]],
    ["caesar_salad", ["caesar"]],
    ["garden_salad", ["garden salad", "garden"]],
    ["cold_beverage", ["cold beverage", "beverage", "soda", "cold drink"]],
    ["fresh_juice", ["fresh juice", "juice"]],
    ["coffee", ["coffee", "latte", "cappuccino", "espresso"]],
    ["chocolate_cake", ["chocolate cake", "chocolate", "cake"]],
    ["cookies", ["cookie"]],
    ["ice_cream", ["ice cream", "icecream"]],
    ["spicy_wings", ["wings", "wing"]],
    ["french_fries", ["french fries", "fries"]],
    ["onion_rings", ["onion ring", "onion"]]
];

// Words that map a message to a whole category (kept generic, no item names)
const categoryWords = {
    pizza:   ["pizza", "pizzas"],
    burger:  ["burger", "burgers"],
    noodle:  ["noodle", "noodles"],
    taco:    ["taco", "tacos"],
    salad:   ["salad", "salads"],
    drink:   ["drink", "drinks", "beverages"],
    dessert: ["dessert", "desserts", "sweet"],
    side:    ["side", "sides"]
};

const KEYCAPS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣"];

function normalizeMessage(text) {
    return (text || "")
        .toLowerCase()
        .trim()
        .replace(/[️⃣]/g, "")
        .replace(/[^a-z0-9\s]/g, "")
        .replace(/\s+/g, " ");
}

function matchItem(msg) {
    for (const [key, aliases] of itemAliases) {
        if (aliases.some(a => msg.includes(a))) return key;
    }
    return null;
}

function detectCategory(msg) {
    for (const cat in categoryWords) {
        if (categoryWords[cat].some(w => msg.includes(w))) return cat;
    }
    return null;
}

function optionsText(cat) {
    const c = categories[cat];
    let t = `${c.emoji} Which ${c.word} would you like?\n\n`;
    categoryKeys[cat].forEach((k, i) => {
        t += `${KEYCAPS[i]} ${menuItems[k].name} - $${menuItems[k].price.toFixed(2)}\n`;
    });
    t += `\nJust say the number or the item name!`;
    return t;
}

function fullMenuText() {
    let t = "🍽️ Our Menu:\n\n";
    Object.keys(categories).forEach(cat => {
        const c = categories[cat];
        t += `${c.emoji} ${c.label}:\n`;
        categoryKeys[cat].forEach(k => {
            t += `• ${menuItems[k].name} - $${menuItems[k].price.toFixed(2)}\n`;
        });
        t += "\n";
    });
    return t.trim();
}

function createOrder(itemKey) {
    const item = menuItems[itemKey];
    const orderID = orderCounter++;
    orders.push({
        id: orderID,
        item: item.name,
        price: item.price,
        timestamp: new Date(),
        status: "confirmed"
    });
    return `✅ Order Confirmed!\n${item.emoji} ${item.name}\n💰 Price: $${item.price.toFixed(2)}\n🎫 Order ID: #${orderID}\n⏱️ Delivery in 25-30 minutes`;
}

// Chatbot logic
app.post("/chat", (req, res) => {
    const msg = normalizeMessage(req.body.message);
    const contextType = (req.body.context && req.body.context.type) || lastOrderType;
    let reply;

    const itemKey = matchItem(msg);

    // 1) Direct item order ("order pepperoni", "garden salad", ...)
    if (itemKey) {
        reply = createOrder(itemKey);
        lastOrderType = null;
    }
    // 2) Numeric selection within the current category
    else if (/^[1-9]$/.test(msg)) {
        const keys = categoryKeys[contextType];
        const key = keys && keys[parseInt(msg, 10) - 1];
        if (key) {
            reply = createOrder(key);
            lastOrderType = null;
        } else {
            reply = "Please pick a category first — try 'order pizza', 'order burger', 'order salad', 'order dessert', and so on.";
        }
    }
    // 3) Tracking & order status
    else if (msg.includes("track") || (msg.includes("where") && msg.includes("order")) || (msg.includes("order") && msg.includes("status"))) {
        if (orders.length > 0) {
            const last = orders[orders.length - 1];
            reply = `🚚 Your Latest Order:\n${last.item}\n🎫 Order ID: #${last.id}\n✅ Status: ${last.status}\n⏱️ Estimated delivery: 25-30 minutes\n\nYour order is being prepared!`;
        } else {
            reply = "📭 You don't have any active orders. Would you like to place one?";
        }
    }
    else if (msg.includes("cancel")) {
        reply = orders.length > 0
            ? "❌ You can cancel within 5 minutes. Contact support or provide your Order ID. Last order ID: #" + orders[orders.length - 1].id
            : "No orders to cancel.";
    }
    // 4) Info intents (checked before category so 'pizza price' shows prices)
    else if (msg.includes("menu")) {
        reply = fullMenuText();
    }
    else if (msg.includes("price") || msg.includes("cost")) {
        reply = "💰 Menu Prices:\n\n" + fullMenuText().replace("🍽️ Our Menu:\n\n", "") + "\n\nDelivery: $2.99 (Free on $20+)";
    }
    else if (msg.includes("payment") || msg.includes("pay")) {
        reply = "💳 We accept:\n💳 Visa & Mastercard\n📱 PayPal\n📲 Digital Wallets\nAll payments are secure and instant!";
    }
    else if (msg.includes("delivery") || msg.includes("deliver")) {
        reply = "🚗 Delivery Info:\n⏱️ Standard: 25-30 minutes\n🚀 Rush: 15 minutes (+$5)\n🎁 Free delivery on $20+ orders\n📍 We deliver within 5km";
    }
    else if (msg.includes("time") || msg.includes("how long")) {
        reply = "⏱️ Delivery Times:\n📦 Standard: 25-30 minutes\n🚀 Rush: 15 minutes (+$5)\n\nOrders are usually ready in 10 minutes!";
    }
    else if (msg.includes("refund")) {
        reply = "🔄 Refund Policy:\n⏰ Processing: 3-5 working days\n💵 Full refund if dissatisfied\n📞 24/7 customer support";
    }
    else if (msg.includes("problem") || msg.includes("issue") || msg.includes("wrong")) {
        reply = "😞 Sorry to hear! I can help.\n📞 Call support: 1-800-FOOD\n📧 Email: support@foodhub.com\n🎁 We'll make it right!";
    }
    else if (msg.includes("late") || msg.includes("delay")) {
        reply = "⚠️ If delayed beyond 30 min:\n💰 20% refund\n🎁 Or $10 credit\nProvide Order ID for quick resolution!";
    }
    else if (msg.includes("vegetarian") || msg.includes("vegan")) {
        reply = "🥗 Vegetarian Options:\n🍕 Veggie Pizza\n🥗 Garden & Caesar Salad\n🌮 Veggie Tacos\n🍜 Noodle Bowl\nAll customizable!";
    }
    else if (msg.includes("loyalty") || msg.includes("reward") || msg.includes("points")) {
        reply = "🏆 FoodHub Rewards Program:\n⭐ Earn 1 point per $1 spent\n🎁 100 points = $10 discount\n💎 VIP members get 2x points\n🎉 Special birthday bonuses!";
    }
    else if (msg.includes("coupon") || msg.includes("promo") || msg.includes("discount")) {
        reply = "🎟️ Current Offers:\n🎉 NEW2026: 20% off first order\n🚚 RUSH15: 15% off rush delivery\n💰 SAVE10: $10 off orders over $50\n📱 Download app for exclusive deals!";
    }
    else if (msg.includes("rate") || msg.includes("review") || msg.includes("rating")) {
        reply = "⭐ We love feedback!\n📱 Rate your order after delivery\n✍️ Share your thoughts\n🎁 Bonus points for reviews!";
    }
    else if (msg.includes("about") || msg.includes("restaurant") || msg.includes("contact")) {
        reply = "🏪 FoodHub Restaurant:\n📍 123 Main St, Downtown\n📞 1-800-FOOD-HUB\n📧 info@foodhub.com\n🕒 Open: Mon-Sun 10am-11pm";
    }
    else if (msg.includes("special") || msg.includes("offer")) {
        reply = "🌟 Special Offers:\n🎂 Birthday Month: Extra 50 points\n👥 Refer a friend: Get $5 credit\n📦 Combo deals available\n🎊 Weekend specials!";
    }
    else if (msg.includes("account") || msg.includes("profile")) {
        reply = "👤 Account Features:\n📋 Order history\n🏠 Saved addresses\n💳 Payment methods\n⭐ Rewards";
    }
    else if (msg.includes("login") || msg.includes("sign up")) {
        reply = "🔐 Account:\nClick 'Login' in top right\nSign up is free!\n📧 Use email or phone";
    }
    // 5) Category browsing ("order pizza", "i want tacos", "salad", ...)
    else if (detectCategory(msg)) {
        const cat = detectCategory(msg);
        lastOrderType = cat;
        reply = optionsText(cat);
    }
    // 6) Greetings & help
    else if (msg.includes("hi") || msg.includes("hello") || msg.includes("hey")) {
        reply = "👋 Hello! Welcome to FoodHub!\nHow can I assist you today? Try 'order pizza' or 'show menu'.";
    }
    else if (msg.includes("thank")) {
        reply = "😊 You're welcome!\n🍕 Want to order something else?";
    }
    else if (msg.includes("help") || msg.includes("support")) {
        reply = "🆘 I Can Help You With:\n✅ 'Order pizza' - Place an order\n✅ 'Track order' - Check status\n✅ 'Menu' - See all items\n✅ 'Prices' - View pricing\n✅ 'Delivery' - Delivery info";
    }
    else if (msg.includes("order") || msg.includes("place")) {
        reply = "🍽️ Ready to order! What would you like? We have pizza, burgers, noodles, tacos, salads, drinks, desserts and sides.";
    }
    else {
        reply = "🤖 I can help you with:\n🍽️ Orders and menu items\n🚚 Track delivery status\n💳 Payments and pricing\n🏆 Rewards and loyalty\n🎟️ Coupons and offers\n📞 What do you need?";
    }

    res.json({ reply: reply });
});

// API endpoint to get orders (for dashboard)
app.get("/orders", (req, res) => {
    res.json(orders);
});

// API endpoint to get menu
app.get("/menu", (req, res) => {
    res.json(menuItems);
});

// Store contact messages in memory (in production, send an email / save to DB)
let contactMessages = [];

// API endpoint to receive contact form submissions
app.post("/contact", (req, res) => {
    const { name, email, subject, message } = req.body || {};
    if (!name || !email || !message) {
        return res.status(400).json({ ok: false, error: "Name, email and message are required." });
    }
    const entry = { name, email, subject: subject || "(no subject)", message, timestamp: new Date() };
    contactMessages.push(entry);
    console.log("📨 New contact message from " + name + " <" + email + ">");
    res.json({ ok: true, message: "Thanks! We'll be in touch shortly." });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("Server running on port " + PORT);
});
