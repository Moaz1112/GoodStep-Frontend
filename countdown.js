const days = document.getElementById("days");
const hours = document.getElementById("hours");
const minutes = document.getElementById("minutes");
const seconds = document.getElementById("seconds");
const countdownMessage = document.getElementById("countdownMessage");

async function getCountdown() {
    try {
        const res = await fetch(`${API}/countdown`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        if (res.ok) {
            days.textContent = data.data.days;
            hours.textContent = data.data.hours;
            minutes.textContent = data.data.minutes;
            seconds.textContent = data.data.seconds;

            countdownMessage.textContent = "";
        } else {
            countdownMessage.textContent = "Countdown unavailable";
        }
    } catch (error) {
        countdownMessage.textContent = "Cannot connect to server";
    }

    setTimeout(getCountdown, 1000);
}

getCountdown();