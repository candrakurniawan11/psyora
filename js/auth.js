
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    updateProfile,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    ref,
    set,
    get
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

import { auth, db } from "./firebase.js";
import { stopRealtime } from "./realtime.js";

// UID ADMIN PSYORA KELAS 16
const ADMIN_UID = "stnWFVQ3nkNygXVgfcZJ8ICn2a42";

// MODE LOGIN
let selectedMode = "user";

export function initAuth(onLogin) {

    const loginBox = document.getElementById("login");
    const loginCard = loginBox.querySelector(".login-card");
    const registerBox = document.getElementById("registerBox");

    const loginBtn = document.getElementById("loginBtn");
    const registerBtn = document.getElementById("registerBtn");

    const showRegister = document.getElementById("showRegister");
    const showLogin = document.getElementById("showLogin");
    const logoutBtn = document.getElementById("logoutBtn");

    const personalMode = document.getElementById("personalMode");
    const adminMode = document.getElementById("adminMode");
    const registerLink = document.querySelector(".register-link");

    // MODE PERSONAL
    personalMode.addEventListener("click", () => {

        selectedMode = "user";

        personalMode.classList.add("active");
        adminMode.classList.remove("active");

        registerLink.classList.remove("hidden");
        registerBox.classList.add("hidden");
        loginCard.classList.remove("register-mode");

        document.getElementById("loginError").textContent = "";
    });

    // MODE ADMIN
    adminMode.addEventListener("click", () => {

        selectedMode = "admin";

        adminMode.classList.add("active");
        personalMode.classList.remove("active");

        registerLink.classList.add("hidden");
        registerBox.classList.add("hidden");
        loginCard.classList.remove("register-mode");

        document.getElementById("loginError").textContent = "";
    });

    // TAMPILKAN REGISTRASI
    showRegister.addEventListener("click", () => {

        if (selectedMode !== "user") return;

        registerBox.classList.remove("hidden");
        loginCard.classList.add("register-mode");

        document.getElementById("loginError").textContent = "";
        document.getElementById("regError").textContent = "";
    });

    // KEMBALI KE LOGIN
    showLogin.addEventListener("click", () => {

        registerBox.classList.add("hidden");
        loginCard.classList.remove("register-mode");

        document.getElementById("regError").textContent = "";
    });

    // LOGIN
    loginBtn.addEventListener("click", async () => {

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const error = document.getElementById("loginError");

        error.textContent = "";

        if (!email || !password) {
            error.textContent = "Email dan password wajib diisi.";
            return;
        }

        loginBtn.disabled = true;
        loginBtn.textContent = "Memproses...";

        let signedInUser = null;

        try {

            const result = await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            const user = result.user;
            signedInUser = user;

            const isAdmin = user.uid === ADMIN_UID;

            // VALIDASI MODE LOGIN
            if (selectedMode === "admin" && !isAdmin) {
                await signOut(auth);
                signedInUser = null;

                throw { code: "psyora/wrong-role" };
            }

            if (selectedMode === "user" && isAdmin) {
                await signOut(auth);
                signedInUser = null;

                throw { code: "psyora/admin-mode-required" };
            }

            const role = isAdmin ? "admin" : "user";

            // AMBIL PROFIL FIREBASE
            const snapshot = await get(
                ref(db, `psyora_profiles/${user.uid}`)
            );

            const profile = snapshot.exists()
                ? snapshot.val()
                : {};

            document.getElementById("userName").textContent =
                profile.name || user.displayName || user.email;

            document.getElementById("userRole").textContent =
                role === "admin" ? "Mode Admin" : "Mode Personal";

            loginBox.classList.add("hidden");
            document.getElementById("app").classList.remove("hidden");

            onLogin(user, profile, role);

        } catch (err) {

            console.error("Login error:", err);

            if (
                signedInUser &&
                auth.currentUser &&
                auth.currentUser.uid === signedInUser.uid
            ) {
                await signOut(auth).catch(console.error);
            }

            error.textContent = getErrorMessage(err);

        } finally {

            loginBtn.disabled = false;
            loginBtn.textContent = "Masuk";
        }
    });

    // REGISTRASI PERSONAL
    registerBtn.addEventListener("click", async () => {

        if (selectedMode !== "user") return;

        const name = document.getElementById("regName").value.trim();
        const ageValue = document.getElementById("regAge").value.trim();
        const age = Number(ageValue);
        const gender = document.getElementById("regGender").value;
        const email = document.getElementById("regEmail").value.trim();
        const password = document.getElementById("regPassword").value;

        const error = document.getElementById("regError");

        error.textContent = "";
        error.style.color = "";

        if (!name || !ageValue || !gender || !email || !password) {
            error.textContent = "Semua kolom wajib diisi.";
            return;
        }

        if (!Number.isInteger(age) || age < 1 || age > 100) {
            error.textContent = "Masukkan usia yang valid.";
            return;
        }

        if (password.length < 6) {
            error.textContent = "Password minimal 6 karakter.";
            return;
        }

        registerBtn.disabled = true;
        registerBtn.textContent = "Membuat akun...";

        let newUser = null;

        try {

            // BUAT AKUN FIREBASE
            const result = await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            const user = result.user;
            newUser = user;

            await updateProfile(user, {
                displayName: name
            });

            // SIMPAN PROFIL LENGKAP KE FIREBASE
            await set(
                ref(db, `psyora_profiles/${user.uid}`),
                {
                    name: name,
                    age: age,
                    gender: gender,
                    email: email,
                    createdAt: new Date().toISOString()
                }
            );

            // KELUAR SETELAH REGISTRASI
            await signOut(auth);
            newUser = null;

            registerBox.classList.add("hidden");
            loginCard.classList.remove("register-mode");

            document.getElementById("email").value = email;
            document.getElementById("password").value = "";

            document.getElementById("regName").value = "";
            document.getElementById("regAge").value = "";
            document.getElementById("regGender").value = "";
            document.getElementById("regEmail").value = "";
            document.getElementById("regPassword").value = "";

            error.style.color = "green";
            error.textContent =
                "Akun berhasil dibuat! Silakan login.";

        } catch (err) {

            console.error("Registration error:", err);

            // Jika profil gagal disimpan, jangan biarkan sesi tertinggal.
            if (
                newUser &&
                auth.currentUser &&
                auth.currentUser.uid === newUser.uid
            ) {
                await signOut(auth).catch(console.error);
            }

            error.style.color = "#b4233c";
            error.textContent = getErrorMessage(err);

        } finally {

            registerBtn.disabled = false;
            registerBtn.textContent = "Buat Akun";
        }
    });

    // LOGOUT
    logoutBtn.addEventListener("click", async () => {

        try {

            stopRealtime();

            await signOut(auth);

            document.getElementById("app").classList.add("hidden");
            loginBox.classList.remove("hidden");

            registerBox.classList.add("hidden");
            loginCard.classList.remove("register-mode");

            selectedMode = "user";

            personalMode.classList.add("active");
            adminMode.classList.remove("active");

            registerLink.classList.remove("hidden");

            document.getElementById("email").value = "";
            document.getElementById("password").value = "";

            document.getElementById("loginError").textContent = "";
            document.getElementById("regError").textContent = "";

        } catch (err) {

            console.error("Logout error:", err);
            alert("Gagal logout: " + getErrorMessage(err));
        }
    });
}

// PESAN ERROR
function getErrorMessage(error) {

    const messages = {

        "auth/invalid-email":
            "Format email tidak valid.",

        "auth/user-not-found":
            "Akun tidak ditemukan.",

        "auth/wrong-password":
            "Password yang kamu masukkan salah.",

        "auth/invalid-credential":
            "Email atau password salah.",

        "auth/email-already-in-use":
            "Email sudah terdaftar.",

        "auth/weak-password":
            "Password minimal 6 karakter.",

        "auth/network-request-failed":
            "Koneksi internet bermasalah.",

        "auth/too-many-requests":
            "Terlalu banyak percobaan. Coba lagi nanti.",

        "PERMISSION_DENIED":
            "Akses database ditolak. Periksa Firebase Rules.",

        "psyora/wrong-role":
            "Akun ini bukan akun Admin PSYORA.",

        "psyora/admin-mode-required":
            "Akun Admin harus masuk melalui mode Admin."
    };

    return messages[error.code] ||
        error.message ||
        "Terjadi kesalahan.";
}
