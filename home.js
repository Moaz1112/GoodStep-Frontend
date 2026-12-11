const welcomeText = document.getElementById("welcomeText");
const logoutBtn = document.getElementById("logoutBtn");
const adminLink = document.getElementById("adminLink");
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

        getActivities();

    } catch (error) {
        welcomeText.textContent = "Cannot connect to server";
    }
}

async function getActivities() {
    result.textContent = "Loading activities...";

    try {
        const res = await fetch(`${API}/activities`, {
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

        const reservationRes = await fetch(`${API}/reservations/me`, {
            method: "GET",
            credentials: "include"
        });

        if (reservationRes.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const reservationData = await reservationRes.json();

        if (!reservationRes.ok) {
            result.textContent = reservationData.message;
            return;
        }

        const reservations = reservationData.data;

        if (!data.data || data.data.length === 0) {
            result.textContent = "No activities available.";
            return;
        }

        result.innerHTML = "";

        data.data.forEach(activity => {
            const card = document.createElement("div");
            card.className = "activity-card";

            const title = document.createElement("h3");
            title.textContent = activity.TITLE;

            const description = document.createElement("p");
            description.textContent = activity.DESCRIPTION;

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

            const capacity = document.createElement("p");
            capacity.textContent = "Volunteers Needed: " + activity.CAPACITY;

            const remaining = document.createElement("p");
            remaining.textContent = "Remaining Slots: " +
                activity.REMAINING_SLOTS;

            const button = document.createElement("button");
            button.className = "card-btn";
            button.textContent = "Apply Now";

            let reservationStatus = "";

            for (let i = 0; i < reservations.length; i++) {
                if (reservations[i].ACTIVITY_ID === activity.ID) {
                    reservationStatus = reservations[i].STATUS;
                }
            }

            if (reservationStatus === "Registered") {
                button.textContent = "Already Registered";
                button.disabled = true;
                button.style.backgroundColor = "gray";

            } else if (reservationStatus === "Completed") {
                button.textContent = "Completed";
                button.disabled = true;
                button.style.backgroundColor = "gray";

            } else if (activity.REMAINING_SLOTS <= 0) {
                button.textContent = "No Remaining Slots";
                button.disabled = true;
                button.style.backgroundColor = "gray";
            }

            button.addEventListener("click", () => {
                applyActivity(activity.ID);
            });

            card.appendChild(title);
            card.appendChild(description);
            card.appendChild(cause);
            card.appendChild(location);
            card.appendChild(date);
            card.appendChild(time);
            card.appendChild(capacity);
            card.appendChild(remaining);
            card.appendChild(button);

            result.appendChild(card);
        });

    } catch (error) {
        result.textContent = "Cannot connect to server";
    }
}

async function applyActivity(id) {
    try {
        const res = await fetch(`${API}/reservations`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                activity_id: id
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
            getActivities();
        } else {
            message.style.color = "red";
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
            window.location.href = "login.html";
        } else {
            message.textContent = "Logout failed";
        }

    } catch (error) {
        message.textContent = "Cannot connect to server";
    }
});

loadUser();