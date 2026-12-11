const welcomeText = document.getElementById("welcomeText");
const adminContent = document.getElementById("adminContent");
const logoutBtn = document.getElementById("logoutBtn");

async function loadUser() {
    try {
        const res = await fetch(`${API}/users/me`, {
            method: "GET",
            credentials: "include"
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return false;
        }

        const data = await res.json();

        if (!res.ok) {
            welcomeText.textContent = data.message;
            return false;
        }

        if (data.data.ROLE !== "admin") {
            window.location.href = "home.html";
            return false;
        }

        welcomeText.textContent = "Welcome, " + data.data.USERNAME;
        adminContent.style.display = "block";

        return true;

    } catch (error) {
        welcomeText.textContent = "Cannot connect to server";
        return false;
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
            window.location.href = "login.html";
        } else {
            welcomeText.textContent = "Logout failed";
        }

    } catch (error) {
        welcomeText.textContent = "Cannot connect to server";
    }
});