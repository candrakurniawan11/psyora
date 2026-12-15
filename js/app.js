
import { initAuth } from "./auth.js";
import {
    initRealtime,
    initUsersRealtime,
    saveRecord
} from "./realtime.js";
import { renderMaincheck } from "./maincheck.js";

const view = document.getElementById("view");

let currentUser = null;
let currentProfile = {};
let currentRole = null;
let currentPage = "home";

let latestRecords = [];
let latestUsers = [];

// ===============================
// LOGIN BERHASIL
// ===============================

initAuth((user, profile, role) => {
    currentUser = user;
    currentProfile = profile || {};
    currentRole = role;

    const dataButton = document.querySelector('[data-page="data"]');
    const trackButton = document.querySelector('[data-page="trackme"]');

    if (dataButton) {
        dataButton.classList.toggle("hidden", role !== "admin");
    }

    if (trackButton) {
        trackButton.classList.toggle("hidden", role === "admin");
    }

    // Realtime aktivitas
    initRealtime(user, (records) => {
        latestRecords = records || [];

        if (currentRole === "admin" && currentPage === "data") {
            renderUsers();
        }
    });

    // Realtime data akun khusus admin
    if (role === "admin") {
        initUsersRealtime(user, (users) => {
            latestUsers = users || [];

            if (currentPage === "data") {
                renderUsers();
            }
        });
    }

    showPage("home");
});

// ===============================
// NAVIGASI
// ===============================

document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => {
        const page = button.dataset.page;

        if (!page) return;
        if (page === "data" && currentRole !== "admin") return;
        if (page === "trackme" && currentRole === "admin") return;

        showPage(page);
    });
});

// ===============================
// PINDAH HALAMAN
// ===============================

function showPage(page) {
    currentPage = page;

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    switch (page) {
        case "home":
            renderHome();
            break;

        case "account":
            renderAccount();
            break;

        case "data":
            if (currentRole === "admin") {
                renderUsers();
            }
            break;

        case "trackme":
            if (currentRole !== "admin") {
                renderActivities();
            }
            break;

        default:
            renderHome();
    }
}

// ===============================
// DASHBOARD HOME
// ===============================

function renderHome() {
    view.innerHTML = `
        <section class="welcome-banner">
            <h1>
                ${currentRole === "admin"
                    ? "Dashboard Admin"
                    : "Hai, selamat datang di PSYORA"}
            </h1>

            <p>
                ${currentRole === "admin"
                    ? "Data akun dan aktivitas pengguna."
                    : "PSYORA Psychological Wellness for Teens"}
            </p>
        </section>

        <h2 class="section-title">Jelajahi PSYORA</h2>

        <div class="grid">

            <button class="tile" data-feature="Mood Tracker">
                <span class="emoji">🌤️</span>
                <strong>Mood Tracker</strong>
                <small>Kenali perasaanmu hari ini.</small>
            </button>

            <button class="tile" data-feature="FYI Corner">
                <span class="emoji">💡</span>
                <strong>FYI Corner</strong>
                <small>Informasi dan edukasi kesehatan mental.</small>
            </button>

            <button class="tile" data-feature="Support Corner">
                <span class="emoji">💬</span>
                <strong>Support Corner</strong>
                <small>Kenali dukungan yang kamu butuhkan.</small>
            </button>

            <button class="tile" data-feature="Relaksasi">
                <span class="emoji">🫧</span>
                <strong>Relaksasi</strong>
                <small>Coba latihan napas 4-4-6.</small>
            </button>

            <button class="tile" data-feature="Sleep Pattern">
                <span class="emoji">🌙</span>
                <strong>Sleep Pattern</strong>
                <small>Catat durasi dan pola tidurmu.</small>
            </button>

            <button class="tile" data-feature="Maincheck">
                <span class="emoji">📝</span>
                <strong>Maincheck</strong>
                <small>Refleksi diri lewat 21 pernyataan.</small>
            </button>

        </div>
    `;

    view.querySelectorAll("[data-feature]").forEach(button => {
        button.addEventListener("click", () => {
            openFeature(button.dataset.feature);
        });
    });
}

