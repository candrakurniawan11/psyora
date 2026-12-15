
import { saveRecord } from "./realtime.js";

// ==========================================
// MINI MINDHEAR YOUTH SCALE V.1
// ==========================================

const QUESTIONS = {
    A: [
        "Dalam 2 minggu terakhir, saya sering merasa khawatir atau tidak tenang, tegang, deg-degan, dan gelisah terutama terhadap hal-hal negatif atau yang belum tentu terjadi.",

        "Dalam 2 minggu terakhir, saya berpikir berlebihan dan tidak bisa mengendalikan diri, terutama terhadap hal-hal negatif atau yang belum tentu terjadi.",

        "Dalam 2 minggu terakhir, saya sulit tidur dan berkonsentrasi terutama saat memikirkan hal-hal negatif yang belum tentu terjadi."
    ],

    B: [
        "Dalam 2 minggu terakhir, saya sering merasa sedih atau tertekan padahal tidak ada penyebab yang jelas.",

        "Dalam 2 minggu terakhir, saya tidak tertarik lagi dengan kegiatan atau hal-hal yang biasanya saya suka.",

        "Dalam 2 minggu terakhir, saya merasa sering capek, sulit tidur, dan sulit fokus saat belajar atau melakukan kegiatan."
    ]
};

// ==========================================
// INTERPRETASI BERDASARKAN PEDOMAN DOSEN
// ==========================================

function calculateDomain(answers) {
    const score = answers.reduce((total, answer) => {
        return total + (answer === "Ya" ? 1 : 0);
    }, 0);

    const question1 = answers[0] === "Ya";
    const question3 = answers[2] === "Ya";

    let category;
    let interpretation;

    if (!question1 && !question3) {
        category = "Tidak menunjukkan kemungkinan gejala";
        interpretation = "Tidak menunjukkan kemungkinan gejala";
    } else if (question1 && question3) {
        category = "Kemungkinan gejala berat";
        interpretation = "Menunjukkan kemungkinan gejala berat";
    } else {
        category = "Kemungkinan gejala ringan";
        interpretation = "Menunjukkan kemungkinan gejala ringan";
    }

    return {
        score,
        maxScore: 3,
        category,
        interpretation
    };
}

// ==========================================
// STYLE MAINcheck
// ==========================================

function addMaincheckStyles() {
    if (document.getElementById("mmy-scale-style")) return;

    const style = document.createElement("style");
    style.id = "mmy-scale-style";

    style.textContent = `
        .mmy-intro {
            background: #fff1f6;
            border-left: 4px solid #d91668;
            border-radius: 12px;
            padding: 16px;
            line-height: 1.7;
            color: #34415b;
            margin: 16px 0 22px;
        }

        .mmy-domain {
            border: 1px solid #e5e8f0;
            border-radius: 16px;
            padding: 18px;
            margin: 20px 0;
            background: #fff;
        }

        .mmy-domain h3 {
            color: #193c70;
            margin: 0 0 6px;
        }

        .mmy-domain-description {
            color: #788399;
            font-size: 13px;
            margin-bottom: 20px;
        }

        .mmy-question {
            padding: 16px 0;
            border-top: 1px solid #edf0f5;
        }

        .mmy-question p {
            color: #263650;
            line-height: 1.7;
            font-weight: 600;
            margin: 0 0 13px;
        }

        .mmy-number {
            color: #d91668;
            font-weight: 800;
        }

        .mmy-options {
            display: flex;
            gap: 12px;
        }

        .mmy-option {
            flex: 1;
            padding: 12px;
            border: 1px solid #dce2ed;
            background: #fff;
            border-radius: 11px;
            color: #34415b;
            font-weight: 700;
            cursor: pointer;
        }

        .mmy-option.selected {
            background: #fff0f6;
            border: 2px solid #d91668;
            color: #c3155d;
        }

        .mmy-submit {
            width: 100%;
            border: none;
            border-radius: 12px;
            padding: 15px;
            background: #d91668;
            color: white;
            font-weight: 800;
            font-size: 15px;
            cursor: pointer;
            margin-top: 15px;
        }

        .mmy-submit:disabled {
            opacity: .6;
            cursor: not-allowed;
        }

        .mmy-result {
            margin-top: 24px;
            padding: 18px;
            border-radius: 16px;
            background: #f4f6fb;
        }

        .mmy-result-card {
            background: white;
            border-radius: 12px;
            padding: 16px;
            margin: 12px 0;
            border-left: 4px solid #d91668;
        }

        .mmy-result-card h4 {
            color: #193c70;
            margin: 0 0 8px;
        }

        .mmy-score {
            font-size: 25px;
            font-weight: 800;
            color: #d91668;
        }

        .mmy-category {
            font-weight: 800;
            color: #263650;
            margin-top: 8px;
        }

        .mmy-disclaimer {
            background: #fff8e9;
            border-radius: 12px;
            padding: 14px;
            line-height: 1.7;
            color: #72551c;
            font-size: 13px;
            margin-top: 16px;
        }

        .mmy-success {
            color: #21834b;
            font-weight: 700;
            margin-top: 12px;
        }

        @media(max-width:480px) {
            .mmy-domain {
                padding: 14px;
            }

            .mmy-question p {
                font-size: 14px;
            }
        }
    `;

    document.head.appendChild(style);
}

