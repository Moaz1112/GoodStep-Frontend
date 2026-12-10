document.getElementById("signupForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    const nameErr = document.getElementById("nameErr");
    const emailErr = document.getElementById("signupEmailErr");
    const passErr = document.getElementById("signupPassErr");

    let valid = true;

    if (!username) {
        nameErr.innerText = "Username is required";
        valid = false;
    } else {
        nameErr.innerText = "";
    }

    if (!email.includes("@")) {
        emailErr.innerText = "Invalid email";
        valid = false;
    } else {
        emailErr.innerText = "";
    }

    if (password.length < 6) {
        passErr.innerText = "Password must be at least 6 characters";
        valid = false;
    } else {
        passErr.innerText = "";
    }

    if (!valid) return;

    try {
        const res = await fetch(`${API}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ username, email, password })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            window.location.href = "login.html";
        } else {
            passErr.innerText = data.message || "Signup failed";
        }

    } catch (error) {
        console.error(error);
        passErr.innerText = "Could not connect to server";
    }
});