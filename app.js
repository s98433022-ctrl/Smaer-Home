import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import {
  getDatabase,
  ref,
  set,
  onValue
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";

// Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyA3psfIbXOlu7ZwKwZT3L4hxqfhT0XnVxk",
  authDomain: "smart-home-a3812.firebaseapp.com",
  databaseURL: "https://smart-home-a3812-default-rtdb.firebaseio.com",
  projectId: "smart-home-a3812",
  storageBucket: "smart-home-a3812.firebasestorage.app",
  messagingSenderId: "489287484770",
  appId: "1:489287484770:web:3193223b951eb79926583b",
  measurementId: "G-F5QYRFBQ0M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth();
const db = getDatabase(app);

// UI elements
const authBox = document.getElementById("authBox");
const controlBox = document.getElementById("controlBox");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const authMsg = document.getElementById("authMsg");
const badge = document.getElementById("statusBadge");

const gpioButtons = {
  gpio1: document.getElementById("gpio1Btn"),
  gpio2: document.getElementById("gpio2Btn"),
  gpio3: document.getElementById("gpio3Btn")
};

const gpioLabels = {
  gpio1: document.getElementById("gpio1Status"),
  gpio2: document.getElementById("gpio2Status"),
  gpio3: document.getElementById("gpio3Status")
};

// Login
loginBtn.onclick = async () => {
  authMsg.textContent = "";
  try {
    await signInWithEmailAndPassword(
      auth,
      document.getElementById("emailField").value,
      document.getElementById("passwordField").value
    );
  } catch (e) {
    authMsg.textContent = e.message;
  }
};

logoutBtn.onclick = () => signOut(auth);

// Auth state monitor
onAuthStateChanged(auth, (user) => {
  if (user) {
    authBox.style.display = "none";
    controlBox.style.display = "block";
    
    // নতুন ব্যাজ স্ট্রাকচার অনুযায়ী আপডেট
    badge.className = "status-badge online";
    badge.innerHTML = '<span class="dot"></span> <span class="status-text">Online</span>';
    
    startListeners();
  } else {
    authBox.style.display = "block";
    controlBox.style.display = "none";
    
    // নতুন ব্যাজ স্ট্রাকচার অনুযায়ী আপডেট
    badge.className = "status-badge offline";
    badge.innerHTML = '<span class="dot"></span> <span class="status-text">Offline</span>';
  }
});

// Listen to DB
function startListeners() {
  ["gpio1", "gpio2", "gpio3"].forEach((key) => {
    onValue(ref(db, "/" + key), (snapshot) => {
      let value = snapshot.val() ? 1 : 0;
      updateUI(key, value);
    });
  });

  // Button click
  Object.values(gpioButtons).forEach((btn) => {
    btn.onclick = () => {
      let gpio = btn.dataset.gpio;
      // নতুন কার্ড স্ট্রাকচার অনুযায়ী চেক করা হচ্ছে কার্ডটি অ্যাক্টিভ কিনা
      let card = btn.closest(".control-card");
      let newState = card.classList.contains("active-state") ? 0 : 1;
      set(ref(db, "/" + gpio), newState);
    };
  });
}

// Update UI
function updateUI(key, val) {
  let btn = gpioButtons[key];
  let lab = gpioLabels[key];
  let card = btn.closest(".control-card"); // বাটনের বাইরের মেইন কার্ডটিকে সিলেক্ট করা হলো

  if (val === 1) {
    card.classList.add("active-state"); // কার্ডের গ্লো ও ফ্যান ঘোরার অ্যানিমেশন চালু হবে
    lab.textContent = "ON";
  } else {
    card.classList.remove("active-state"); // কার্ড নরমাল হয়ে যাবে
    lab.textContent = "OFF";
  }
}