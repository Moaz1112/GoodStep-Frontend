const reportForm = document.getElementById("reportForm");
const reportMessage = document.getElementById("reportMessage");
const reportsResult = document.getElementById("reportsResult");

const clearFiltersBtn = document.getElementById("clearFiltersBtn");

async function getReports() {
    reportsResult.textContent = "Loading reports...";
    reportMessage.textContent = "";

    const date = document.getElementById("reportDate").value;
    const cause = document.getElementById("reportCause").value.trim();

    try {
        const res = await fetch(`${API}/reservations/reports`, {
            method: "GET",
            credentials: "include"
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        if (!res.ok) {
            reportsResult.textContent = data.message;
            return;
        }

        reportsResult.innerHTML = "";

        let totalReports = 0;

        data.data.forEach(report => {
            const activityDate =
                new Date(report.ACTIVITY_DATE).toLocaleDateString("en-CA");

            if (date && activityDate !== date) {
                return;
            }

            if (cause && report.CAUSE !== cause) {
                return;
            }

            const card = document.createElement("div");
            card.className = "activity-card";

            card.innerHTML = `
                <h3>${esc(report.TITLE)}</h3>
                <p>Cause: ${esc(report.CAUSE)}</p>
                <p>Date: ${esc(new Date(report.ACTIVITY_DATE).toLocaleDateString("en-GB"))}</p>
                <p>Volunteer Capacity: ${esc(report.CAPACITY)}</p>
                <p>Attended Volunteers: <strong>${esc(report.ATTENDED_VOLUNTEERS)}</strong></p>
            `;

            reportsResult.appendChild(card);

            totalReports++;
        });

        reportMessage.textContent = "Total Activities: " + totalReports;

        if (totalReports === 0) {
            reportsResult.textContent = "No matching reports found";
        }

    } catch (error) {
        reportsResult.textContent = "Cannot connect to server";
    }
}

reportForm.addEventListener("submit", (e) => {
    e.preventDefault();

    getReports();
});

clearFiltersBtn.addEventListener("click", () => {
    document.getElementById("reportDate").value = "";
    document.getElementById("reportCause").value = "";

    getReports();
});

async function startPage() {
    const isAdmin = await loadUser();

    if (isAdmin) {
        getReports();
    }
}

startPage();