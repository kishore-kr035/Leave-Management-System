// Default user
const defaultUser = {
    username: "admin",
    password: "1234"
};

// Auto login if already logged in
window.onload = function () {
    let user = localStorage.getItem("user");
    if (user) {
        showDashboard(user);
    }
};

// Login
function login() {
    let user = document.getElementById("username").value.trim();
    let pass = document.getElementById("password").value.trim();

    if (!user || !pass) {
        alert("Please enter username and password");
        return;
    }

    if (user === defaultUser.username && pass === defaultUser.password) {
        localStorage.setItem("user", user);
        showDashboard(user);
    } else {
        alert("Invalid Login");
    }
}

// Show dashboard
function showDashboard(user) {
    document.getElementById("loginDiv").style.display = "none";
    document.getElementById("dashboard").style.display = "block";
    document.getElementById("user").innerText = user;
    loadLeaves();
}

// Apply Leave
function applyLeave() {
    let type = document.getElementById("type").value.trim();
    let from = document.getElementById("from").value;
    let to = document.getElementById("to").value;
    let reason = document.getElementById("reason").value.trim();

    if (!type || !from || !to || !reason) {
        alert("All fields are required!");
        return;
    }

    let leave = {
        username: localStorage.getItem("user"),
        type,
        from,
        to,
        reason,
        status: "Pending"
    };

    let leaves = JSON.parse(localStorage.getItem("leaves")) || [];
    leaves.push(leave);
    localStorage.setItem("leaves", JSON.stringify(leaves));

    alert("Leave Applied Successfully");

    // Clear form
    document.getElementById("type").value = "";
    document.getElementById("from").value = "";
    document.getElementById("to").value = "";
    document.getElementById("reason").value = "";

    loadLeaves();
}

// Load Leaves (only logged user)
function loadLeaves() {
    let user = localStorage.getItem("user");
    let leaves = JSON.parse(localStorage.getItem("leaves")) || [];
    let list = document.getElementById("leaveList");

    list.innerHTML = "";

    let userLeaves = leaves.filter(l => l.username === user);

    if (userLeaves.length === 0) {
        list.innerHTML = "<p>No leaves found</p>";
        return;
    }

    userLeaves.forEach((l, index) => {
        list.innerHTML += `
            <div style="border:1px solid #ccc; padding:10px; margin:5px;">
                <b>${l.type}</b><br>
                ${l.from} → ${l.to}<br>
                Reason: ${l.reason}<br>
                Status: ${l.status}<br>
                <button onclick="deleteLeave(${index})">Delete</button>
            </div>
        `;
    });
}

// Delete Leave
function deleteLeave(index) {
    let leaves = JSON.parse(localStorage.getItem("leaves")) || [];
    leaves.splice(index, 1);
    localStorage.setItem("leaves", JSON.stringify(leaves));
    loadLeaves();
}

// Logout
function logout() {
    localStorage.removeItem("user");
    location.reload();
}

// Download PDF
function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    let user = localStorage.getItem("user");
    let leaves = JSON.parse(localStorage.getItem("leaves")) || [];
    let userLeaves = leaves.filter(l => l.username === user);

    doc.setFontSize(16);
    doc.text("Leave Report", 20, 20);

    let y = 30;

    userLeaves.forEach((l, i) => {
        doc.setFontSize(12);
        doc.text(`Type: ${l.type}`, 20, y); y += 8;
        doc.text(`Date: ${l.from} to ${l.to}`, 20, y); y += 8;
        doc.text(`Reason: ${l.reason}`, 20, y); y += 8;
        doc.text(`Status: ${l.status}`, 20, y); y += 12;
    });

    doc.save("Leave_Report.pdf");
}