// ===============================
// FITUR PSYORA
// ===============================

function openFeature(type) {

    if (type === "Maincheck") {
        view.innerHTML = `
            <button id="backMaincheck" class="btn light">
                ← Kembali
            </button>

            <div id="maincheckContainer"></div>
        `;

        document.getElementById("backMaincheck")
            .addEventListener("click", renderHome);

        const container = document.getElementById("maincheckContainer");
        renderMaincheck(container, currentUser);
        return;
    }

    if (type === "FYI Corner") {
        view.innerHTML = `
            <section class="panel">
                <h2>💡 FYI Corner</h2>

                <p>
                    Menjaga kesehatan mental sama pentingnya
                    dengan menjaga kesehatan fisik.
                </p>

                <p>
                    Beristirahat, bercerita kepada orang tepercaya,
                    dan mengenali emosi merupakan langkah awal
                    merawat kesejahteraan diri.
                </p>

                <button id="backBtn" class="btn light">
                    ← Kembali
                </button>
            </section>
        `;

        document.getElementById("backBtn")
            .addEventListener("click", renderHome);

        return;
    }

    if (type === "Relaksasi") {
        view.innerHTML = `
            <section class="panel">
                <h2>🫧 Relaksasi</h2>

                <p>Latihan napas sederhana 4-4-6.</p>

                <ol>
                    <li>Tarik napas selama 4 detik.</li>
                    <li>Tahan napas selama 4 detik.</li>
                    <li>Buang napas selama 6 detik.</li>
                </ol>

                <p>Ulangi dengan nyaman. Jangan dipaksakan.</p>

                <button id="backBtn" class="btn light">
                    ← Kembali
                </button>
            </section>
        `;

        document.getElementById("backBtn")
            .addEventListener("click", renderHome);

        return;
    }

    // Fitur dengan penyimpanan catatan
    view.innerHTML = `
        <section class="panel">
            <h2>${escapeHTML(type)}</h2>

            <p class="muted">
                Silakan isi informasi berikut.
            </p>

            <div class="field">
                <label>Catatan</label>

                <textarea
                    id="recordNote"
                    placeholder="Tuliskan catatanmu di sini..."
                ></textarea>
            </div>

            <button id="saveBtn" class="btn pink full">
                Simpan Catatan
            </button>

            <button id="backBtn" class="btn light full">
                Kembali
            </button>

            <p id="saveMessage" class="success hidden"></p>
        </section>
    `;

    document.getElementById("backBtn")
        .addEventListener("click", renderHome);

    document.getElementById("saveBtn")
        .addEventListener("click", async () => {

            const note = document.getElementById("recordNote").value.trim();
            const message = document.getElementById("saveMessage");
            const saveButton = document.getElementById("saveBtn");

            if (!note) {
                alert("Silakan isi catatan terlebih dahulu.");
                return;
            }

            saveButton.disabled = true;
            saveButton.textContent = "Menyimpan...";

            try {
                await saveRecord(currentUser, type, {
                    note: note
                });

                message.textContent = "Catatan berhasil disimpan.";
                message.classList.remove("hidden");

            } catch (error) {
                console.error(error);
                alert("Gagal menyimpan: " + error.message);

            } finally {
                saveButton.disabled = false;
                saveButton.textContent = "Simpan Catatan";
            }
        });
}

// ===============================
// AKTIVITAS PENGGUNA
// ===============================

function renderActivities() {
    const myRecords = latestRecords.filter(record =>
        record.uid === currentUser?.uid
    );

    view.innerHTML = `
        <h2 class="section-title">Aktivitas Saya</h2>

        <section class="panel">
            <div id="activityList"></div>
        </section>
    `;

    const list = document.getElementById("activityList");

    if (!myRecords.length) {
        list.textContent = "Belum ada aktivitas.";
        return;
    }

    myRecords.forEach(record => {
        const item = document.createElement("div");
        item.className = "history-item";

        const title = document.createElement("strong");
        title.textContent = record.type || "Aktivitas";

        const detail = document.createElement("p");
        detail.textContent = record.data?.note || "Data aktivitas tersimpan.";

        const date = document.createElement("small");
        date.textContent = record.date
            ? new Date(record.date).toLocaleString("id-ID")
            : "";

        item.append(title, detail, date);
        list.appendChild(item);
    });
}

