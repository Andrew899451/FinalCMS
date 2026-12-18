import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const form = document.querySelector("#loginForm");
const errorEl = document.querySelector("#loginError");
const button = document.querySelector("#loginButton");

onAuthStateChanged(auth, user => {
  if (user) window.location.href = "admin.html";
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  errorEl.textContent = "";
  button.disabled = true;
  button.textContent = "Signing in…";

  const email = document.querySelector("#email").value.trim();
  const password = document.querySelector("#password").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
    window.location.href = "admin.html";
  } catch (error) {
    errorEl.textContent = error.code === "auth/invalid-credential"
      ? "The email or password is incorrect."
      : error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Sign in";
  }
});
