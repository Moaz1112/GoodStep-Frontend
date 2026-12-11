const API = `http://${window.location.hostname || '127.0.0.1'}:5000`;

function esc(value) {
    const d = document.createElement('div');
    d.textContent = value ?? '';
    return d.innerHTML;
}

function formatTime(time) {
    return time[0] + time[1] + time[2] + time[3] + time[4];
}