let pendingOrderType = null;

/* ----------------------------------------------------------------
   Shared UI helpers (used across all pages)
   ---------------------------------------------------------------- */

// Append a chat bubble. `who` is "user" or "bot".
function addMessage(who, html) {
    let messages = document.getElementById("messages");
    if (!messages) return;
    let label = who === "user" ? "You" : "FoodHub";
    let bubble = document.createElement("div");
    bubble.className = "msg " + who;
    bubble.innerHTML = '<span class="who">' + label + "</span>" + html;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
}

// Lightweight toast notification (replaces blocking alert()).
function showToast(title, body, type) {
    let wrap = document.getElementById("toastWrap");
    if (!wrap) {
        wrap = document.createElement("div");
        wrap.id = "toastWrap";
        wrap.className = "toast-wrap";
        document.body.appendChild(wrap);
    }
    let toast = document.createElement("div");
    toast.className = "toast " + (type || "");
    toast.innerHTML = (title ? "<strong>" + title + "</strong>" : "") + (body || "");
    wrap.appendChild(toast);
    setTimeout(function () {
        toast.classList.add("hide");
        setTimeout(function () { toast.remove(); }, 300);
    }, 4500);
}

/* ----------------------------------------------------------------
   Local fallback bot — keeps the chatbot working even when the
   Node server is not running (e.g. opening the page as a file).
   The site tries the server first and only falls back to this.
   ---------------------------------------------------------------- */

const LOCAL_MENU = {
    margherita:            { name: "Pizza Margherita",     price: 12.99, emoji: "🍕", category: "pizza" },
    pepperoni:             { name: "Pepperoni Pizza",      price: 13.99, emoji: "🍕", category: "pizza" },
    veggie_pizza:          { name: "Veggie Pizza",         price: 11.99, emoji: "🍕", category: "pizza" },
    bbq_chicken_pizza:     { name: "BBQ Chicken Pizza",    price: 14.99, emoji: "🍕", category: "pizza" },
    meat_lovers_pizza:     { name: "Meat Lovers Pizza",    price: 15.99, emoji: "🍕", category: "pizza" },
    deluxe_burger:         { name: "Deluxe Burger",        price: 10.99, emoji: "🍔", category: "burger" },
    classic_cheeseburger:  { name: "Classic Cheeseburger", price: 8.99,  emoji: "🍔", category: "burger" },
    mushroom_burger:       { name: "Mushroom Burger",      price: 11.99, emoji: "🍔", category: "burger" },
    spicy_jalapeno_burger: { name: "Spicy Jalapeño Burger",price: 10.99, emoji: "🍔", category: "burger" },
    triple_burger:         { name: "Triple Burger",        price: 14.99, emoji: "🍔", category: "burger" },
    noodle_bowl:           { name: "Noodle Bowl",          price: 9.99,  emoji: "🍜", category: "noodle" },
    spicy_ramen:           { name: "Spicy Ramen",          price: 10.99, emoji: "🍜", category: "noodle" },
    pad_thai:              { name: "Pad Thai",             price: 10.49, emoji: "🍜", category: "noodle" },
    lo_mein:               { name: "Lo Mein",              price: 9.49,  emoji: "🍜", category: "noodle" },
    soba_noodles:          { name: "Soba Noodles",         price: 11.99, emoji: "🍜", category: "noodle" },
    taco_combo:            { name: "Taco Combo",           price: 11.99, emoji: "🌮", category: "taco" },
    beef_tacos:            { name: "Beef Tacos",           price: 10.99, emoji: "🌮", category: "taco" },
    chicken_tacos:         { name: "Chicken Tacos",        price: 11.49, emoji: "🌮", category: "taco" },
    fish_tacos:            { name: "Fish Tacos",           price: 12.99, emoji: "🌮", category: "taco" },
    veggie_tacos:          { name: "Veggie Tacos",         price: 9.99,  emoji: "🌮", category: "taco" },
    garden_salad:          { name: "Garden Salad",         price: 8.99,  emoji: "🥗", category: "salad" },
    caesar_salad:          { name: "Caesar Salad",         price: 9.99,  emoji: "🥗", category: "salad" },
    grilled_chicken_salad: { name: "Grilled Chicken Salad",price: 11.99, emoji: "🥗", category: "salad" },
    cold_beverage:         { name: "Cold Beverage",        price: 2.99,  emoji: "🥤", category: "drink" },
    fresh_juice:           { name: "Fresh Juice",          price: 3.99,  emoji: "🧃", category: "drink" },
    coffee:                { name: "Coffee",               price: 3.49,  emoji: "☕", category: "drink" },
    chocolate_cake:        { name: "Chocolate Cake",       price: 5.99,  emoji: "🍰", category: "dessert" },
    cookies:               { name: "Cookies",              price: 4.99,  emoji: "🍪", category: "dessert" },
    ice_cream:             { name: "Ice Cream",            price: 4.49,  emoji: "🍦", category: "dessert" },
    spicy_wings:           { name: "Spicy Wings",          price: 9.99,  emoji: "🍗", category: "side" },
    french_fries:          { name: "French Fries",         price: 3.99,  emoji: "🍟", category: "side" },
    onion_rings:           { name: "Onion Rings",          price: 4.99,  emoji: "🧅", category: "side" }
};