// ===============================
// PROFIL AKUN
// ===============================

function renderAccount() {
    view.innerHTML = `
        <h2 class="section-title">Akun Saya</h2>

        <section class="panel">
            <h3>${escapeHTML(
                currentProfile.name ||
                currentUser.displayName ||
                "Pengguna PSYORA"
            )}</h3>

            <p class="muted">
                ${escapeHTML(currentUser.email || "")}
            </p>

            <p>Usia: ${escapeHTML(currentProfile.age ?? "-")}</p>

            <p>
                Jenis Kelamin:
                ${escapeHTML(currentProfile.gender || "-")}
            </p>

            <p>
                Mode:
                ${currentRole === "admin" ? "Admin" : "Personal"}
            </p>
        </section>
    `;
}

// ===============================
// DATA PENGGUNA ADMIN
// ===============================

function renderUsers() {
    if (currentRole !== "admin") return;

    view.innerHTML = `
        <section class="welcome-banner">
            <h1>Dashboard Admin</h1>
            <p>Data akun dan aktivitas pengguna.</p>
        </section>

        <section class="panel">
            <h2>Data Pengguna</h2>

            <p class="muted">
                Data diperbarui otomatis melalui Firebase Realtime Database.
            </p>

            <div class="user-summary">
                <div>
                    <h3>Total Pengguna Terdaftar</h3>
                    <small>Data akun yang tersimpan di Firebase</small>
                </div>

                <p class="user-count">${latestUsers.length}</p>
            </div>

            <div class="export-buttons">

                <button id="refreshUsers" class="refresh-btn">
                    ↻ Muat Ulang Data
                </button>

                <button id="exportWord" class="export-btn">
                    Export Word
                </button>

                <button id="exportExcel" class="export-btn">
                    Export Excel
                </button>

            </div>

            <div class="table-container">
                <table id="usersTable">
                    <thead>
                        <tr>
                            <th>No</th>
                            <th>Nama</th>
                            <th>Usia</th>
                            <th>Jenis Kelamin</th>
                            <th>Email</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${
                            latestUsers.length
                                ? latestUsers.map((user, index) => `
                                    <tr>
                                        <td>${index + 1}</td>
                                        <td>${escapeHTML(user.name)}</td>
                                        <td>${escapeHTML(user.age)}</td>
                                        <td>${escapeHTML(user.gender)}</td>
                                        <td>${escapeHTML(user.email)}</td>
                                    </tr>
                                `).join("")
                                : `
                                    <tr>
                                        <td colspan="5" style="text-align:center">
                                            Belum ada data pengguna.
                                        </td>
                                    </tr>
                                `
                        }
                    </tbody>
                </table>
            </div>
        </section>
    `;

    document.getElementById("refreshUsers")
        .addEventListener("click", () => {
            renderUsers();
        });

    document.getElementById("exportWord")
        .addEventListener("click", exportWord);

    document.getElementById("exportExcel")
        .addEventListener("click", exportExcel);
}

// ===============================
// EXPORT WORD
// ===============================

