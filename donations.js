const welcomeText = document.getElementById("welcomeText");
const adminLink = document.getElementById("adminLink");
const logoutBtn = document.getElementById("logoutBtn");
const donationForm = document.getElementById("donationForm");
const message = document.getElementById("message");
const result = document.getElementById("result");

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

        welcomeText.textContent = "Welcome " + data.data.USERNAME;

        if (data.data.ROLE === "admin") {
            adminLink.style.display = "inline-block";
        }

        getDonations();

    } catch (error) {
        welcomeText.textContent = "Cannot connect to server";
    }
}

donationForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const amount = Number(document.getElementById("amount").value);
    const cause = document.getElementById("cause").value;
    const payment_method = document.getElementById("paymentMethod").value;
    const address = document.getElementById("address").value.trim();
    const phone = document.getElementById("phone").value.trim();

    if (!amount || !cause || !payment_method || !address || !phone) {
        message.textContent = "Please provide all required fields";
        message.style.color = "red";
        return;
    }

    if (amount <= 0 || amount > 99999999.99) {
        message.textContent = "Invalid donation amount";
        message.style.color = "red";
        return;
    }

    if (address.length < 10) {
        message.textContent = "Please enter a detailed collection address";
        message.style.color = "red";
        return;
    }

    if (phone.length !== 11 ||
        phone[0] !== "0" ||
        phone[1] !== "1") {
        message.textContent = "Please enter a valid Egyptian phone number";
        message.style.color = "red";
        return;
    }

    for (let i = 0; i < phone.length; i++) {
        if (phone[i] < "0" || phone[i] > "9") {
            message.textContent = "Phone number must contain numbers only";
            message.style.color = "red";
            return;
        }
    }

    try {
        const res = await fetch(`${API}/donations`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                amount,
                cause,
                payment_method,
                address,
                phone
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

            document.getElementById("amount").value = "";
            document.getElementById("cause").value = "";
            document.getElementById("paymentMethod").value = "";
            document.getElementById("address").value = "";
            document.getElementById("phone").value = "";

            getDonations();

        } else {
            message.style.color = "red";
        }

    } catch (error) {
        message.textContent = "Cannot connect to server";
        message.style.color = "red";
    }
});

async function getDonations() {
    result.textContent = "Loading donations...";

    try {
        const res = await fetch(`${API}/donations/me`, {
            method: "GET",
            credentials: "include"
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        if (!res.ok) {
            result.textContent = data.message;
            return;
        }

        if (data.data.length === 0) {
            result.textContent = "No donations available.";
            return;
        }

        result.innerHTML = "";

        data.data.forEach(donation => {
            const card = document.createElement("div");
            card.className = "activity-card";

            const title = document.createElement("h3");
            title.textContent = donation.CAUSE;

            const amount = document.createElement("p");
            amount.textContent = "Amount: " + donation.AMOUNT + " EGP";

            const payment = document.createElement("p");
            payment.textContent = "Payment Method: " + donation.PAYMENT_METHOD;

            const address = document.createElement("p");
            address.textContent = "Collection Address: " + donation.ADDRESS;

            const phone = document.createElement("p");
            phone.textContent = "Phone Number: " + donation.PHONE;

            const status = document.createElement("p");
            status.textContent = "Status: " + donation.STATUS;

            if (donation.STATUS === "Completed") {
                status.style.color = "green";
            } else if (donation.STATUS === "Pending") {
                status.style.color = "orange";
            } else {
                status.style.color = "gray";
            }

            card.appendChild(title);
            card.appendChild(amount);
            card.appendChild(payment);
            card.appendChild(address);
            card.appendChild(phone);
            card.appendChild(status);

            result.appendChild(card);
        });

    } catch (error) {
        result.textContent = "Cannot connect to server";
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
            message.textContent = "Logout failed";
        }

    } catch (error) {
        message.textContent = "Cannot connect to server";
    }
});

loadUser();