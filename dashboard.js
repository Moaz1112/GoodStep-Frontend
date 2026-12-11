const welcomeText = document.getElementById("welcomeText");
const adminLink = document.getElementById("adminLink");
const logoutBtn = document.getElementById("logoutBtn");
const message = document.getElementById("message");

const registeredCount = document.getElementById("registeredCount");
const completedCount = document.getElementById("completedCount");
const totalHours = document.getElementById("totalHours");

const registeredResult = document.getElementById("registeredResult");
const historyResult = document.getElementById("historyResult");
const cancelledResult = document.getElementById("cancelledResult");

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

        getReservations();
        getHistory();

    } catch (error) {
        welcomeText.textContent = "Cannot connect to server";
    }
}

function createActivityCard(activity) {
    const card = document.createElement("div");
    card.className = "activity-card";

    const title = document.createElement("h3");
    title.textContent = activity.TITLE;

    const cause = document.createElement("p");
    cause.textContent = "Cause: " + activity.CAUSE;

    const location = document.createElement("p");
    location.textContent = "Location: " + activity.LOCATION;

    const date = document.createElement("p");
    date.textContent = "Date: " +
        new Date(activity.ACTIVITY_DATE).toLocaleDateString("en-GB");

    const time = document.createElement("p");
    time.textContent = "Time: " + formatTime(activity.START_TIME) +
        " - " + formatTime(activity.END_TIME);

    const status = document.createElement("p");
    status.textContent = "Status: " + activity.STATUS;

    if (activity.STATUS === "Registered") {
        status.style.color = "green";
    } else if (activity.STATUS === "Completed") {
        status.style.color = "green";
    } else {
        status.style.color = "gray";
    }

    card.appendChild(title);
    card.appendChild(cause);
    card.appendChild(location);
    card.appendChild(date);
    card.appendChild(time);
    card.appendChild(status);

    return card;
}

async function getReservations() {
    registeredResult.textContent = "Loading reservations...";
    cancelledResult.textContent = "Loading reservations...";

    try {
        const res = await fetch(`${API}/reservations/me`, {
            method: "GET",
            credentials: "include"
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        if (!res.ok) {
            registeredResult.textContent = data.message;
            cancelledResult.textContent = data.message;
            return;
        }

        registeredResult.innerHTML = "";
        cancelledResult.innerHTML = "";

        let registered = 0;
        let cancelled = 0;

        data.data.forEach(activity => {

            if (activity.STATUS === "Registered") {
                registered = registered + 1;

                const card = createActivityCard(activity);

                const button = document.createElement("button");
                button.className = "card-btn";
                button.textContent = "Cancel Reservation";
                button.style.backgroundColor = "#d62828";

                button.addEventListener("click", () => {
                    cancelReservation(activity.ID);
                });

                card.appendChild(button);
                registeredResult.appendChild(card);

            } else if (activity.STATUS === "Cancelled") {
                cancelled = cancelled + 1;

                const card = createActivityCard(activity);

                cancelledResult.appendChild(card);
            }
        });

        registeredCount.textContent = registered;

        if (registered === 0) {
            registeredResult.textContent = "No registered activities.";
        }

        if (cancelled === 0) {
            cancelledResult.textContent = "No cancelled activities.";
        }

    } catch (error) {
        registeredResult.textContent = "Cannot connect to server";
        cancelledResult.textContent = "Cannot connect to server";
    }
}

async function getHistory() {
    historyResult.textContent = "Loading history...";

    try {
        const res = await fetch(`${API}/reservations/history`, {
            method: "GET",
            credentials: "include"
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        if (!res.ok) {
            historyResult.textContent = data.message;
            return;
        }

        completedCount.textContent = data.completedActivities;
        totalHours.textContent = data.totalHours;

        historyResult.innerHTML = "";

        if (data.data.length === 0) {
            historyResult.textContent = "No completed activities.";
            return;
        }

        data.data.forEach(activity => {
            const card = createActivityCard(activity);

            const hours = document.createElement("p");
            hours.textContent = "Volunteering Hours: " +
                Number(activity.HOURS);

            card.appendChild(hours);
            historyResult.appendChild(card);
        });

    } catch (error) {
        historyResult.textContent = "Cannot connect to server";
    }
}

async function cancelReservation(id) {
    try {
        const res = await fetch(`${API}/reservations/${id}`, {
            method: "DELETE",
            credentials: "include"
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        message.textContent = data.message;

        if (res.ok) {
            message.style.color = "green";
            getReservations();
        } else {
            message.style.color = "red";
        }

    } catch (error) {
        message.textContent = "Cannot connect to server";
        message.style.color = "red";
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