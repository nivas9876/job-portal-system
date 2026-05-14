const BASE_URL = "http://localhost:8080/api";

let allJobs = [];

// ================= REGISTER =================
function register() {
    fetch(`${BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value,
            role: "USER"
        })
    })
    .then(res => res.text())
    .then(data => {
        alert(data);
        window.location.href = "index.html";
    });
}

// ================= LOGIN (UPDATED) =================
function login() {
    fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        })
    })
    .then(res => {
        if (!res.ok) {
            throw new Error("Invalid credentials");
        }
        return res.json(); // 🔥 IMPORTANT
    })
    .then(user => {

        // Save user
        localStorage.setItem("userId", user.id);
        localStorage.setItem("role", user.role);

        alert("Login Successful");

        // Redirect
        if (user.role === "ADMIN") {
            window.location.href = "admin-dashboard.html";
        } else {
            window.location.href = "jobs.html";
        }
    })
    .catch(err => {
        alert("Login failed ❌");
        console.error(err);
    });
}

// ================= FETCH JOBS =================
function fetchJobs() {
    fetch(`${BASE_URL}/jobs/all`)
    .then(res => res.json())
    .then(data => {
        allJobs = data;
        displayJobs(data);
    });
}

// ================= DISPLAY JOBS =================
function displayJobs(jobs) {
    let html = "";

    if (jobs.length === 0) {
        html = `<h5 class="text-white text-center">No jobs found 😢</h5>`;
    }

    jobs.forEach(job => {
        html += `
        <div class="col-md-4 mb-4">
          <div class="card job-card shadow">
            <div class="card-body">

              <h5 class="card-title">${job.title}</h5>
              <p class="mb-1"><strong>${job.company}</strong></p>
              <span class="badge bg-secondary mb-2">${job.location}</span>
              <p class="text-success">₹${job.salary}</p>
              <p class="text-muted">${job.description || "No description available"}</p>

              <input type="file" id="resume_${job.id}" class="form-control mb-2">

              <button class="btn btn-success w-100"
                onclick="applyJob(${job.id})">
                Apply Now 🚀
              </button>

            </div>
          </div>
        </div>`;
    });

    document.getElementById("jobs").innerHTML = html;
}
// ================= SEARCH =================
function searchJobs() {
    const keyword = document.getElementById("search").value.toLowerCase();

    const filtered = allJobs.filter(job =>
        job.title.toLowerCase().includes(keyword) ||
        job.company.toLowerCase().includes(keyword)
    );

    displayJobs(filtered);
}

function applyJob(jobId) {
    const userId = localStorage.getItem("userId");

    const fileInput = document.getElementById("resume_" + jobId);
    const file = fileInput.files[0];

    if (!file) {
        alert("Please upload resume ❌");
        return;
    }

    const formData = new FormData();
    formData.append("userId", userId);
    formData.append("jobId", jobId);
    formData.append("file", file);

    fetch("http://localhost:8080/api/applications/apply", {
        method: "POST",
        body: formData
    })
    .then(res => res.text())
    .then(data => alert(data))
    .catch(err => console.error(err));
}
// ================= LOGOUT =================
function logout() {
    localStorage.clear();
    window.location.href = "index.html";
}

// ================= ADMIN LOGIN =================
// (optional separate page, but now not needed)
// because main login already handles ADMIN role
function adminLogin() {
    login(); // reuse same login
}