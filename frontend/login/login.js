const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const roleSelect = document.getElementById("roleSelect");
const studentEmailGroup = document.getElementById("studentEmailGroup");

const API_BASE_URL = "http://localhost:5000";

/* ================= TOGGLE FORMS ================= */

loginTab.addEventListener("click", () => {
    loginForm.classList.add("active");
    signupForm.classList.remove("active");

    loginTab.classList.add("active-tab");
    signupTab.classList.remove("active-tab");
});

signupTab.addEventListener("click", () => {
    signupForm.classList.add("active");
    loginForm.classList.remove("active");

    signupTab.classList.add("active-tab");
    loginTab.classList.remove("active-tab");
});

/* ================= ROLE CHANGE ================= */

roleSelect.addEventListener("change", () => {
    if (roleSelect.value === "parent") {
        studentEmailGroup.style.display = "block";
    } else {
        studentEmailGroup.style.display = "none";
    }
});

/* ================= LOGIN ================= */

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    try {
        const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (res.ok) {
            localStorage.setItem("token", data.token);
            localStorage.setItem("role", data.role);

            alert("Login successful");
            window.location.href = "/dashboard/graph.html";
        } else {
            alert(data.message || "Login failed");
        }
    } catch (err) {
        alert("Cannot connect to server. Make sure backend is running on port 5000.");
    }
});

/* ================= SIGNUP ================= */

signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("signupUsername").value;
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;
    const role = roleSelect.value;
    const studentEmail = document.getElementById("studentEmail").value.trim().toLowerCase();

    try {
        const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                username,
                email,
                password,
                role,
                studentEmail
            })
        });

        const data = await res.json();

        if (res.ok) {
            localStorage.setItem("token", data.token);
            localStorage.setItem("role", data.role);

            alert("Signup successful");
            setTimeout(() => {
                window.location.href = "/dashboard/graph.html";
            }, 300);
        } else {
            alert(data.message || "Signup failed");
        }
    } catch (err) {
        alert("Cannot connect to server. Make sure backend is running on port 5000.");
    }
});
