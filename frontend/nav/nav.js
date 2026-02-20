/* =========================
NAVBAR TOGGLE + AUTH BUTTON
========================= */

const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");

if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
        navLinks.classList.toggle("active");
    });
}

const token = localStorage.getItem("token");
const role = localStorage.getItem("role");
const isParentUser = token && role === "parent";

if (isParentUser) {
    const currentPath = window.location.pathname.toLowerCase();
    const isDashboardPage = currentPath.endsWith("/dashboard/graph.html");

    if (!isDashboardPage) {
        window.location.href = "/dashboard/graph.html";
    }
}

if (navLinks) {
    if (isParentUser) {
        const items = Array.from(navLinks.querySelectorAll("li"));
        items.forEach((item) => {
            const anchor = item.querySelector("a");
            if (!anchor) {
                item.remove();
                return;
            }

            const href = (anchor.getAttribute("href") || "").toLowerCase();
            const text = (anchor.textContent || "").trim().toLowerCase();
            const isDashboardLink = href.includes("dashboard") || href.includes("graph.html") || text === "dashboard";

            if (!isDashboardLink) {
                item.remove();
            } else {
                anchor.href = "/dashboard/graph.html";
            }
        });
    } else {
        const hasCompare = Array.from(navLinks.querySelectorAll("a")).some((a) => {
            const href = (a.getAttribute("href") || "").toLowerCase();
            const text = (a.textContent || "").trim().toLowerCase();
            return href.includes("compare/compare.html") || href.endsWith("compare.html") || text === "compare";
        });

        if (!hasCompare) {
            const compareLi = document.createElement("li");
            const compareLink = document.createElement("a");
            compareLink.href = "/compare/compare.html";
            compareLink.textContent = "Compare";
            compareLi.appendChild(compareLink);

            const dashboardAnchor = Array.from(navLinks.querySelectorAll("a")).find((a) => {
                const href = (a.getAttribute("href") || "").toLowerCase();
                return href.includes("dashboard") || href.includes("graph.html");
            });

            if (dashboardAnchor && dashboardAnchor.parentElement) {
                navLinks.insertBefore(compareLi, dashboardAnchor.parentElement);
            } else {
                navLinks.appendChild(compareLi);
            }
        }
    }

    const authItems = Array.from(navLinks.querySelectorAll("li")).filter((item) => {
        const anchor = item.querySelector("a");
        if (!anchor) {
            return false;
        }

        const href = (anchor.getAttribute("href") || "").toLowerCase();
        const text = (anchor.textContent || "").toLowerCase();

        return href.includes("login") || text.includes("login") || text.includes("sign up") || text.includes("signup") || text.includes("logout");
    });

    authItems.forEach((item) => item.remove());

    const authLi = document.createElement("li");
    const authLink = document.createElement("a");

    if (token) {
        authLink.href = "#";
        authLink.id = "navLogout";
        authLink.textContent = "Logout";

        authLink.addEventListener("click", async (event) => {
            event.preventDefault();

            const savedToken = localStorage.getItem("token");

            try {
                if (savedToken) {
                    await fetch("http://localhost:5000/api/auth/logout", {
                        method: "POST",
                        headers: {
                            "Authorization": "Bearer " + savedToken
                        }
                    });
                }
            } catch (error) {
                console.error("Logout error:", error);
            } finally {
                localStorage.clear();
                window.location.href = "/login/login.html";
            }
        });
    } else {
        authLink.href = "/login/login.html";
        authLink.textContent = "Login";
    }

    authLi.appendChild(authLink);
    navLinks.appendChild(authLi);
}
