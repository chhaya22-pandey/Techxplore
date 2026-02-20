const SAMPLE_DASHBOARD_DATA = {
    username: "Suraj (Demo)",
    totalProjects: 8,
    totalHours: 124,
    overallCompletion: 76,
    courses: [
        { name: "JavaScript Fundamentals", progress: 85 },
        { name: "React Development", progress: 72 },
        { name: "Node.js and Express", progress: 68 },
        { name: "MongoDB Basics", progress: 79 }
    ],
    monthlyProgress: {
        Jan: 18,
        Feb: 24,
        Mar: 30,
        Apr: 22,
        May: 28,
        Jun: 34,
        Jul: 20,
        Aug: 26,
        Sep: 32,
        Oct: 25,
        Nov: 29,
        Dec: 21
    },
    recentTopics: [
        "JWT Authentication",
        "REST API Design",
        "MongoDB Aggregation",
        "Async/Await",
        "React State Management"
    ]
};

document.addEventListener("DOMContentLoaded", async () => {

    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/login/login.html";
        return;
    }

    try {
        const res = await fetch("http://localhost:5000/api/dashboard/data", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (res.status === 401) {
            localStorage.clear();
            window.location.href = "/login/login.html";
            return;
        }

        if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            throw new Error(errorData.message || "Unable to load dashboard data");
        }

        const data = await res.json();

        if (data.role === "student" && data.user) {
            loadDashboard(data.user);
            return;
        }

        if (data.role === "parent" && data.student) {
            loadDashboard(data.student);
            return;
        }

        if (data.role === "parent" && !data.student) {
            loadDashboard(SAMPLE_DASHBOARD_DATA);
            return;
        }

        loadDashboard(SAMPLE_DASHBOARD_DATA);
    } catch (error) {
        console.log("Dashboard error:", error);
        loadDashboard(SAMPLE_DASHBOARD_DATA);
    }
});

function withFallback(user) {
    return {
        username: user.username || SAMPLE_DASHBOARD_DATA.username,
        totalProjects: Number(user.totalProjects || SAMPLE_DASHBOARD_DATA.totalProjects),
        totalHours: Number(user.totalHours || SAMPLE_DASHBOARD_DATA.totalHours),
        overallCompletion: Number(user.overallCompletion || SAMPLE_DASHBOARD_DATA.overallCompletion),
        courses: Array.isArray(user.courses) && user.courses.length ? user.courses : SAMPLE_DASHBOARD_DATA.courses,
        monthlyProgress: hasMonthlyData(user.monthlyProgress) ? user.monthlyProgress : SAMPLE_DASHBOARD_DATA.monthlyProgress,
        recentTopics: Array.isArray(user.recentTopics) && user.recentTopics.length ? user.recentTopics : SAMPLE_DASHBOARD_DATA.recentTopics
    };
}

function hasMonthlyData(monthlyProgress) {
    if (!monthlyProgress) return false;

    const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return monthOrder.some((month) => Number(monthlyProgress[month] || 0) > 0);
}

function loadDashboard(user) {
    const safeUser = withFallback(user || {});
    const overall = Number(safeUser.overallCompletion || 0);

    document.getElementById("userName").textContent = safeUser.username;
    document.getElementById("totalProjects").textContent = safeUser.totalProjects;
    document.getElementById("totalHours").textContent = safeUser.totalHours;
    document.getElementById("overallPercent").textContent = `${overall}%`;

    const circle = document.querySelector(".circle");
    if (circle) {
        const degrees = Math.min(360, Math.max(0, overall * 3.6));
        circle.style.background = `conic-gradient(#22c55e ${degrees}deg, #334155 ${degrees}deg)`;
    }

    renderCourses(safeUser.courses);
    renderMonthlyProgress(safeUser.monthlyProgress);
    renderRecentTopics(safeUser.recentTopics);
}

function renderCourses(courses) {
    const courseContainer = document.getElementById("courseContainer");
    courseContainer.innerHTML = "";

    if (!courses.length) {
        courseContainer.innerHTML = "<p>No course data available.</p>";
        return;
    }

    courses.forEach((course) => {
        const progress = Number(course.progress || 0);
        const card = document.createElement("div");
        card.className = "course-card";
        card.innerHTML = `
            <h4>${course.name || "Untitled Course"}</h4>
            <div class="progress-bar">
                <div class="progress-fill" style="width:${progress}%; background: linear-gradient(90deg, #22c55e, #16a34a);"></div>
            </div>
            <p>${progress}% completed</p>
        `;
        courseContainer.appendChild(card);
    });
}

function renderMonthlyProgress(monthlyProgress) {
    const monthlyGraph = document.getElementById("monthlyGraph");
    monthlyGraph.innerHTML = "";

    const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const values = monthOrder.map((month) => Number(monthlyProgress[month] || 0));
    const maxValue = Math.max(...values, 0);

    monthOrder.forEach((month) => {
        const hours = Number(monthlyProgress[month] || 0);
        const heightPercent = maxValue > 0 ? (hours / maxValue) * 100 : 0;

        const barWrap = document.createElement("div");
        barWrap.className = "month-bar";
        barWrap.innerHTML = `
            <div class="month-percent">${hours}h</div>
            <div class="month-fill" style="height:${Math.max(0, Math.min(heightPercent, 100))}%"></div>
            <div class="month-label">${month}</div>
        `;

        monthlyGraph.appendChild(barWrap);
    });
}

function renderRecentTopics(topics) {
    const recentTopics = document.getElementById("recentTopics");
    recentTopics.innerHTML = "";

    if (!topics.length) {
        recentTopics.innerHTML = "<p>No recent topics found.</p>";
        return;
    }

    topics.forEach((topic) => {
        const tag = document.createElement("div");
        tag.className = "topic-card";
        tag.textContent = topic;
        recentTopics.appendChild(tag);
    });
}