// ==========================================
// RENDER MAINcheck
// ==========================================

export function renderMaincheck(container, user) {
    addMaincheckStyles();

    const answers = {
        A: [null, null, null],
        B: [null, null, null]
    };

    container.innerHTML = "";

    const intro = document.createElement("div");
    intro.className = "mmy-intro";
    intro.innerHTML = `
        <strong>Mini MindHEAR Youth Scale V.1 (MMYS V.1)</strong>

        <p>
            Bacalah setiap pertanyaan dengan saksama.
            Pilih jawaban yang paling sesuai dengan apa yang
            kamu rasakan atau alami dalam 2 (dua) minggu terakhir.
        </p>

        <strong>Petunjuk:</strong>
        <p>
            Pilih salah satu jawaban, Ya atau Tidak,
            pada setiap pertanyaan.
        </p>
    `;

    container.appendChild(intro);

    // ======================================
    // MEMBUAT PERTANYAAN
    // ======================================

    function createDomain(domain, title, description) {
        const section = document.createElement("section");
        section.className = "mmy-domain";

        const heading = document.createElement("h3");
        heading.textContent = title;

        const subtitle = document.createElement("p");
        subtitle.className = "mmy-domain-description";
        subtitle.textContent = description;

        section.append(heading, subtitle);

        QUESTIONS[domain].forEach((question, index) => {
            const questionBox = document.createElement("div");
            questionBox.className = "mmy-question";

            const questionText = document.createElement("p");

            const number = document.createElement("span");
            number.className = "mmy-number";
            number.textContent = `${index + 1}. `;

            questionText.append(
                number,
                document.createTextNode(question)
            );

            const options = document.createElement("div");
            options.className = "mmy-options";

            ["Ya", "Tidak"].forEach(value => {
                const button = document.createElement("button");

                button.type = "button";
                button.className = "mmy-option";
                button.textContent = value;

                button.addEventListener("click", () => {
                    answers[domain][index] = value;

                    options.querySelectorAll("button").forEach(item => {
                        item.classList.toggle(
                            "selected",
                            item.textContent === value
                        );
                    });
                });

                options.appendChild(button);
            });

            questionBox.append(questionText, options);
            section.appendChild(questionBox);
        });

        return section;
    }

    const domainA = createDomain(
        "A",
        "SKALA A — ANSIETAS",
        "3 pertanyaan untuk mengidentifikasi kemungkinan gejala kecemasan."
    );

    const domainB = createDomain(
        "B",
        "SKALA B — DEPRESI",
        "3 pertanyaan untuk mengidentifikasi kemungkinan gejala depresi."
    );

    container.append(domainA, domainB);

    // ======================================
    // TOMBOL HASIL
    // ======================================

    const submitButton = document.createElement("button");
    submitButton.type = "button";
    submitButton.className = "mmy-submit";
    submitButton.textContent = "Lihat Hasil Skrining";

    container.appendChild(submitButton);

    const resultContainer = document.createElement("div");
    container.appendChild(resultContainer);

    // ======================================
    // PROSES HASIL DAN SIMPAN FIREBASE
    // ======================================

    submitButton.addEventListener("click", async () => {
        const unansweredA = answers.A.filter(value => value === null).length;
        const unansweredB = answers.B.filter(value => value === null).length;

        if (unansweredA + unansweredB > 0) {
            alert(
                `Masih ada ${unansweredA + unansweredB} pertanyaan yang belum dijawab. Silakan lengkapi semua pertanyaan.`
            );
            return;
        }

        if (!user) {
            alert("Sesi pengguna tidak ditemukan. Silakan login kembali.");
            return;
        }

        const anxiety = calculateDomain(answers.A);
        const depression = calculateDomain(answers.B);

        const scores = {
            Ansietas: {
                score: anxiety.score,
                category: anxiety.category
            },

            Depresi: {
                score: depression.score,
                category: depression.category
            }
        };

        submitButton.disabled = true;
        submitButton.textContent = "Menyimpan hasil...";

        try {
            await saveRecord(user, "Maincheck", {
                instrument: "Mini MindHEAR Youth Scale V.1 (MMYS V.1)",
                answers: {
                    A: [...answers.A],
                    B: [...answers.B]
                },
                scores
            });

            renderResult(
                resultContainer,
                anxiety,
                depression
            );

            submitButton.textContent = "Hasil Berhasil Disimpan";

        } catch (error) {
            console.error("Gagal menyimpan Maincheck:", error);

            alert(
                "Hasil skrining gagal disimpan ke Firebase. Silakan coba lagi."
            );

            submitButton.disabled = false;
            submitButton.textContent = "Lihat Hasil Skrining";
        }
    });
}