const LOCAL_CATEGORIES = {
    pizza:   { emoji: "🍕", label: "PIZZAS",   word: "pizza" },
    burger:  { emoji: "🍔", label: "BURGERS",  word: "burger" },
    noodle:  { emoji: "🍜", label: "NOODLES",  word: "noodle" },
    taco:    { emoji: "🌮", label: "TACOS",    word: "taco" },
    salad:   { emoji: "🥗", label: "SALADS",   word: "salad" },
    drink:   { emoji: "🥤", label: "DRINKS",   word: "drink" },
    dessert: { emoji: "🍰", label: "DESSERTS", word: "dessert" },
    side:    { emoji: "🍟", label: "SIDES",    word: "side" }
};

// Build category -> [keys] preserving menu order
const LOCAL_CATEGORY_KEYS = {};
Object.keys(LOCAL_CATEGORIES).forEach(cat => { LOCAL_CATEGORY_KEYS[cat] = []; });
Object.keys(LOCAL_MENU).forEach(key => { LOCAL_CATEGORY_KEYS[LOCAL_MENU[key].category].push(key); });

const LOCAL_ITEM_ALIASES = [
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

const LOCAL_CATEGORY_WORDS = {
    pizza:   ["pizza", "pizzas"],
    burger:  ["burger", "burgers"],
    noodle:  ["noodle", "noodles"],
    taco:    ["taco", "tacos"],
    salad:   ["salad", "salads"],
    drink:   ["drink", "drinks", "beverages"],
    dessert: ["dessert", "desserts", "sweet"],
    side:    ["side", "sides"]
};

const LOCAL_KEYCAPS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣"];

let lastLocalType = null;

function localNormalize(text) {
    return (text || "").toLowerCase().trim()
        .replace(/[️⃣]/g, "")
        .replace(/[^a-z0-9\s]/g, "")
        .replace(/\s+/g, " ");
}

// Shared with the client preprocessing in sendMessage()
function detectCategory(msg) {
    let n = localNormalize(msg);
    for (let cat in LOCAL_CATEGORY_WORDS) {
        if (LOCAL_CATEGORY_WORDS[cat].some(w => n.includes(w))) return cat;
    }
    return null;
}

function localMatchItem(msg) {
    for (let i = 0; i < LOCAL_ITEM_ALIASES.length; i++) {
        let key = LOCAL_ITEM_ALIASES[i][0];
        let aliases = LOCAL_ITEM_ALIASES[i][1];
        if (aliases.some(a => msg.includes(a))) return key;
    }
    return null;
}

function getLocalOrders() {
    try { return JSON.parse(localStorage.getItem("foodhub_orders") || "[]"); }
    catch (e) { return []; }
}

function localCreateOrder(key) {
    let item = LOCAL_MENU[key];
    let orders = getLocalOrders();
    let counter = parseInt(localStorage.getItem("foodhub_counter") || "1000", 10);
    let order = { id: counter, item: item.name, price: item.price, timestamp: new Date().toISOString(), status: "confirmed" };
    orders.push(order);
    localStorage.setItem("foodhub_orders", JSON.stringify(orders));
    localStorage.setItem("foodhub_counter", String(counter + 1));
    return `✅ Order Confirmed!\n${item.emoji} ${item.name}\n💰 Price: $${item.price.toFixed(2)}\n🎫 Order ID: #${order.id}\n⏱️ Delivery in 25-30 minutes`;
}

function localOptionsText(cat) {
    let c = LOCAL_CATEGORIES[cat];
    let t = `${c.emoji} Which ${c.word} would you like?\n\n`;
    LOCAL_CATEGORY_KEYS[cat].forEach((k, i) => {
        t += `${LOCAL_KEYCAPS[i]} ${LOCAL_MENU[k].name} - $${LOCAL_MENU[k].price.toFixed(2)}\n`;
    });
    t += `\nJust say the number or the item name!`;
    return t;
}

function localFullMenuText() {
    let t = "🍽️ Our Menu:\n\n";
    Object.keys(LOCAL_CATEGORIES).forEach(cat => {
        let c = LOCAL_CATEGORIES[cat];
        t += `${c.emoji} ${c.label}:\n`;
        LOCAL_CATEGORY_KEYS[cat].forEach(k => {
            t += `• ${LOCAL_MENU[k].name} - $${LOCAL_MENU[k].price.toFixed(2)}\n`;
        });
        t += "\n";
    });
    return t.trim();
}

function localChat(message, context) {
    let msg = localNormalize(message);
    let type = (context && context.type) || lastLocalType;

    let itemKey = localMatchItem(msg);

    // 1) Direct item order
    if (itemKey) {
        lastLocalType = null;
        return localCreateOrder(itemKey);
    }

    // 2) Numeric selection within the current category
    if (/^[1-9]$/.test(msg)) {
        let keys = LOCAL_CATEGORY_KEYS[type];
        let key = keys && keys[parseInt(msg, 10) - 1];
        if (key) { lastLocalType = null; return localCreateOrder(key); }
        return "Please pick a category first — try 'order pizza', 'order burger', 'order salad', and so on.";
    }

    // 3) Tracking / status
    if (msg.includes("track") || (msg.includes("where") && msg.includes("order")) || (msg.includes("order") && msg.includes("status"))) {
        let orders = getLocalOrders();
        if (orders.length) {
            let o = orders[orders.length - 1];
            return `🚚 Your Latest Order:\n${o.item}\n🎫 Order ID: #${o.id}\n✅ Status: ${o.status}\n⏱️ Estimated delivery: 25-30 minutes`;
        }
        return "📭 You don't have any active orders. Would you like to place one?";
    }

    // 4) Info intents (before category so 'pizza price' shows prices)
    if (msg.includes("menu")) {
        return localFullMenuText();
    }
    if (msg.includes("price") || msg.includes("cost")) {
        return "💰 Menu Prices:\n\n" + localFullMenuText().replace("🍽️ Our Menu:\n\n", "") + "\n\nDelivery: $2.99 (Free on $20+)";
    }
    if (msg.includes("payment") || msg.includes("pay")) {
        return "💳 We accept Visa, Mastercard, PayPal, and digital wallets. All payments are secure and instant!";
    }
    if (msg.includes("delivery") || msg.includes("deliver")) {
        return "🚗 Delivery Info:\n⏱️ Standard: 25-30 minutes\n🚀 Rush: 15 minutes (+$5)\n🎁 Free delivery on $20+ orders\n📍 We deliver within 5km";
    }
    if (msg.includes("refund")) {
        return "🔄 Refund Policy: Processed in 3-5 working days. Full refund if you're not satisfied. 24/7 support.";
    }
    if (msg.includes("coupon") || msg.includes("promo") || msg.includes("discount")) {
        return "🎟️ Offers:\n🎉 NEW2026: 20% off your first order\n🚚 RUSH15: 15% off rush delivery\n💰 SAVE10: $10 off orders over $50";
    }
    if (msg.includes("reward") || msg.includes("loyalty") || msg.includes("points")) {
        return "🏆 FoodHub Rewards: Earn 1 point per $1. 100 points = $10 off. VIP members earn 2x!";
    }
    if (msg.includes("vegetarian") || msg.includes("vegan")) {
        return "🥗 Vegetarian options: Veggie Pizza, Garden & Caesar Salad, Veggie Tacos, Noodle Bowl — all customizable!";
    }
    if (msg.includes("contact") || msg.includes("phone") || msg.includes("email") || msg.includes("address")) {
        return "📞 Contact us:\n📍 123 Main St, Downtown\n☎️ 1-800-FOOD-HUB\n📧 support@foodhub.com\n🕒 Open daily 10am - 11pm";
    }

    // 5) Category browsing
    let cat = detectCategory(msg);
    if (cat) {
        lastLocalType = cat;
        return localOptionsText(cat);
    }

    // 6) Greetings & help
    if (msg.includes("hi") || msg.includes("hello") || msg.includes("hey")) {
        return "👋 Hello! Welcome to FoodHub! How can I help you today? Try 'order pizza' or 'show menu'.";
    }
    if (msg.includes("thank")) {
        return "😊 You're welcome! Anything else I can help you with?";
    }
    if (msg.includes("help") || msg.includes("support")) {
        return "🆘 I can help with:\n✅ 'Order pizza' — place an order\n✅ 'Track order' — check status\n✅ 'Menu' — see all items\n✅ 'Prices' — view pricing";
    }
    if (msg.includes("order") || msg.includes("place")) {
        return "🍽️ Ready to order! We have pizza, burgers, noodles, tacos, salads, drinks, desserts and sides. What would you like?";
    }

    return "🤖 I can help with orders, menu, delivery, prices, rewards, and more. Try 'order burger' or 'show menu'!";
}

/* ----------------------------------------------------------------
   API helpers — try the server, fall back to the local engine.
   ---------------------------------------------------------------- */

async function apiChat(payload) {
    try {
        let res = await fetch("/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error("bad status");
        return await res.json();
    } catch (e) {
        return { reply: localChat(payload.message, payload.context) };
    }
}

async function apiOrders() {
    try {
        let res = await fetch("/orders");
        if (!res.ok) throw new Error("bad status");
        let serverOrders = await res.json();
        // Merge any locally-stored orders so both modes show history
        let local = getLocalOrders();
        return serverOrders.length ? serverOrders : local;
    } catch (e) {
        return getLocalOrders();
    }
}

async function apiMenu() {
    try {
        let res = await fetch("/menu");
        if (!res.ok) throw new Error("bad status");
        return await res.json();
    } catch (e) {
        return LOCAL_MENU;
    }
}

// Persist chat history in localStorage (≈5MB, survives page navigation).
// Cookies were too small (~4KB) — long menu replies overflowed them and
// the history was lost when moving between pages.
const CHAT_KEY = "foodhub_chat";
const PENDING_KEY = "foodhub_pending";

function saveMessages() {
    let messages = document.getElementById("messages");
    if (messages) {
        try {
            localStorage.setItem(CHAT_KEY, messages.innerHTML);
            localStorage.setItem(PENDING_KEY, pendingOrderType || "");
        } catch (e) { /* storage full or unavailable */ }
    }
}

function loadMessages() {
    let messages = document.getElementById("messages");
    if (messages) {
        let chatMessages = "";
        let pending = "";
        try {
            chatMessages = localStorage.getItem(CHAT_KEY) || "";
            pending = localStorage.getItem(PENDING_KEY) || "";
        } catch (e) { /* storage unavailable */ }

        if (chatMessages) {
            messages.innerHTML = chatMessages;
            messages.scrollTop = messages.scrollHeight;
        }
        if (pending) {
            pendingOrderType = pending;
            lastLocalType = pending;
        }
    }
}

async function sendMessage() {
    let inputField = document.getElementById("input");
    let input = inputField.value.trim();
    let normalized = input.toLowerCase().trim();

    if (!input) return;

    // Display user message
    addMessage("user", input);
    saveMessages(); // Save after adding user message

    // Clear input field
    document.getElementById("input").value = "";

    let messages = document.getElementById("messages");

    // Handle special commands
    if (normalized.includes("show my orders") || normalized.includes("my orders") || normalized.includes("order history")) {
        let orders = await apiOrders();
        if (orders.length === 0) {
            addMessage("bot", "You haven't placed any orders yet. Visit our menu to get started!");
        } else {
            let orderSummary = "📋 Your Order History:\n\n";
            orders.forEach(order => {
                orderSummary += `• Order #${order.id}: ${order.item} - $${order.price.toFixed(2)} (${order.status})\n`;
            });
            addMessage("bot", orderSummary.replace(/\n/g, "<br>"));
        }
        saveMessages();
        return;
    } else if (normalized.includes("show menu") || normalized.includes("menu") || normalized.includes("what's on the menu") || normalized.includes("what is on the menu")) {
        try {
            let menuItems = await apiMenu();

            // Group items by category
            let categories = {};
            Object.keys(menuItems).forEach(key => {
                let item = menuItems[key];
                if (!categories[item.category]) {
                    categories[item.category] = [];
                }
                categories[item.category].push(item);
            });
            
            let menuText = "🍽️ Our Menu:\n\n";
            
            // Display categories in order
            const categoryOrder = ['pizza', 'burger', 'noodle', 'taco', 'salad', 'drink', 'dessert', 'side'];
            const categoryEmojis = {
                pizza: '🍕',
                burger: '🍔',
                noodle: '🍜',
                taco: '🌮',
                salad: '🥗',
                drink: '🥤',
                dessert: '🍰',
                side: '🍟'
            };
            const categoryNames = {
                pizza: 'PIZZAS',
                burger: 'BURGERS',
                noodle: 'NOODLES',
                taco: 'TACOS',
                salad: 'SALADS',
                drink: 'DRINKS',
                dessert: 'DESSERTS',
                side: 'SIDES'
            };
            
            categoryOrder.forEach(cat => {
                if (categories[cat]) {
                    menuText += `${categoryEmojis[cat]} ${categoryNames[cat]}:\n`;
                    categories[cat].forEach(item => {
                        menuText += `• ${item.name} - $${item.price.toFixed(2)}\n`;
                    });
                    menuText += "\n";
                }
            });
            
            addMessage("bot", menuText.replace(/\n/g, "<br>"));
            saveMessages();
            return;
        } catch (error) {
            console.error("Error fetching menu:", error);
            addMessage("bot", "Sorry, I couldn't load the menu right now.");
            saveMessages();
            return;
        }
    } else if (normalized.includes("clear chat") || normalized.includes("reset chat") || normalized.includes("delete chat")) {
        try {
            localStorage.removeItem(CHAT_KEY);
            localStorage.removeItem(PENDING_KEY);
        } catch (e) {}
        // also clear any legacy cookies from older versions
        document.cookie = "chatMessages=; path=/; max-age=0";
        document.cookie = "pendingOrderType=; path=/; max-age=0";
        messages.innerHTML = "";
        addMessage("bot", "👋 Chat history cleared! Welcome back to FoodHub!<br><br>I'm here to help you with orders, delivery tracking, rewards, and more.<br><br>How can I assist you today?");
        pendingOrderType = null;
        saveMessages();
        return;
    }

    // Remember the chosen category so a following number (e.g. "2")
    // can be resolved to the right item by the server/local bot.
    let category = detectCategory(normalized);
    if (category && !localMatchItem(localNormalize(normalized))) {
        pendingOrderType = category;
        saveMessages();
    }

    let payload = { message: input };
    if (/^[1-9]$/.test(normalized.trim()) && pendingOrderType) {
        payload.context = { type: pendingOrderType };
    }

    // apiChat tries the server first and falls back to the local bot.
    let data = await apiChat(payload);

    // Display bot message with formatting
    addMessage("bot", data.reply.replace(/\n/g, "<br>"));
    saveMessages(); // Save after adding bot message

    // Surface confirmed orders as a toast too, and clear the pending category
    if (data.reply && data.reply.includes("Order Confirmed")) {
        showToast("✅ Order Confirmed!", "Your order is on its way — track it on the Orders page.", "success");
        pendingOrderType = null;
        saveMessages();
    }
}

// Allow sending message with Enter key
document.addEventListener("DOMContentLoaded", function() {
    let input = document.getElementById("input");
    if (input) {
        input.addEventListener("keypress", function(event) {
            if (event.key === "Enter") {
                sendMessage();
            }
        });
    }
    
    // Load saved messages
    loadMessages();
    
    // Optional: Show welcome message only if no messages
    setTimeout(function() {
        let messages = document.getElementById("messages");
        if (messages && messages.children.length === 0) {
            addMessage("bot", "👋 Welcome to FoodHub!<br><br>I'm here to help you with orders, delivery tracking, rewards, and more.<br><br>How can I assist you today?");
            saveMessages();
        }
    }, 500);
});