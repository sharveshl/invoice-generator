// ========== Auth JS — Handles Login & Signup ==========

const API_BASE = "http://localhost:5000/api/auth";

// DOM Elements
const messageEl = document.getElementById("message");
const submitBtn = document.getElementById("submitBtn");

// ========== Utility Functions ==========

function showMessage(text, type = "error") {
    messageEl.textContent = text;
    messageEl.className = `message ${type}`;
}

function clearMessage() {
    messageEl.textContent = "";
    messageEl.className = "message";
}

function setLoading(loading) {
    if (loading) {
        submitBtn.classList.add("loading");
        submitBtn.disabled = true;
    } else {
        submitBtn.classList.remove("loading");
        submitBtn.disabled = false;
    }
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ========== Password Toggle ==========

document.querySelectorAll(".password-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
        const input = btn.previousElementSibling;
        if (input.type === "password") {
            input.type = "text";
            btn.textContent = "🙈";
        } else {
            input.type = "password";
            btn.textContent = "👁";
        }
    });
});

// ========== Signup Handler ==========

const signupForm = document.getElementById("signupForm");
if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearMessage();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        // Validation
        if (!name) {
            showMessage("Please enter your full name.");
            return;
        }
        if (!email || !validateEmail(email)) {
            showMessage("Please enter a valid email address.");
            return;
        }
        if (password.length < 6) {
            showMessage("Password must be at least 6 characters.");
            return;
        }
        if (password !== confirmPassword) {
            showMessage("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            // Call backend signup API
            const response = await fetch(`${API_BASE}/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Signup failed.");
            }

            // Sign in with custom token (auto-login after signup)
            await auth.signInWithCustomToken(data.customToken);

            showMessage("Account created! Redirecting...", "success");

            // Redirect to dashboard (or index for now)
            setTimeout(() => {
                window.location.href = "/index.html";
            }, 1200);
        } catch (error) {
            showMessage(error.message);
        } finally {
            setLoading(false);
        }
    });
}

// ========== Login Handler ==========

const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearMessage();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        // Validation
        if (!email || !validateEmail(email)) {
            showMessage("Please enter a valid email address.");
            return;
        }
        if (!password) {
            showMessage("Please enter your password.");
            return;
        }

        setLoading(true);

        try {
            // Sign in with Firebase Client SDK
            const userCredential = await auth.signInWithEmailAndPassword(email, password);
            const idToken = await userCredential.user.getIdToken();

            // Verify with backend & get user profile
            const response = await fetch(`${API_BASE}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ idToken }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Login failed.");
            }

            // Store user info
            localStorage.setItem("user", JSON.stringify(data.user));

            showMessage(`Welcome back, ${data.user.name}!`, "success");

            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = "/index.html";
            }, 1200);
        } catch (error) {
            // Handle Firebase-specific error codes
            let msg = error.message;
            if (error.code === "auth/user-not-found" || error.code === "auth/wrong-password") {
                msg = "Invalid email or password.";
            } else if (error.code === "auth/invalid-credential") {
                msg = "Invalid email or password.";
            } else if (error.code === "auth/too-many-requests") {
                msg = "Too many failed attempts. Please try again later.";
            }
            showMessage(msg);
        } finally {
            setLoading(false);
        }
    });
}