// ==========================================
// TAMPILKAN HASIL
// ==========================================

function renderResult(container, anxiety, depression) {
    container.innerHTML = "";

    const result = document.createElement("section");
    result.className = "mmy-result";

    const heading = document.createElement("h3");
    heading.textContent = "Hasil Skrining MMYS V.1";

    const description = document.createElement("p");
    description.textContent =
        "Berikut merupakan ringkasan hasil jawaban pada masing-masing domain.";

    result.append(heading, description);

    result.appendChild(
        createResultCard(
            "Skala A — Ansietas",
            anxiety
        )
    );

    result.appendChild(
        createResultCard(
            "Skala B — Depresi",
            depression
        )
    );

    const disclaimer = document.createElement("div");
    disclaimer.className = "mmy-disclaimer";

    disclaimer.textContent =
        "Hasil ini merupakan skrining awal, bukan diagnosis medis atau psikologis. Jika kamu merasa terganggu, mengalami tekanan emosional, atau membutuhkan bantuan, bicarakan dengan orang dewasa tepercaya, guru BK, psikolog, atau tenaga profesional.";

    const success = document.createElement("p");
    success.className = "mmy-success";
    success.textContent =
        "✓ Hasil skrining berhasil disimpan ke akun PSYORA.";

    result.append(disclaimer, success);
    container.appendChild(result);

    result.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function createResultCard(title, data) {
    const card = document.createElement("div");
    card.className = "mmy-result-card";

    const heading = document.createElement("h4");
    heading.textContent = title;

    const score = document.createElement("div");
    score.className = "mmy-score";
    score.textContent = `${data.score} / 3`;

    const category = document.createElement("p");
    category.className = "mmy-category";
    category.textContent = data.interpretation;

    card.append(heading, score, category);

    return card;
}
