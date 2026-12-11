const welcomeText = document.getElementById("welcomeText");
const adminLink = document.getElementById("adminLink");
const logoutBtn = document.getElementById("logoutBtn");
const profileForm = document.getElementById("profileForm");
const message = document.getElementById("message");
const roleText = document.getElementById("roleText");

let originalUsername = "";
let originalEmail = "";

async function loadUser() {
    try {
        const res = await fetch(`${API}/users/me`, {
            method: "GET",
            credentials: "include"
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        if (!res.ok) {
            welcomeText.textContent = data.message;
            return;
        }

        originalUsername = data.data.USERNAME;
        originalEmail = data.data.EMAIL;

        welcomeText.textContent = "Welcome " + originalUsername;

        document.getElementById("username").value = originalUsername;
        document.getElementById("email").value = originalEmail;

        roleText.textContent = data.data.ROLE;

        if (data.data.ROLE === "admin") {
            adminLink.style.display = "inline-block";
        }

    } catch (error) {
        welcomeText.textContent = "Cannot connect to server";
    }
}

profileForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    message.textContent = "";

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();

    if (!username || !email) {
        message.textContent = "Please provide all required fields";
        message.style.color = "red";
        return;
    }

    if (!email.includes("@")) {
        message.textContent = "Invalid email";
        message.style.color = "red";
        return;
    }

    if (username === originalUsername && email === originalEmail) {
        message.textContent = "No changes made";
        message.style.color = "gray";
        return;
    }

    try {
        const res = await fetch(`${API}/users/me`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                username,
                email
            })
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        message.textContent = data.message;

        if (res.ok) {
            message.style.color = "green";

            originalUsername = username;
            originalEmail = email;

            loadUser();

        } else {
            message.style.color = "red";
        }

    } catch (error) {
        message.textContent = "Cannot connect to server";
        message.style.color = "red";
    }
});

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
            message.textContent = "Logout failed";
        }

    } catch (error) {
        message.textContent = "Cannot connect to server";
    }
});

loadUser();