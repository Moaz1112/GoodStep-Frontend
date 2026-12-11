const loginLink = document.getElementById("loginLink");
const signupLink = document.getElementById("signupLink");
const dashboardLink = document.getElementById("dashboardLink");
const profileLink = document.getElementById("profileLink");
const adminLink = document.getElementById("adminLink");
const logoutBtn = document.getElementById("logoutBtn");
const joinSection = document.getElementById("joinSection");
const message = document.getElementById("message");

async function loadUser() {
    try {
        const res = await fetch(`${API}/users/me`, {
            method: "GET",
            credentials: "include"
        });

        if (res.status === 401) {
            return;
        }

        const data = await res.json();

        if (!res.ok) {
            message.textContent = data.message;
            return;
        }

        loginLink.style.display = "none";
        signupLink.style.display = "none";
        joinSection.style.display = "none";

        dashboardLink.style.display = "inline-block";
        profileLink.style.display = "inline-block";
        logoutBtn.style.display = "inline-block";

        if (data.data.ROLE === "admin") {
            adminLink.style.display = "inline-block";
        }

    } catch (error) {
        message.textContent = "Cannot connect to server";
    }
}

logoutBtn.addEventListener("click", async (e) => {
    e.preventDefault();

    try {
        const res = await fetch(`${API}/auth/logout`, {
            method: "POST",
            credentials: "include"
        });

        if (res.ok) {
            window.location.href = "index.html";
        } else {
            message.textContent = "Logout failed";
        }

    } catch (error) {
        message.textContent = "Cannot connect to server";
    }
});

loadUser();