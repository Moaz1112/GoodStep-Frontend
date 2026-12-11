const donationMessage = document.getElementById("donationMessage");
const donationsResult = document.getElementById("donationsResult");

async function getDonations() {
    donationsResult.textContent = "Loading donations...";

    try {
        const res = await fetch(`${API}/donations`, {
            method: "GET",
            credentials: "include"
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        if (!res.ok) {
            donationsResult.textContent = data.message;
            return;
        }

        donationsResult.innerHTML = "";

        if (data.data.length === 0) {
            donationsResult.textContent = "No donations available";
            return;
        }

        data.data.forEach(donation => {
            const card = document.createElement("div");
            card.className = "activity-card";

            card.innerHTML = `
                <h3>${esc(donation.CAUSE)}</h3>
                <p>Donor: ${esc(donation.USERNAME)}</p>
                <p>Email: ${esc(donation.EMAIL)}</p>
                <p>Amount: ${esc(Number(donation.AMOUNT).toFixed(2))} EGP</p>
                <p>Payment Method: ${esc(donation.PAYMENT_METHOD)}</p>
                <p>Address: ${esc(donation.ADDRESS)}</p>
                <p>Phone: ${esc(donation.PHONE)}</p>
                <p>Status: <strong>${esc(donation.STATUS)}</strong></p>
            `;

            if (donation.STATUS === "Pending") {
                const completeBtn = document.createElement("button");

                completeBtn.textContent = "Complete";
                completeBtn.className = "card-btn";
                completeBtn.style.border = "none";
                completeBtn.style.cursor = "pointer";
                completeBtn.style.marginRight = "10px";

                completeBtn.addEventListener("click", () => {
                    updateDonation(donation.ID, "Completed");
                });

                const cancelBtn = document.createElement("button");

                cancelBtn.textContent = "Cancel";
                cancelBtn.className = "card-btn";
                cancelBtn.style.backgroundColor = "#b83232";
                cancelBtn.style.border = "none";
                cancelBtn.style.cursor = "pointer";

                cancelBtn.addEventListener("click", () => {
                    updateDonation(donation.ID, "Cancelled");
                });

                card.appendChild(completeBtn);
                card.appendChild(cancelBtn);
            }

            donationsResult.appendChild(card);
        });

    } catch (error) {
        donationsResult.textContent = "Cannot connect to server";
    }
}

async function updateDonation(id, status) {
    if (!confirm("Change donation status to " + status + "?")) {
        return;
    }

    try {
        const res = await fetch(`${API}/donations/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                status: status
            })
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        if (res.ok) {
            donationMessage.style.color = "green";
            donationMessage.textContent = data.message;

            getDonations();

        } else {
            donationMessage.style.color = "red";
            donationMessage.textContent = data.message;
        }

    } catch (error) {
        donationMessage.style.color = "red";
        donationMessage.textContent = "Cannot connect to server";
    }
}

async function startPage() {
    const isAdmin = await loadUser();

    if (isAdmin) {
        getDonations();
    }
}

startPage();