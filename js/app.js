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

let relaxationTimer = null;
let relaxationRunning = false;

// ==========================================
// STYLE TAMBAHAN FITUR
// ==========================================

function addFeatureStyles() {
    if (document.getElementById("psyora-feature-styles")) return;

    const style = document.createElement("style");
    style.id = "psyora-feature-styles";

    style.textContent = `
        .feature-panel {
            background: #fff;
            border-radius: 18px;
            padding: 22px;
            margin: 18px 0;
            box-shadow: 0 8px 25px rgba(20,40,80,.07);
        }

        .feature-description {
            color: #69758b;
            line-height: 1.7;
            margin-bottom: 18px;
        }

        .mood-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0,1fr));
            gap: 12px;
            margin: 18px 0;
        }

        .mood-option {
            border: 1px solid #e0e5ef;
            background: #fff;
            border-radius: 14px;
            padding: 15px 8px;
            cursor: pointer;
            color: #243653;
            font-size: 14px;
        }

        .mood-option.selected,
        .choice-option.selected {
            border: 2px solid #d91668;
            background: #fff0f6;
            font-weight: 700;
        }

        .choice-list {
            display: grid;
            gap: 10px;
            margin: 14px 0 20px;
        }

        .choice-option {
            padding: 13px;
            border: 1px solid #dfe5ef;
            border-radius: 12px;
            background: white;
            text-align: left;
            cursor: pointer;
            color: #243653;
        }

        .feature-textarea,
        .feature-input,
        .feature-select {
            width: 100%;
            box-sizing: border-box;
            padding: 13px;
            border: 1px solid #dce2ed;
            border-radius: 12px;
            margin: 8px 0 16px;
            font: inherit;
            background: white;
        }

        .feature-textarea {
            min-height: 100px;
            resize: vertical;
        }

        .feature-label {
            display: block;
            font-weight: 700;
            color: #243653;
            margin-top: 14px;
        }

        .feature-button {
            border: none;
            border-radius: 12px;
            padding: 13px 18px;
            cursor: pointer;
            font-weight: 700;
            margin: 5px 5px 5px 0;
        }

        .feature-primary {
            background: #d91668;
            color: white;
        }

        .feature-secondary {
            background: #edf1f8;
            color: #243653;
        }

        .feature-button:disabled {
            opacity: .6;
            cursor: not-allowed;
        }

        .feature-message {
            color: #21834b;
            font-weight: 700;
            margin-top: 14px;
        }

        .poster-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0,1fr));
            gap: 12px;
            margin-top: 18px;
        }

        .poster-card {
            border: 1px solid #e2e6ef;
            background: white;
            padding: 8px;
            border-radius: 14px;
            cursor: pointer;
            color: #243653;
        }

        .poster-card img {
            display: block;
            width: 100%;
            height: auto;
            border-radius: 10px;
        }

        .poster-card strong {
            display: block;
            padding: 9px 3px 3px;
            font-size: 13px;
        }

        .poster-lightbox {
            position: fixed;
            inset: 0;
            z-index: 9999;
            background: rgba(9,22,48,.94);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 18px;
            overflow: auto;
        }

        .poster-lightbox img {
            max-width: 95%;
            max-height: 78vh;
            object-fit: contain;
            border-radius: 12px;
        }

        .poster-lightbox h3 {
            color: white;
            text-align: center;
        }

        .breathing-area {
            display: grid;
            place-items: center;
            padding: 20px;
        }

        .breathing-circle {
            width: 175px;
            height: 175px;
            border-radius: 50%;
            background: linear-gradient(135deg,#193c70,#d91668);
            box-shadow: 0 0 0 14px rgba(217,22,104,.08);
            transform: scale(.65);
            transition: transform 1s linear;
        }

        .breathing-phase {
            text-align: center;
            font-size: 20px;
            font-weight: 800;
            color: #193c70;
            margin: 12px 0;
        }

        .history-item {
            border-left: 3px solid #d91668;
            padding: 8px 0 10px 13px;
            margin: 12px 0;
        }

        .history-item p {
            margin: 6px 0;
            color: #59667c;
        }

        .history-item small {
            color: #8a94a6;
        }

        .user-summary {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            padding: 15px;
            border-radius: 14px;
            background: #f4f6fb;
            margin: 15px 0;
        }

        .user-count {
            font-size: 30px;
            font-weight: 800;
            color: #d91668;
        }

        .export-buttons {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin: 15px 0;
        }

        .export-btn,
        .refresh-btn {
            border: 0;
            border-radius: 10px;
            padding: 11px 14px;
            cursor: pointer;
            font-weight: 700;
            background: #193c70;
            color: white;
        }

        .table-container {
            overflow-x: auto;
        }

        .table-container table {
            width: 100%;
            border-collapse: collapse;
            min-width: 550px;
        }

        .table-container th,
        .table-container td {
            padding: 11px;
            border: 1px solid #e0e5ed;
            text-align: left;
        }

        .table-container th {
            background: #193c70;
            color: white;
        }

        @media (min-width: 650px) {
            .mood-grid {
                grid-template-columns: repeat(4, minmax(0,1fr));
            }

            .poster-grid {
                grid-template-columns: repeat(4, minmax(0,1fr));
            }
        }
    `;

    document.head.appendChild(style);
}

