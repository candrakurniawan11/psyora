
import { saveRecord } from "./realtime.js";

const questions = [
    "Saya merasa sulit untuk menenangkan diri.",
    "Saya menyadari mulut saya terasa kering.",
    "Saya merasa tidak dapat merasakan perasaan positif sama sekali.",
    "Saya mengalami kesulitan bernapas (misalnya napas cepat atau sesak) tanpa aktivitas fisik.",
    "Saya merasa sulit untuk memulai melakukan sesuatu.",
    "Saya cenderung bereaksi berlebihan terhadap suatu situasi.",
    "Saya merasa gemetar (misalnya pada tangan).",
    "Saya merasa menggunakan banyak energi untuk merasa tenang.",
    "Saya khawatir terhadap situasi yang membuat saya mungkin panik dan mempermalukan diri sendiri.",
    "Saya merasa tidak memiliki sesuatu yang dapat dinantikan.",
    "Saya merasa gelisah.",
    "Saya merasa sulit untuk bersantai.",
    "Saya merasa sedih dan murung.",
    "Saya tidak dapat menoleransi apa pun yang menghalangi saya melanjutkan kegiatan.",
    "Saya merasa hampir panik.",
    "Saya tidak dapat merasa antusias terhadap apa pun.",
    "Saya merasa diri saya tidak berharga.",
    "Saya merasa mudah tersinggung.",
    "Saya menyadari detak jantung saya meningkat tanpa aktivitas fisik (misalnya jantung berdebar).",
    "Saya merasa takut tanpa alasan yang jelas.",
    "Saya merasa hidup tidak berarti."
];

const subscales = {
    Depresi: {
        ids: [3, 5, 10, 13, 16, 17, 21],
        ranges: [
            [0, 9, "Normal"],
            [10, 13, "Ringan"],
            [14, 20, "Sedang"],
            [21, 27, "Berat"],
            [28, 99, "Sangat berat"]
        ]
    },

    Kecemasan: {
        ids: [2, 4, 7, 9, 15, 19, 20],
        ranges: [
            [0, 7, "Normal"],
            [8, 9, "Ringan"],
            [10, 14, "Sedang"],
            [15, 19, "Berat"],
            [20, 99, "Sangat berat"]
        ]
    },

    Stres: {
        ids: [1, 6, 8, 11, 12, 14, 18],
        ranges: [
            [0, 14, "Normal"],
            [15, 18, "Ringan"],
            [19, 25, "Sedang"],
            [26, 33, "Berat"],
            [34, 99, "Sangat berat"]
        ]
    }
};

export function renderMaincheck(container, user) {

    const panel = document.createElement("section");
    panel.className = "panel";

    const title = document.createElement("h3");
    title.textContent = "Maincheck · Refleksi Diri";
    panel.append(title);

    const description = document.createElement("p");
    description.textContent =
        "Baca setiap pernyataan dan pilih angka yang paling menggambarkan dirimu selama seminggu terakhir.";
    panel.append(description);

    const scaleInfo = document.createElement("p");
    scaleInfo.className = "muted";
    scaleInfo.textContent =
        "0 = Tidak sesuai sama sekali | 1 = Kadang-kadang | 2 = Sering | 3 = Sangat sering";
    panel.append(scaleInfo);

    const answers = {};

    questions.forEach((question, index) => {

        const number = index + 1;

        const questionBox = document.createElement("div");
        questionBox.className = "question";

        const text = document.createElement("p");
        text.textContent = `${number}. ${question}`;
        questionBox.append(text);

        const options = document.createElement("div");
        options.className = "choices";

        [0, 1, 2, 3].forEach(value => {

            const button = document.createElement("button");
            button.type = "button";
            button.className = "choice";
            button.textContent = value;

            button.addEventListener("click", () => {

                answers[number] = value;

                options.querySelectorAll("button").forEach(btn => {
                    btn.classList.toggle(
                        "selected",
                        Number(btn.textContent) === value
                    );
                });

            });

            options.append(button);
        });

        questionBox.append(options);
        panel.append(questionBox);
    });

    const result = document.createElement("div");
    panel.append(result);

    const submit = document.createElement("button");
    submit.type = "button";
    submit.className = "btn pink";
    submit.textContent = "Lihat Hasil Refleksi";

    submit.addEventListener("click", async () => {

        if (Object.keys(answers).length !== 21) {
            alert("Masih ada pernyataan yang belum dijawab.");
            return;
        }

        const scores = {};

        Object.entries(subscales).forEach(([name, config]) => {

            const rawScore = config.ids.reduce(
                (total, id) => total + answers[id],
                0
            );

            const score = rawScore * 2;

            const category = config.ranges.find(
                range => score >= range[0] && score <= range[1]
            )[2];

            scores[name] = {
                score,
                category
            };
        });

        result.replaceChildren();

        const heading = document.createElement("h3");
        heading.textContent = "Ringkasan Hasil Refleksi";
        result.append(heading);

        Object.entries(scores).forEach(([name, value]) => {

            const item = document.createElement("p");
            item.textContent =
                `${name}: ${value.score} · ${value.category}`;

            result.append(item);
        });

        const note = document.createElement("p");
        note.className = "muted";
        note.textContent =
            "Kategori mengikuti rentang interpretasi DASS-21 dengan skor subskala dikalikan dua. Hasil ini bukan diagnosis medis.";

        result.append(note);

        const warning = document.createElement("p");
        warning.className = "alert";
        warning.textContent =
            "Jika kamu mengalami tekanan emosional yang berat, pertimbangkan untuk berkonsultasi dengan psikolog atau tenaga kesehatan profesional. Jika kamu masih remaja, ajak orang dewasa tepercaya untuk mendampingi.";

        result.append(warning);

        try {

            submit.disabled = true;
            submit.textContent = "Menyimpan...";

            await saveRecord(user, "Maincheck", {
                answers,
                scores
            });

            const success = document.createElement("p");
            success.className = "success";
            success.textContent =
                "Hasil refleksi berhasil disimpan ke Firebase.";

            result.append(success);

        } catch (error) {

            console.error(error);

            alert("Gagal menyimpan hasil. Periksa koneksi Firebase.");

        } finally {

            submit.disabled = false;
            submit.textContent = "Lihat Hasil Refleksi";
        }

    });

    panel.append(submit);
    container.append(panel);
}