function exportWord() {
    if (!latestUsers.length) {
        alert("Belum ada data pengguna untuk diekspor.");
        return;
    }

    const rows = latestUsers.map((user, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(user.name)}</td>
            <td>${escapeHTML(user.age)}</td>
            <td>${escapeHTML(user.gender)}</td>
            <td>${escapeHTML(user.email)}</td>
        </tr>
    `).join("");

    const content = `
    <html>
    <head>
        <meta charset="UTF-8">

        <style>
            body {
                font-family: Arial, sans-serif;
                color: #243653;
            }

            h2 {
                text-align: center;
                color: #193c70;
            }

            p {
                text-align: center;
                color: #666666;
            }

            table {
                width: 100%;
                border-collapse: collapse;
            }

            th {
                background-color: #d91668;
                color: white;
                padding: 10px;
                border: 1px solid #cccccc;
            }

            td {
                padding: 9px;
                border: 1px solid #cccccc;
            }
        </style>
    </head>

    <body>
        <h2>DATA PENGGUNA PSYORA</h2>

        <p>
            Laporan Data Pengguna PSYORA Psychological Wellness
        </p>

        <p>
            Jumlah Pengguna: ${latestUsers.length}
        </p>

        <table>
            <thead>
                <tr>
                    <th>No</th>
                    <th>Nama</th>
                    <th>Usia</th>
                    <th>Jenis Kelamin</th>
                    <th>Email</th>
                </tr>
            </thead>

            <tbody>
                ${rows}
            </tbody>
        </table>

        <p>Dokumen dibuat otomatis oleh sistem PSYORA.</p>
    </body>
    </html>
    `;

    const blob = new Blob(
        ["\ufeff", content],
        { type: "application/msword" }
    );

    downloadFile(blob, "Data_Pengguna_PSYORA.doc");
}

// ===============================
// EXPORT EXCEL
// ===============================

function exportExcel() {
    if (!latestUsers.length) {
        alert("Belum ada data pengguna untuk diekspor.");
        return;
    }

    const rows = latestUsers.map((user, index) => `
        <tr>
            <td class="center">${index + 1}</td>
            <td>${escapeHTML(user.name)}</td>
            <td class="center">${escapeHTML(user.age)}</td>
            <td class="center">${escapeHTML(user.gender)}</td>
            <td>${escapeHTML(user.email)}</td>
        </tr>
    `).join("");

    const excelContent = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">

    <head>
        <meta charset="UTF-8">

        <style>
            body {
                font-family: Arial, sans-serif;
            }

            table {
                border-collapse: collapse;
                width: 100%;
            }

            .title {
                background-color: #193c70;
                color: white;
                font-size: 18pt;
                font-weight: bold;
                text-align: center;
                height: 35px;
            }

            .subtitle {
                color: #555555;
                font-size: 10pt;
                text-align: center;
            }

            th {
                background-color: #d91668;
                color: white;
                font-weight: bold;
                text-align: center;
                border: 1px solid #b7bfd0;
                padding: 10px;
            }

            td {
                border: 1px solid #b7bfd0;
                padding: 9px;
                font-size: 10pt;
            }

            .center {
                text-align: center;
            }

            .info {
                background-color: #edf2ff;
                font-weight: bold;
            }
        </style>
    </head>

    <body>
        <table>
            <colgroup>
                <col width="55">
                <col width="190">
                <col width="90">
                <col width="150">
                <col width="260">
            </colgroup>

            <tr>
                <td colspan="5" class="title">
                    DATA PENGGUNA PSYORA
                </td>
            </tr>

            <tr>
                <td colspan="5" class="subtitle">
                    Laporan Data Pengguna - PSYORA Psychological Wellness
                </td>
            </tr>

            <tr>
                <td colspan="5" class="info">
                    Jumlah Pengguna: ${latestUsers.length}
                </td>
            </tr>

            <tr>
                <th>No</th>
                <th>Nama</th>
                <th>Usia</th>
                <th>Jenis Kelamin</th>
                <th>Email</th>
            </tr>

            ${rows}

            <tr>
                <td colspan="5" class="subtitle">
                    Dokumen dibuat otomatis oleh sistem PSYORA.
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;

    const blob = new Blob(
        ["\ufeff", excelContent],
        {
            type: "application/vnd.ms-excel;charset=utf-8;"
        }
    );

    downloadFile(blob, "Data_Pengguna_PSYORA.xls");
}

// ===============================
// DOWNLOAD FILE
// ===============================

function downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ===============================
// KEAMANAN TEKS
// ===============================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}