addFeatureStyles();

// ==========================================
// LOGIN DAN SINKRONISASI
// ==========================================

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

    initRealtime(user, (records) => {
        latestRecords = records || [];

        if (currentPage === "trackme" && currentRole !== "admin") {
            renderActivities();
        }

        if (currentPage === "data" && currentRole === "admin") {
            renderUsers();
        }
    });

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

// ==========================================
// NAVIGASI
// ==========================================

document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => {
        const page = button.dataset.page;

        if (!page) return;
        if (page === "data" && currentRole !== "admin") return;
        if (page === "trackme" && currentRole === "admin") return;

        stopRelaxation();
        showPage(page);
    });
});

function showPage(page) {
    currentPage = page;

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    if (page === "home") renderHome();
    else if (page === "account") renderAccount();
    else if (page === "data" && currentRole === "admin") renderUsers();
    else if (page === "trackme" && currentRole !== "admin") renderActivities();
    else renderHome();
}

// ==========================================
// DASHBOARD HOME
// ==========================================

function renderHome() {
    stopRelaxation();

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
                <small>Skrining kesehatan mental melalui 6 pertanyaan.</small>
            </button>
        </div>
    `;

    view.querySelectorAll("[data-feature]").forEach(button => {
        button.addEventListener("click", () => {
            openFeature(button.dataset.feature);
        });
    });
}

// ==========================================
// KERANGKA HALAMAN FITUR
// ==========================================

function featureLayout(title, description = "") {
    view.innerHTML = `
        <button id="featureBack" class="feature-button feature-secondary">
            ← Kembali
        </button>

        <section class="feature-panel">
            <h2>${escapeHTML(title)}</h2>
            ${description
                ? `<p class="feature-description">${escapeHTML(description)}</p>`
                : ""}
            <div id="featureContent"></div>
        </section>
    `;

    document.getElementById("featureBack").addEventListener("click", () => {
        stopRelaxation();
        renderHome();
    });

    return document.getElementById("featureContent");
}

// ==========================================
// PEMBUKA FITUR
// ==========================================

function openFeature(type) {
    stopRelaxation();

    if (type === "Maincheck") {
        const container = featureLayout(
            "📝 Maincheck",
            "Jawablah pernyataan sesuai dengan keadaan yang kamu rasakan."
        );

        renderMaincheck(container, currentUser);
        return;
    }

    if (type === "Mood Tracker") {
        renderMoodTracker();
    } else if (type === "FYI Corner") {
        renderFYICorner();
    } else if (type === "Support Corner") {
        renderSupportCorner();
    } else if (type === "Relaksasi") {
        renderRelaxation();
    } else if (type === "Sleep Pattern") {
        renderSleepPattern();
    }
}
// ==========================================
// MOOD TRACKER
// ==========================================

function renderMoodTracker() {
    const content = featureLayout(
        "🌤️ Mood Tracker",
        "Bagaimana perasaanmu hari ini? Pilih perasaan yang paling mendekati. Tidak ada jawaban benar atau salah."
    );

    const moods = [
        "😊 Senang",
        "😌 Tenang",
        "😐 Biasa saja",
        "😟 Cemas",
        "😔 Sedih",
        "😤 Kesal",
        "😡 Marah",
        "😴 Lelah"
    ];

    let selectedMood = "";

    const grid = document.createElement("div");
    grid.className = "mood-grid";

    moods.forEach(mood => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "mood-option";
        button.textContent = mood;

        button.addEventListener("click", () => {
            selectedMood = mood;

            grid.querySelectorAll(".mood-option").forEach(item => {
                item.classList.toggle(
                    "selected",
                    item.textContent === mood
                );
            });
        });

        grid.appendChild(button);
    });

    const label = document.createElement("label");
    label.className = "feature-label";
    label.textContent = "Catatan tambahan (opsional)";

    const note = document.createElement("textarea");
    note.className = "feature-textarea";
    note.placeholder = "Ceritakan sedikit tentang perasaanmu hari ini...";

    const saveButton = document.createElement("button");
    saveButton.className = "feature-button feature-primary";
    saveButton.textContent = "Simpan Mood";

    const message = document.createElement("p");

    saveButton.addEventListener("click", async () => {
        if (!selectedMood) {
            alert("Pilih perasaanmu terlebih dahulu.");
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = "Menyimpan...";

        try {
            await saveRecord(currentUser, "Mood Tracker", {
                mood: selectedMood,
                note: note.value.trim()
            });

            message.className = "feature-message";
            message.textContent = "Mood berhasil disimpan ke Firebase.";

            note.value = "";
            selectedMood = "";

            grid.querySelectorAll(".mood-option").forEach(item => {
                item.classList.remove("selected");
            });

        } catch (error) {
            console.error(error);
            alert("Gagal menyimpan mood: " + error.message);
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Simpan Mood";
        }
    });

    content.append(grid, label, note, saveButton, message);
}

// ==========================================
// FYI CORNER - POSTER ASLI
// ==========================================

const POSTERS = [
    {
        title: "Tips Membangun Percaya Diri",
        src: "assets/images/posters/poster-1.jpg"
    },
    {
        title: "Gambaran Kesehatan Jiwa Menurut WHO",
        src: "assets/images/posters/poster-2.jpg"
    },
    {
        title: "Mengenal Kecemasan Remaja",
        src: "assets/images/posters/poster-3.jpg"
    },
    {
        title: "Kesehatan Jiwa Remaja Indonesia (I-NAMHS)",
        src: "assets/images/posters/poster-4.jpg"
    }
];

function renderFYICorner() {
    const content = featureLayout(
        "💡 FYI Corner",
        "Media informasi dan edukasi untuk mengenal kesehatan mental. Ketuk poster untuk melihat ukuran lebih besar."
    );

    const grid = document.createElement("div");
    grid.className = "poster-grid";

    POSTERS.forEach(poster => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "poster-card";

        const image = document.createElement("img");
        image.src = poster.src;
        image.alt = poster.title;
        image.loading = "lazy";

        const title = document.createElement("strong");
        title.textContent = poster.title;

        card.append(image, title);

        card.addEventListener("click", () => {
            openPoster(poster);
        });

        grid.appendChild(card);
    });

    content.appendChild(grid);
}

function openPoster(poster) {
    const overlay = document.createElement("div");
    overlay.className = "poster-lightbox";

    const title = document.createElement("h3");
    title.textContent = poster.title;

    const image = document.createElement("img");
    image.src = poster.src;
    image.alt = poster.title;

    const close = document.createElement("button");
    close.className = "feature-button feature-primary";
    close.textContent = "Tutup";

    close.addEventListener("click", () => overlay.remove());

    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            overlay.remove();
        }
    });

    overlay.append(title, image, close);
    document.body.appendChild(overlay);
}

// ==========================================
// SUPPORT CORNER
// ==========================================

function renderSupportCorner() {
    const content = featureLayout(
        "💬 Support Corner",
        "Jawablah beberapa pertanyaan berikut untuk mengenali dukungan yang mungkin kamu butuhkan. Jawabanmu akan tersimpan secara pribadi di akun PSYORA."
    );

    let need = "";
    let told = "";
    let listener = "";

    function createQuestion(title, options, onSelect) {
        const wrapper = document.createElement("div");

        const heading = document.createElement("p");
        heading.className = "feature-label";
        heading.textContent = title;

        const list = document.createElement("div");
        list.className = "choice-list";

        options.forEach(option => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "choice-option";
            button.textContent = option;

            button.addEventListener("click", () => {
                list.querySelectorAll("button").forEach(item => {
                    item.classList.remove("selected");
                });

                button.classList.add("selected");
                onSelect(option);
            });

            list.appendChild(button);
        });

        wrapper.append(heading, list);
        return wrapper;
    }

    const question1 = createQuestion(
        "1. Apakah kamu membutuhkan teman untuk bercerita?",
        ["Ya", "Tidak"],
        value => {
            need = value;
        }
    );

    const question2 = createQuestion(
        "2. Apakah kamu pernah menceritakan masalah kepada orang lain?",
        ["Ya", "Tidak"],
        value => {
            told = value;
            listener = "";

            const listenerArea = document.getElementById("listenerArea");

            if (listenerArea) {
                listenerArea.innerHTML = "";

                if (value === "Ya") {
                    listenerArea.appendChild(question3);
                }
            }
        }
    );

    const question3 = createQuestion(
        "3. Jika pernah, siapa yang pernah mendengarkan ceritamu?",
        [
            "Teman dekat",
            "Orang tua",
            "Guru BK",
            "Psikolog",
            "Belum pernah/lainnya"
        ],
        value => {
            listener = value;
        }
    );

    const listenerArea = document.createElement("div");
    listenerArea.id = "listenerArea";

    const saveButton = document.createElement("button");
    saveButton.className = "feature-button feature-primary";
    saveButton.textContent = "Simpan Jawaban";

    const message = document.createElement("p");

    saveButton.addEventListener("click", async () => {
        if (!need || !told) {
            alert("Silakan jawab pertanyaan pertama dan kedua.");
            return;
        }

        if (told === "Ya" && !listener) {
            alert("Silakan pilih siapa yang pernah mendengarkan ceritamu.");
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = "Menyimpan...";

        try {
            await saveRecord(currentUser, "Support Corner", {
                need,
                told,
                listener: told === "Ya" ? listener : "Tidak berlaku"
            });

            message.className = "feature-message";
            message.textContent = "Jawaban berhasil disimpan ke Firebase.";

        } catch (error) {
            console.error(error);
            alert("Gagal menyimpan jawaban: " + error.message);
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Simpan Jawaban";
        }
    });

    content.append(
        question1,
        question2,
        listenerArea,
        saveButton,
        message
    );
}

// ==========================================
// SLEEP PATTERN
// ==========================================

function renderSleepPattern() {
    const content = featureLayout(
        "🌙 Sleep Pattern",
        "Catat berapa lama kamu tidur. Informasi ini dapat membantumu mengenali kebiasaan tidur."
    );

    const label = document.createElement("label");
    label.className = "feature-label";
    label.textContent = "Berapa jam kamu tidur?";

    const input = document.createElement("input");
    input.type = "number";
    input.className = "feature-input";
    input.min = "0";
    input.max = "24";
    input.step = "0.5";
    input.placeholder = "Contoh: 7.5";

    const saveButton = document.createElement("button");
    saveButton.className = "feature-button feature-primary";
    saveButton.textContent = "Simpan Durasi Tidur";

    const message = document.createElement("p");

    saveButton.addEventListener("click", async () => {
        const hours = Number(input.value);

        if (
            input.value.trim() === "" ||
            !Number.isFinite(hours) ||
            hours < 0 ||
            hours > 24
        ) {
            alert("Masukkan durasi tidur antara 0 sampai 24 jam.");
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = "Menyimpan...";

        try {
            await saveRecord(currentUser, "Sleep Pattern", {
                hours
            });

            message.className = "feature-message";
            message.textContent = "Durasi tidur berhasil disimpan ke Firebase.";
            input.value = "";

        } catch (error) {
            console.error(error);
            alert("Gagal menyimpan durasi tidur: " + error.message);
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Simpan Durasi Tidur";
        }
    });

    content.append(label, input, saveButton, message);
}

// ==========================================
// RELAKSASI NAPAS 4-4-6
// ==========================================

function renderRelaxation() {
    const content = featureLayout(
        "🫧 Relaksasi",
        "Latihan napas sederhana untuk membantu tubuh lebih rileks. Lakukan dengan nyaman dan jangan dipaksakan."
    );

    const instruction = document.createElement("p");
    instruction.textContent =
        "Tarik napas 4 detik, tahan 4 detik, lalu buang napas 6 detik. Latihan dilakukan selama 3 siklus.";

    const breathingArea = document.createElement("div");
    breathingArea.className = "breathing-area";

    const circle = document.createElement("div");
    circle.className = "breathing-circle";

    breathingArea.appendChild(circle);

    const phase = document.createElement("div");
    phase.className = "breathing-phase";
    phase.textContent = "Siap memulai";

    const counter = document.createElement("p");
    counter.style.textAlign = "center";
    counter.textContent = "Siklus 0 dari 3";

    const startButton = document.createElement("button");
    startButton.className = "feature-button feature-primary";
    startButton.textContent = "Mulai Latihan";

    const stopButton = document.createElement("button");
    stopButton.className = "feature-button feature-secondary";
    stopButton.textContent = "Berhenti";
    stopButton.disabled = true;

    const message = document.createElement("p");

    let cycle = 0;
    let phaseIndex = 0;
    let remaining = 0;

    const phases = [
        { name: "Tarik Napas", seconds: 4, scale: "1" },
        { name: "Tahan Napas", seconds: 4, scale: "1" },
        { name: "Buang Napas", seconds: 6, scale: ".65" }
    ];

    function updateBreathing() {
        const current = phases[phaseIndex];

        phase.textContent = `${current.name} · ${remaining} detik`;
        counter.textContent = `Siklus ${cycle} dari 3`;

        circle.style.transform = `scale(${current.scale})`;
    }

    function nextBreathingStep() {
        remaining--;

        if (remaining <= 0) {
            phaseIndex++;

            if (phaseIndex >= phases.length) {
                phaseIndex = 0;
                cycle++;

                if (cycle >= 3) {
                    finishRelaxation();
                    return;
                }
            }

            remaining = phases[phaseIndex].seconds;
        }

        updateBreathing();
    }

    function startRelaxation() {
        if (relaxationRunning) return;

        relaxationRunning = true;
        cycle = 0;
        phaseIndex = 0;
        remaining = phases[0].seconds;

        message.textContent = "";
        startButton.disabled = true;
        stopButton.disabled = false;

        updateBreathing();

        relaxationTimer = setInterval(nextBreathingStep, 1000);
    }

    function finishRelaxation() {
        stopRelaxation();

        phase.textContent = "Latihan selesai 🌿";
        counter.textContent = "Kamu telah menyelesaikan 3 siklus.";
        circle.style.transform = "scale(.65)";

        startButton.disabled = false;
        stopButton.disabled = true;

        saveRecord(currentUser, "Relaksasi", {
            latihan: "Napas 4-4-6",
            siklus: 3
        })
            .then(() => {
                message.className = "feature-message";
                message.textContent = "Latihan selesai dan berhasil tersimpan ke Firebase.";
            })
            .catch(error => {
                console.error(error);
                message.textContent =
                    "Latihan selesai, tetapi data gagal disimpan: " + error.message;
            });
    }

    startButton.addEventListener("click", startRelaxation);

    stopButton.addEventListener("click", () => {
        stopRelaxation();

        phase.textContent = "Latihan dihentikan";
        circle.style.transform = "scale(.65)";

        startButton.disabled = false;
        stopButton.disabled = true;

        message.textContent = "Kamu dapat memulai latihan kembali kapan saja.";
    });

    content.append(
        instruction,
        breathingArea,
        phase,
        counter,
        startButton,
        stopButton,
        message
    );
}

function stopRelaxation() {
    if (relaxationTimer) {
        clearInterval(relaxationTimer);
        relaxationTimer = null;
    }

    relaxationRunning = false;
}
// ==========================================
// TRACK ME / AKTIVITAS PENGGUNA
// ==========================================

function renderActivities() {
    const myRecords = latestRecords
        .filter(record => record.uid === currentUser?.uid)
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    view.innerHTML = `
        <h2 class="section-title">Aktivitas Saya</h2>

        <section class="feature-panel">
            <p class="feature-description">
                Riwayat aktivitas yang kamu simpan di PSYORA.
                Data diperbarui secara otomatis melalui Firebase.
            </p>

            <div id="activityList"></div>
        </section>
    `;

    const list = document.getElementById("activityList");

    if (!myRecords.length) {
        list.innerHTML = `
            <p class="muted">
                Belum ada aktivitas yang tersimpan.
                Yuk, mulai gunakan fitur PSYORA!
            </p>
        `;
        return;
    }

    myRecords.forEach(record => {
        const item = document.createElement("div");
        item.className = "history-item";

        const title = document.createElement("strong");
        title.textContent = record.type || "Aktivitas";

        const detail = document.createElement("p");
        detail.textContent = getRecordDescription(record);

        const date = document.createElement("small");
        date.textContent = record.date
            ? new Date(record.date).toLocaleString("id-ID")
            : "";

        item.append(title, detail, date);
        list.appendChild(item);
    });
}

function getRecordDescription(record) {
    const data = record.data || {};

    switch (record.type) {
        case "Mood Tracker":
            return `Mood: ${data.mood || "-"}${data.note ? " | Catatan: " + data.note : ""}`;

        case "Support Corner":
            return [
                `Butuh teman bercerita: ${data.need || "-"}`,
                `Pernah bercerita: ${data.told || "-"}`,
                `Pendengar: ${data.listener || "-"}`
            ].join(" | ");

        case "Sleep Pattern":
            return `Durasi tidur: ${data.hours ?? "-"} jam`;

        case "Relaksasi":
            return `${data.latihan || "Latihan napas"} - ${data.siklus || 0} siklus`;

        case "Maincheck":
            return "Hasil refleksi diri Maincheck berhasil disimpan.";

        default:
            return data.note || "Data aktivitas berhasil tersimpan.";
    }
}

// ==========================================
// PROFIL AKUN
// ==========================================

function renderAccount() {
    view.innerHTML = `
        <h2 class="section-title">Akun Saya</h2>

        <section class="feature-panel">
            <h3>
                ${escapeHTML(
                    currentProfile.name ||
                    currentUser?.displayName ||
                    "Pengguna PSYORA"
                )}
            </h3>

            <p class="muted">
                ${escapeHTML(currentUser?.email || "")}
            </p>

            <hr>

            <p>
                <strong>Usia:</strong>
                ${escapeHTML(currentProfile.age ?? "-")}
            </p>

            <p>
                <strong>Jenis Kelamin:</strong>
                ${escapeHTML(currentProfile.gender || "-")}
            </p>

            <p>
                <strong>Mode:</strong>
                ${currentRole === "admin" ? "Admin" : "Personal"}
            </p>
        </section>
    `;
}

// ==========================================
// DASHBOARD ADMIN - DATA PENGGUNA
// ==========================================

function renderUsers() {
    if (currentRole !== "admin") return;

    view.innerHTML = `
        <section class="welcome-banner">
            <h1>Dashboard Admin</h1>
            <p>Data akun dan aktivitas pengguna PSYORA.</p>
        </section>

        <section class="feature-panel">
            <h2>Data Pengguna</h2>

            <p class="feature-description">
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

// ==========================================
// EXPORT WORD
// ==========================================



// ==========================================
// FUNGSI PENDUKUNG EXPORT WORD DAN EXCEL
// ==========================================

const MMYS_QUESTIONS = {
    A: [
        "Dalam 2 minggu terakhir, saya sering merasa khawatir atau tidak tenang, tegang, deg-degan, gelisah terutama terhadap hal-hal negatif atau yang belum tentu terjadi.",
        "Dalam 2 minggu terakhir, saya berpikir berlebihan dan tidak bisa mengendalikan diri, terutama terhadap hal-hal negatif atau yang belum tentu terjadi.",
        "Dalam 2 minggu terakhir, saya sulit tidur dan berkonsentrasi terutama saat memikirkan hal-hal negatif yang belum tentu terjadi."
    ],
    B: [
        "Dalam 2 minggu terakhir, saya sering merasa sedih atau tertekan padahal tidak ada penyebab yang jelas.",
        "Dalam 2 minggu terakhir, saya tidak tertarik lagi dengan kegiatan atau hal-hal yang biasanya saya suka.",
        "Dalam 2 minggu terakhir, saya merasa sering capek, sulit tidur, dan sulit fokus saat belajar atau melakukan kegiatan."
    ]
};

function getReportProfile(record) {
    return latestUsers.find(user => user.uid === record.uid) || {};
}

function getReportDate(date) {
    if (!date) return "-";

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
        ? "-"
        : parsed.toLocaleString("id-ID");
}

function getReportActivityDetails(record) {
    const data = record.data || {};

    switch (record.type) {
        case "Mood Tracker":
            return `
                <p><b>Mood:</b> ${escapeHTML(data.mood || "-")}</p>
                <p><b>Catatan:</b> ${escapeHTML(data.note || "Tidak ada catatan")}</p>
            `;

        case "Support Corner":
            return `
                <p><b>Membutuhkan teman bercerita:</b> ${escapeHTML(data.need || "-")}</p>
                <p><b>Pernah bercerita:</b> ${escapeHTML(data.told || "-")}</p>
                <p><b>Pendengar:</b> ${escapeHTML(data.listener || "-")}</p>
            `;

        case "Sleep Pattern":
            return `
                <p><b>Durasi tidur:</b> ${escapeHTML(data.hours ?? "-")} jam</p>
            `;

        case "Relaksasi":
            return `
                <p><b>Latihan:</b> ${escapeHTML(data.latihan || "-")}</p>
                <p><b>Jumlah siklus:</b> ${escapeHTML(data.siklus ?? "-")}</p>
            `;

        case "Maincheck": {
            const answers = data.answers || {};
            const scores = data.scores || {};

            const makeTable = (domain, title) => `
                <h4>${title}</h4>
                <table>
                    <tr>
                        <th>No.</th>
                        <th>Pernyataan</th>
                        <th>Jawaban</th>
                    </tr>
                    ${MMYS_QUESTIONS[domain].map((question, index) => `
                        <tr>
                            <td>${index + 1}</td>
                            <td>${escapeHTML(question)}</td>
                            <td>${escapeHTML(answers[domain]?.[index] || "-")}</td>
                        </tr>
                    `).join("")}
                </table>
            `;

            return `
                <p><b>Instrumen:</b> Mini MindHEAR Youth Scale V.1</p>

                ${makeTable("A", "Skala A — Ansietas")}
                ${makeTable("B", "Skala B — Depresi")}

                <h4>Ringkasan Hasil</h4>
                <table>
                    <tr>
                        <th>Domain</th>
                        <th>Skor</th>
                        <th>Interpretasi</th>
                    </tr>
                    <tr>
                        <td>Ansietas</td>
                        <td>${escapeHTML(scores.Ansietas?.score ?? "-")} / 3</td>
                        <td>${escapeHTML(scores.Ansietas?.category || "-")}</td>
                    </tr>
                    <tr>
                        <td>Depresi</td>
                        <td>${escapeHTML(scores.Depresi?.score ?? "-")} / 3</td>
                        <td>${escapeHTML(scores.Depresi?.category || "-")}</td>
                    </tr>
                </table>
            `;
        }

        default:
            return "<p>Detail aktivitas tidak tersedia.</p>";
    }
}


function exportWord() {
    if (!latestUsers.length) {
        alert("Belum ada data pengguna untuk diekspor.");
        return;
    }

    const users = [...latestUsers];
    const records = [...latestRecords].sort(
        (a, b) => new Date(b.date) - new Date(a.date)
    );

    const userRows = users.map((user, index) => `
        <tr>
            <td class="center">${index + 1}</td>
            <td>${escapeHTML(user.name || "-")}</td>
            <td class="center">${escapeHTML(user.age ?? "-")}</td>
            <td>${escapeHTML(user.gender || "-")}</td>
            <td>${escapeHTML(user.email || "-")}</td>
        </tr>
    `).join("");

    const activitySections = records.map((record, index) => {
        const profile = getReportProfile(record);

        return `
            <div class="activity-card">
                <h3>${index + 1}. ${escapeHTML(record.type || "Aktivitas")}</h3>

                <div class="activity-meta">
                    <p><b>Nama:</b> ${escapeHTML(profile.name || "Pengguna")}</p>
                    <p><b>Email:</b> ${escapeHTML(profile.email || "-")}</p>
                    <p><b>Tanggal:</b> ${escapeHTML(getReportDate(record.date))}</p>
                </div>

                ${getReportActivityDetails(record)}
            </div>
        `;
    }).join("");

    const content = `
    <html>
    <head>
        <meta charset="UTF-8">
        <style>
            body {
                font-family: Arial, sans-serif;
                color: #29364d;
                font-size: 10pt;
                line-height: 1.5;
            }

            h1 {
                color: #193c70;
                text-align: center;
                font-size: 22pt;
            }

            h2 {
                color: #193c70;
                border-bottom: 2px solid #d91668;
                padding-bottom: 7px;
                margin-top: 28px;
            }

            h3 {
                color: #c3155d;
                font-size: 12pt;
            }

            h4 {
                color: #193c70;
            }

            .cover {
                text-align: center;
                padding: 30px 10px;
                border-bottom: 3px solid #d91668;
            }

            .subtitle {
                color: #718096;
                text-align: center;
            }

            .summary {
                background: #fff0f6;
                padding: 15px;
                margin: 20px 0;
            }

            table {
                width: 100%;
                border-collapse: collapse;
                margin: 12px 0 20px;
            }

            th {
                background: #193c70;
                color: white;
                padding: 9px;
                border: 1px solid #cbd3df;
            }

            td {
                padding: 8px;
                border: 1px solid #d8dee8;
                vertical-align: top;
            }

            tr:nth-child(even) td {
                background: #f7f8fb;
            }

            .center {
                text-align: center;
            }

            .activity-card {
                border: 1px solid #e0e5ee;
                padding: 15px;
                margin: 16px 0;
                page-break-inside: avoid;
            }

            .activity-meta {
                background: #f7f8fb;
                padding: 10px;
                margin-bottom: 12px;
            }

            .note {
                background: #fff8e9;
                padding: 12px;
                margin-top: 22px;
            }

            .footer {
                color: #8993a4;
                text-align: center;
                margin-top: 25px;
            }
        </style>
    </head>

    <body>
        <div class="cover">
            <h1>LAPORAN REKAPITULASI PSYORA</h1>
            <p class="subtitle">Psychological Wellness for Teens</p>
            <p class="subtitle">Laporan Data Pengguna dan Aktivitas</p>
        </div>

        <h2>Ringkasan Laporan</h2>

        <div class="summary">
            <p><b>Total Pengguna:</b> ${users.length}</p>
            <p><b>Total Aktivitas:</b> ${records.length}</p>
            <p><b>Tanggal Laporan:</b> ${escapeHTML(new Date().toLocaleString("id-ID"))}</p>
        </div>

        <h2>1. Data Pengguna</h2>

        <table>
            <tr>
                <th>No.</th>
                <th>Nama</th>
                <th>Usia</th>
                <th>Jenis Kelamin</th>
                <th>Email</th>
            </tr>
            ${userRows}
        </table>

        <h2>2. Rekapitulasi Jawaban dan Aktivitas</h2>

        ${activitySections || "<p>Belum ada aktivitas.</p>"}

        <div class="note">
            <b>Catatan:</b>
            Hasil MMYS V.1 merupakan skrining awal,
            bukan diagnosis medis atau psikologis.
        </div>

        <div class="footer">
            PSYORA — Psychological Wellness for Teens
        </div>
    </body>
    </html>
    `;

    const blob = new Blob(
        ["\ufeff", content],
        { type: "application/msword" }
    );

    downloadFile(blob, "Laporan_Lengkap_PSYORA.doc");
}



// ==========================================
// EXPORT EXCEL
// ==========================================


function exportExcel() {
    if (!latestUsers.length) {
        alert("Belum ada data pengguna untuk diekspor.");
        return;
    }

    const users = [...latestUsers];
    const records = [...latestRecords].sort(
        (a, b) => new Date(b.date) - new Date(a.date)
    );

    // DATA PENGGUNA
    const userRows = users.map((user, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(user.name || "-")}</td>
            <td>${escapeHTML(user.age ?? "-")}</td>
            <td>${escapeHTML(user.gender || "-")}</td>
            <td>${escapeHTML(user.email || "-")}</td>
        </tr>
    `).join("");

    // REKAP AKTIVITAS
    const activityRows = records.map((record, index) => {
        const profile = getReportProfile(record);
        const data = record.data || {};

        let detail = "-";
        let answerA = "-";
        let answerB = "-";
        let anxietyScore = "-";
        let anxietyCategory = "-";
        let depressionScore = "-";
        let depressionCategory = "-";

        switch (record.type) {
            case "Mood Tracker":
                detail = `Mood: ${data.mood || "-"} | Catatan: ${data.note || "-"}`;
                break;

            case "Support Corner":
                detail = `Butuh teman: ${data.need || "-"} | Pernah bercerita: ${data.told || "-"} | Pendengar: ${data.listener || "-"}`;
                break;

            case "Sleep Pattern":
                detail = `Durasi tidur: ${data.hours ?? "-"} jam`;
                break;

            case "Relaksasi":
                detail = `Latihan: ${data.latihan || "-"} | Siklus: ${data.siklus ?? "-"}`;
                break;

            case "Maincheck": {
                const answers = data.answers || {};
                const scores = data.scores || {};

                answerA = (answers.A || []).join(" / ") || "-";
                answerB = (answers.B || []).join(" / ") || "-";

                anxietyScore = scores.Ansietas?.score ?? "-";
                anxietyCategory = scores.Ansietas?.category || "-";

                depressionScore = scores.Depresi?.score ?? "-";
                depressionCategory = scores.Depresi?.category || "-";

                detail = "Mini MindHEAR Youth Scale V.1";
                break;
            }
        }

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHTML(profile.name || "Pengguna")}</td>
                <td>${escapeHTML(profile.email || "-")}</td>
                <td>${escapeHTML(record.type || "-")}</td>
                <td>${escapeHTML(getReportDate(record.date))}</td>
                <td>${escapeHTML(detail)}</td>
                <td>${escapeHTML(answerA)}</td>
                <td>${escapeHTML(answerB)}</td>
                <td>${escapeHTML(anxietyScore)}</td>
                <td>${escapeHTML(anxietyCategory)}</td>
                <td>${escapeHTML(depressionScore)}</td>
                <td>${escapeHTML(depressionCategory)}</td>
            </tr>
        `;
    }).join("");

    // DETAIL JAWABAN MAINcheck
    const maincheckRows = records
        .filter(record => record.type === "Maincheck")
        .map(record => {
            const profile = getReportProfile(record);
            const answers = record.data?.answers || {};

            return ["A", "B"].map(domain => {
                return MMYS_QUESTIONS[domain].map((question, index) => `
                    <tr>
                        <td>${escapeHTML(profile.name || "Pengguna")}</td>
                        <td>${escapeHTML(profile.email || "-")}</td>
                        <td>Skala ${domain}</td>
                        <td>${index + 1}</td>
                        <td>${escapeHTML(question)}</td>
                        <td>${escapeHTML(answers[domain]?.[index] || "-")}</td>
                        <td>${escapeHTML(getReportDate(record.date))}</td>
                    </tr>
                `).join("");
            }).join("");
        }).join("");

    const excelContent = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">

    <head>
        <meta charset="UTF-8">

        <style>
            body {
                font-family: Arial, sans-serif;
                color: #29364d;
            }

            h1 {
                color: #193c70;
                text-align: center;
                font-size: 20pt;
            }

            h2 {
                color: #193c70;
                border-bottom: 2px solid #d91668;
                padding: 8px;
            }

            .subtitle {
                text-align: center;
                color: #64748b;
            }

            .info {
                background: #fff0f6;
                font-weight: bold;
                padding: 12px;
            }

            table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 25px;
            }

            th {
                background: #193c70;
                color: white;
                font-weight: bold;
                text-align: center;
                border: 1px solid #aebbd0;
                padding: 10px;
            }

            td {
                border: 1px solid #d4dbe6;
                padding: 9px;
                vertical-align: top;
            }

            .section-title {
                background: #d91668;
                color: white;
                font-weight: bold;
                padding: 10px;
            }
        </style>
    </head>

    <body>
        <h1>LAPORAN REKAPITULASI PSYORA</h1>
        <p class="subtitle">Psychological Wellness for Teens</p>
        <p class="subtitle">Laporan Data Pengguna dan Aktivitas</p>

        <table>
            <tr>
                <td class="info">Total Pengguna: ${users.length}</td>
                <td class="info">Total Aktivitas: ${records.length}</td>
                <td class="info">Tanggal: ${escapeHTML(new Date().toLocaleString("id-ID"))}</td>
            </tr>
        </table>

        <h2>1. Data Pengguna</h2>

        <table>
            <tr>
                <th>No.</th>
                <th>Nama</th>
                <th>Usia</th>
                <th>Jenis Kelamin</th>
                <th>Email</th>
            </tr>
            ${userRows}
        </table>

        <h2>2. Rekapitulasi Aktivitas</h2>

        <table>
            <tr>
                <th>No.</th>
                <th>Nama Pengguna</th>
                <th>Email</th>
                <th>Fitur</th>
                <th>Tanggal</th>
                <th>Detail Aktivitas</th>
                <th>Jawaban Skala A</th>
                <th>Jawaban Skala B</th>
                <th>Skor Ansietas</th>
                <th>Interpretasi Ansietas</th>
                <th>Skor Depresi</th>
                <th>Interpretasi Depresi</th>
            </tr>
            ${activityRows}
        </table>

        <h2>3. Detail Jawaban Maincheck MMYS V.1</h2>

        <table>
            <tr>
                <th>Nama</th>
                <th>Email</th>
                <th>Domain</th>
                <th>No.</th>
                <th>Pernyataan</th>
                <th>Jawaban</th>
                <th>Tanggal</th>
            </tr>

            ${maincheckRows || `
                <tr>
                    <td colspan="7">Belum ada data Maincheck.</td>
                </tr>
            `}
        </table>

        <p>
            Catatan: Hasil MMYS V.1 merupakan skrining awal,
            bukan diagnosis medis atau psikologis.
        </p>
    </body>
    </html>
    `;

    const blob = new Blob(
        ["\ufeff", excelContent],
        { type: "application/vnd.ms-excel;charset=utf-8;" }
    );

    downloadFile(blob, "Laporan_Lengkap_PSYORA.xls");
}


// ==========================================
// DOWNLOAD FILE
// ==========================================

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

// ==========================================
// KEAMANAN TEKS HTML
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}