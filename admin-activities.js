const activityForm = document.getElementById("activityForm");
const activityMessage = document.getElementById("activityMessage");
const activitiesResult = document.getElementById("activitiesResult");

const formTitle = document.getElementById("formTitle");
const saveActivityBtn = document.getElementById("saveActivityBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

let editingId = 0;

async function getActivities() {
    activitiesResult.textContent = "Loading activities...";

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
            activitiesResult.textContent = data.message;
            return;
        }

        activitiesResult.innerHTML = "";

        if (data.data.length === 0) {
            activitiesResult.textContent = "No activities available";
            return;
        }

        data.data.forEach(activity => {
            const card = document.createElement("div");
            card.className = "activity-card";

            card.innerHTML = `
                <h3>${esc(activity.TITLE)}</h3>
                <p>${esc(activity.DESCRIPTION)}</p>
                <p>Cause: ${esc(activity.CAUSE)}</p>
                <p>Location: ${esc(activity.LOCATION)}</p>
                <p>Date: ${esc(new Date(activity.ACTIVITY_DATE).toLocaleDateString("en-GB"))}</p>
                <p>Time: ${esc(formatTime(activity.START_TIME))} - ${esc(formatTime(activity.END_TIME))}</p>
                <p>Capacity: ${esc(activity.CAPACITY)}</p>
                <p>Reserved Slots: ${esc(activity.RESERVED_SLOTS)}</p>
                <p>Remaining Slots: ${esc(activity.REMAINING_SLOTS)}</p>
            `;

            const editBtn = document.createElement("button");
            editBtn.textContent = "Edit";
            editBtn.className = "card-btn";
            editBtn.style.border = "none";
            editBtn.style.cursor = "pointer";
            editBtn.style.marginRight = "10px";

            editBtn.addEventListener("click", () => {
                editActivity(activity.ID);
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.className = "card-btn";
            deleteBtn.style.backgroundColor = "#b83232";
            deleteBtn.style.border = "none";
            deleteBtn.style.cursor = "pointer";

            deleteBtn.addEventListener("click", () => {
                deleteActivity(activity.ID);
            });

            card.appendChild(editBtn);
            card.appendChild(deleteBtn);
            activitiesResult.appendChild(card);
        });

    } catch (error) {
        activitiesResult.textContent = "Cannot connect to server";
    }
}

activityForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    activityMessage.textContent = "";
    activityMessage.style.color = "red";

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const cause = document.getElementById("cause").value.trim();
    const location = document.getElementById("location").value.trim();
    const activity_date = document.getElementById("activityDate").value;
    const start_time = document.getElementById("startTime").value.trim();
    const end_time = document.getElementById("endTime").value.trim();
    const capacity = Number(document.getElementById("capacity").value);

    if (!title || !description || !cause || !location ||
        !activity_date || !start_time || !end_time || !capacity) {
        activityMessage.textContent = "Please complete all fields";
        return;
    }

    const validText = /[a-zA-Z\u0621-\u064A]/;

    if (!validText.test(title) ||
        !validText.test(description) ||
        !validText.test(cause) ||
        !validText.test(location)) {
        activityMessage.textContent = "Please enter valid activity details";
        return;
    }

    const validDate = /^\d{4}-\d{2}-\d{2}$/;
    const today = new Date().toLocaleDateString("en-CA");

    if (!validDate.test(activity_date) ||
        new Date(activity_date + "T00:00:00").toLocaleDateString("en-CA") !== activity_date) {
        activityMessage.textContent = "Please enter a valid activity date";
        return;
    }

    if (editingId === 0 && activity_date < today) {
        activityMessage.textContent = "Activity date cannot be in the past";
        return;
    }

    const validTime = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

    if (!validTime.test(start_time) || !validTime.test(end_time)) {
        activityMessage.textContent = "Please enter time in HH:MM format";
        return;
    }

    if (!Number.isSafeInteger(capacity) || capacity <= 0) {
        activityMessage.textContent = "Please enter a valid capacity";
        return;
    }

    if (end_time <= start_time) {
        activityMessage.textContent = "End time must be after start time";
        return;
    }

    let url = `${API}/activities`;
    let method = "POST";

    if (editingId !== 0) {
        url = `${API}/activities/${editingId}`;
        method = "PUT";
    }

    try {
        const res = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                title,
                description,
                cause,
                location,
                activity_date,
                start_time,
                end_time,
                capacity
            })
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        if (res.ok) {
            clearActivityForm();
            activityMessage.style.color = "green";
            activityMessage.textContent = data.message;
            getActivities();
        } else {
            activityMessage.textContent = data.message;
        }

    } catch (error) {
        activityMessage.textContent = "Cannot connect to server";
    }
});

async function editActivity(id) {
    activityMessage.textContent = "";

    try {
        const res = await fetch(`${API}/activities/${id}`, {
            method: "GET",
            credentials: "include"
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        if (!res.ok) {
            activityMessage.style.color = "red";
            activityMessage.textContent = data.message;
            return;
        }

        const activity = data.data;

        editingId = activity.ID;

        document.getElementById("title").value = activity.TITLE;
        document.getElementById("description").value = activity.DESCRIPTION;
        document.getElementById("cause").value = activity.CAUSE;
        document.getElementById("location").value = activity.LOCATION;

        document.getElementById("activityDate").value =
            new Date(activity.ACTIVITY_DATE).toLocaleDateString("en-CA");

        document.getElementById("startTime").value =
            formatTime(activity.START_TIME);

        document.getElementById("endTime").value =
            formatTime(activity.END_TIME);

        document.getElementById("capacity").value = activity.CAPACITY;

        formTitle.textContent = "Edit Activity";
        saveActivityBtn.textContent = "Save Changes";
        cancelEditBtn.style.display = "block";

        window.location.href = "#activities";

    } catch (error) {
        activityMessage.style.color = "red";
        activityMessage.textContent = "Cannot connect to server";
    }
}

function clearActivityForm() {
    editingId = 0;

    document.getElementById("title").value = "";
    document.getElementById("description").value = "";
    document.getElementById("cause").value = "";
    document.getElementById("location").value = "";
    document.getElementById("activityDate").value = "";
    document.getElementById("startTime").value = "";
    document.getElementById("endTime").value = "";
    document.getElementById("capacity").value = "";

    formTitle.textContent = "Create Activity";
    saveActivityBtn.textContent = "Create Activity";
    cancelEditBtn.style.display = "none";
}

cancelEditBtn.addEventListener("click", () => {
    clearActivityForm();
    activityMessage.textContent = "";
});

async function deleteActivity(id) {
    if (!confirm("Are you sure you want to delete this activity?")) {
        return;
    }

    try {
        const res = await fetch(`${API}/activities/${id}`, {
            method: "DELETE",
            credentials: "include"
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        if (res.ok) {
            activityMessage.style.color = "green";
            activityMessage.textContent = data.message;

            if (editingId === id) {
                clearActivityForm();
            }

            getActivities();

        } else {
            activityMessage.style.color = "red";
            activityMessage.textContent = data.message;
        }

        window.location.href = "#activities";

    } catch (error) {
        activityMessage.style.color = "red";
        activityMessage.textContent = "Cannot connect to server";
    }
}

async function startPage() {
    const isAdmin = await loadUser();

    if (isAdmin) {
        getActivities();
    }
}

startPage();