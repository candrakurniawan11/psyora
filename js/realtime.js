
import {
    ref,
    set,
    onValue
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

import { db } from "./firebase.js";

const ADMIN_UID = "stnWFVQ3nkNygXVgfcZJ8ICn2a42";

let unsubscribeRecords = null;
let unsubscribeUsers = null;

// ===============================
// MENGHENTIKAN REALTIME
// ===============================
export function stopRealtime() {
    if (unsubscribeRecords) {
        unsubscribeRecords();
        unsubscribeRecords = null;
    }

    if (unsubscribeUsers) {
        unsubscribeUsers();
        unsubscribeUsers = null;
    }
}

// ===============================
// REALTIME AKTIVITAS
// ===============================
export function initRealtime(user, onUpdate) {
    if (unsubscribeRecords) {
        unsubscribeRecords();
        unsubscribeRecords = null;
    }

    const isAdmin = user.uid === ADMIN_UID;

    const databasePath = isAdmin
        ? "psyora_records"
        : `psyora_records/${user.uid}`;

    const databaseRef = ref(db, databasePath);

    unsubscribeRecords = onValue(
        databaseRef,
        (snapshot) => {
            const records = [];

            if (snapshot.exists()) {
                const result = snapshot.val();

                if (isAdmin) {
                    Object.entries(result).forEach(([uid, userRecords]) => {
                        if (userRecords && typeof userRecords === "object") {
                            Object.values(userRecords).forEach((record) => {
                                records.push({
                                    ...record,
                                    uid: record.uid || uid
                                });
                            });
                        }
                    });
                } else {
                    Object.values(result).forEach((record) => {
                        records.push(record);
                    });
                }
            }

            records.sort((a, b) => {
                return new Date(b.date) - new Date(a.date);
            });

            onUpdate(records);
        },
        (error) => {
            console.error("Realtime aktivitas error:", error);
        }
    );

    console.log("PSYORA Realtime aktivitas aktif:", databasePath);
}

// ===============================
// REALTIME DATA PENGGUNA
// ===============================
export function initUsersRealtime(user, onUpdate) {
    if (user.uid !== ADMIN_UID) {
        console.error("Akses data pengguna hanya untuk admin.");
        return;
    }

    if (unsubscribeUsers) {
        unsubscribeUsers();
        unsubscribeUsers = null;
    }

    const usersRef = ref(db, "psyora_profiles");

    unsubscribeUsers = onValue(
        usersRef,
        (snapshot) => {
            const users = [];

            if (snapshot.exists()) {
                const result = snapshot.val();

                Object.entries(result).forEach(([uid, profile]) => {
                    if (profile && typeof profile === "object") {
                        users.push({
                            uid,
                            name: profile.name || "-",
                            age: profile.age ?? "-",
                            gender: profile.gender || "-",
                            email: profile.email || "-"
                        });
                    }
                });
            }

            users.sort((a, b) =>
                String(a.name).localeCompare(String(b.name), "id")
            );

            onUpdate(users);
        },
        (error) => {
            console.error("Realtime data pengguna error:", error);
        }
    );

    console.log("PSYORA Realtime data pengguna aktif.");
}

// ===============================
// MENYIMPAN DATA
// ===============================
export async function saveRecord(user, type, data) {
    if (!user || !user.uid) {
        throw new Error("Pengguna belum login.");
    }

    const recordId = `${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 9)}`;

    const record = {
        id: recordId,
        uid: user.uid,
        user: user.email,
        type,
        data,
        date: new Date().toISOString()
    };

    await set(
        ref(db, `psyora_records/${user.uid}/${recordId}`),
        record
    );

    return record;
}
