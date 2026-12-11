const reservationMessage = document.getElementById("reservationMessage");
const reservationsResult = document.getElementById("reservationsResult");

async function getReservations() {
    reservationsResult.textContent = "Loading reservations...";

    try {
        const res = await fetch(`${API}/reservations`, {
            method: "GET",
            credentials: "include"
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        if (!res.ok) {
            reservationsResult.textContent = data.message;
            return;
        }

        reservationsResult.innerHTML = "";

        if (data.data.length === 0) {
            reservationsResult.textContent = "No reservations available";
            return;
        }

        data.data.forEach(reservation => {
            const card = document.createElement("div");
            card.className = "activity-card";

            card.innerHTML = `
                <h3>${esc(reservation.TITLE)}</h3>
                <p>Volunteer: ${esc(reservation.USERNAME)}</p>
                <p>Email: ${esc(reservation.EMAIL)}</p>
                <p>Cause: ${esc(reservation.CAUSE)}</p>
                <p>Date: ${esc(new Date(reservation.ACTIVITY_DATE).toLocaleDateString("en-GB"))}</p>
                <p>Time: ${esc(formatTime(reservation.START_TIME))} - ${esc(formatTime(reservation.END_TIME))}</p>
                <p>Status: <strong>${esc(reservation.STATUS)}</strong></p>
            `;

            if (reservation.STATUS === "Registered") {
                const completeBtn = document.createElement("button");

                completeBtn.textContent = "Mark as Completed";
                completeBtn.className = "card-btn";
                completeBtn.style.border = "none";
                completeBtn.style.cursor = "pointer";

                completeBtn.addEventListener("click", () => {
                    completeReservation(reservation.ID);
                });

                card.appendChild(completeBtn);
            }

            reservationsResult.appendChild(card);
        });

    } catch (error) {
        reservationsResult.textContent = "Cannot connect to server";
    }
}

async function completeReservation(id) {
    if (!confirm("Mark this reservation as completed?")) {
        return;
    }

    try {
        const res = await fetch(`${API}/reservations/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                status: "Completed"
            })
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        if (res.ok) {
            reservationMessage.style.color = "green";
            reservationMessage.textContent = data.message;

            getReservations();

        } else {
            reservationMessage.style.color = "red";
            reservationMessage.textContent = data.message;
        }

    } catch (error) {
        reservationMessage.style.color = "red";
        reservationMessage.textContent = "Cannot connect to server";
    }
}

async function startPage() {
    const isAdmin = await loadUser();

    if (isAdmin) {
        getReservations();
    }
}

startPage();