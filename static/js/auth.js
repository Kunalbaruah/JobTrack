// ==========================================
// REGISTER
// ==========================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("registerName")?.value?.trim() || "";
        const email = document.getElementById("registerEmail")?.value?.trim() || "";
        const password = document.getElementById("registerPassword")?.value || "";

        const message = document.getElementById("registerMessage");

        try {
            const response = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json().catch(() => ({}));

            if (response.ok) {
                if (message) message.textContent = "Account created successfully!";
                setTimeout(function () {
                    window.location.href = "/login";
                }, 1000);
            } else {
                if (message) message.textContent = data.error || "Registration failed.";
            }
        } catch (err) {
            if (message) message.textContent = "Network error. Please try again.";
            console.error("Register error:", err);
        }
    });
}

// ==========================================
// LOGIN
// ==========================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail")?.value?.trim() || "";
        const password = document.getElementById("loginPassword")?.value || "";

        const message = document.getElementById("loginMessage");

        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json().catch(() => ({}));

            if (response.ok) {
                window.location.href = "/";
            } else {
                if (message) message.textContent = data.error || "Login failed.";
            }
        } catch (err) {
            if (message) message.textContent = "Network error. Please try again.";
            console.error("Login error:", err);
        }
    });
}