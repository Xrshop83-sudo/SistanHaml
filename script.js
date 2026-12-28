const STORAGE_KEY = "sistan_haml_loads";
const DRIVER_KEY = "sistan_haml_driver";

let currentUser = null;
let loads = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

// حساب‌های ورود
const ACCOUNTS = {
    "Admin": {
        password: "123456",
        name: "مدیریت سیستان حمل",
        role: "company"
    },

    "driver1": {
        password: "Driver@123",
        name: "راننده شماره یک",
        role: "driver"
    }
};

function saveLoads() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loads));
    renderAll();
}

function toPersianNumber(number) {
    return Number(number || 0).toLocaleString("fa-IR");
}

// ورود کاربران
function login() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const account = ACCOUNTS[username];

    if (!account || account.password !== password) {
        document.getElementById("loginError").textContent =
            "نام کاربری یا رمز عبور اشتباه است.";
        return;
    }

    document.getElementById("loginError").textContent = "";

    currentUser = {
        username,
        name: account.name,
        role: account.role
    };

    document.getElementById("loginPanel").classList.add("hidden");
    document.getElementById("companyPanel").classList.add("hidden");
    document.getElementById("driverPanel").classList.add("hidden");

    if (account.role === "company") {
        document.getElementById("companyPanel").classList.remove("hidden");
    } else {
        document.getElementById("driverPanel").classList.remove("hidden");
        document.getElementById("driverWelcome").textContent =
            "خوش آمدی " + account.name;

        loadDriverInfo();
    }

    renderAll();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function showLogin() {
    document.getElementById("loginPanel").classList.remove("hidden");

    document.getElementById("loginPanel").scrollIntoView({
        behavior: "smooth"
    });
}

function logout() {
    currentUser = null;

    document.getElementById("companyPanel").classList.add("hidden");
    document.getElementById("driverPanel").classList.add("hidden");

    document.getElementById("username").value = "";
    document.getElementById("password").value = "";

    showLogin();
}

// ثبت بار
function addLoad() {
    if (!currentUser || currentUser.role !== "company") {
        alert("ابتدا وارد پنل شرکت شوید.");
        return;
    }

    const origin = document.getElementById("origin").value.trim();
    const destination = document.getElementById("destination").value.trim();
    const cargo = document.getElementById("cargo").value.trim();
    const weight = document.getElementById("weight").value.trim();
    const vehicle = document.getElementById("vehicle").value;
    const price = document.getElementById("price").value.trim();

    if (!origin || !destination || !cargo || !weight) {
        alert("لطفاً اطلاعات ضروری بار را کامل کنید.");
        return;
    }

    const load = {
        id: Date.now(),
        origin,
        destination,
        cargo,
        weight,
        vehicle,
        price,
        status: "available",
        driver: null,
        plate: null,
        createdAt: new Date().toLocaleDateString("fa-IR")
    };

    loads.unshift(load);

    saveLoads();

    document.getElementById("origin").value = "";
    document.getElementById("destination").value = "";
    document.getElementById("cargo").value = "";
    document.getElementById("weight").value = "";
    document.getElementById("price").value = "";

    alert("بار با موفقیت ثبت شد.");
}

// ذخیره مشخصات راننده
function saveDriverInfo() {
    if (!currentUser || currentUser.role !== "driver") {
        alert("ابتدا وارد پنل راننده شوید.");
        return;
    }

    const vehicle = document.getElementById("driverVehicle").value;
    const plate = document.getElementById("driverPlate").value.trim();

    if (!plate) {
        alert("لطفاً مشخصات خودرو را وارد کنید.");
        return;
    }

    const info = {
        name: currentUser.name,
        vehicle,
        plate
    };

    localStorage.setItem(
        DRIVER_KEY + "_" + currentUser.username,
        JSON.stringify(info)
    );

    alert("مشخصات خودرو ذخیره شد.");
}

function loadDriverInfo() {
    const info = JSON.parse(
        localStorage.getItem(DRIVER_KEY + "_" + currentUser.username) || "null"
    );

    if (!info) {
        document.getElementById("driverPlate").value = "";
        return;
    }

    document.getElementById("driverVehicle").value = info.vehicle;
    document.getElementById("driverPlate").value = info.plate;
}

// پذیرش بار
function acceptLoad(id) {
    if (!currentUser || currentUser.role !== "driver") {
        alert("این عملیات مخصوص راننده است.");
        return;
    }

    const info = JSON.parse(
        localStorage.getItem(DRIVER_KEY + "_" + currentUser.username) || "null"
    );

    if (!info) {
        alert("ابتدا مشخصات خودرو را ذخیره کنید.");
        return;
    }

    const load = loads.find(item => item.id === id);

    if (!load || load.status !== "available") {
        alert("این بار دیگر در دسترس نیست.");
        return;
    }

    load.status = "accepted";
    load.driver = currentUser.name;
    load.driverUsername = currentUser.username;
    load.plate = info.plate;
    load.driverVehicle = info.vehicle;

    saveLoads();

    alert("بار با موفقیت پذیرفته شد.");
}

// تغییر وضعیت بار توسط راننده
function updateStatus(id, status) {
    if (!currentUser || currentUser.role !== "driver") {
        alert("این عملیات مخصوص راننده است.");
        return;
    }

    const load = loads.find(item => item.id === id);

    if (!load || load.driverUsername !== currentUser.username) {
        alert("این بار متعلق به حساب شما نیست.");
        return;
    }

    if (
        !(
            (load.status === "accepted" && status === "transit") ||
            (load.status === "transit" && status === "done")
        )
    ) {
        alert("تغییر وضعیت امکان‌پذیر نیست.");
        return;
    }

    load.status = status;
    saveLoads();
}

// حذف بار بدون پاک کردن سابقه
function deleteLoad(id) {
    if (!currentUser || currentUser.role !== "company") {
        alert("این عملیات مخصوص شرکت است.");
        return;
    }

    const load = loads.find(item => item.id === id);

    if (!load) return;

    if (!confirm("این بار به وضعیت حذف‌شده تغییر کند؟")) return;

    load.status = "deleted";

    saveLoads();
}

// وضعیت بار
function statusInfo(status) {
    const statuses = {
        available: ["موجود", "status-available"],
        accepted: ["راننده پذیرفت", "status-accepted"],
        transit: ["در حال حمل", "status-transit"],
        done: ["تحویل‌شده", "status-done"],
        deleted: ["حذف‌شده", "status-deleted"]
    };

    return statuses[status] || ["نامشخص", ""];
}

// ساخت کارت بار
function loadCard(load, mode = "public") {
    const [statusText, statusClass] = statusInfo(load.status);

    let actions = "";

    if (mode === "driver" && load.status === "available") {
        actions = `
            <button class="accept-btn" onclick="acceptLoad(${load.id})">
                پذیرش بار
            </button>
        `;
    }

    if (
        mode === "driver" &&
        load.driverUsername === currentUser?.username &&
        load.status === "accepted"
    ) {
        actions = `
            <button class="progress-btn"
                onclick="updateStatus(${load.id}, 'transit')">
                شروع حمل
            </button>
        `;
    }

    if (
        mode === "driver" &&
        load.driverUsername === currentUser?.username &&
        load.status === "transit"
    ) {
        actions = `
            <button class="progress-btn"
                onclick="updateStatus(${load.id}, 'done')">
                تحویل بار
            </button>
        `;
    }

    if (mode === "company" && load.status !== "deleted") {
        actions = `
            <button class="delete-btn" onclick="deleteLoad(${load.id})">
                حذف بار
            </button>
        `;
    }

    return `
        <article class="load-card">
            <div class="load-top">
                <h3>${escapeHTML(load.origin)} ← ${escapeHTML(load.destination)}</h3>
                <span class="status ${statusClass}">${statusText}</span>
            </div>

            <div class="load-details">
                <span>📦 نوع بار: ${escapeHTML(load.cargo)}</span>
                <span>⚖️ وزن: ${escapeHTML(load.weight)}</span>
                <span>🚛 خودرو: ${escapeHTML(load.vehicle)}</span>
                <span>💰 کرایه: ${load.price ? toPersianNumber(load.price) + " تومان" : "تعیین نشده"}</span>
                <span>📅 تاریخ ثبت: ${escapeHTML(load.createdAt)}</span>
                <span>🔢 کد بار: ${toPersianNumber(load.id)}</span>

                ${load.driver ? `
                    <span>👤 راننده: ${escapeHTML(load.driver)}</span>
                    <span>🚚 خودروی راننده: ${escapeHTML(load.driverVehicle || "-")}</span>
                    <span>🔖 مشخصات خودرو: ${escapeHTML(load.plate || "-")}</span>
                ` : ""}
            </div>

            ${actions ? `<div class="card-actions">${actions}</div>` : ""}
        </article>
    `;
}

// جلوگیری از ورود کد HTML در اطلاعات
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// نمایش اطلاعات
function renderAll() {
    const companyLoads = document.getElementById("companyLoads");
    const driverLoads = document.getElementById("driverLoads");
    const publicLoads = document.getElementById("publicLoads");

    if (companyLoads) {
        companyLoads.innerHTML = loads.length
            ? loads.map(load => loadCard(load, "company")).join("")
            : `<div class="empty">هنوز باری ثبت نشده است.</div>`;
    }

    if (driverLoads) {
        const visibleLoads = loads.filter(load =>
            load.status !== "deleted"
        );

        driverLoads.innerHTML = visibleLoads.length
            ? visibleLoads.map(load => loadCard(load, "driver")).join("")
            : `<div class="empty">در حال حاضر باری وجود ندارد.</div>`;
    }

    if (publicLoads) {
        const visibleLoads = loads.filter(load =>
            load.status !== "deleted"
        );

        publicLoads.innerHTML = visibleLoads.length
            ? visibleLoads.map(load => loadCard(load, "public")).join("")
            : `<div class="empty">هنوز باری ثبت نشده است.</div>`;
    }

    document.getElementById("totalCount").textContent =
        toPersianNumber(loads.filter(load => load.status !== "deleted").length);

    document.getElementById("availableCount").textContent =
        toPersianNumber(loads.filter(load => load.status === "available").length);

    document.getElementById("doneCount").textContent =
        toPersianNumber(loads.filter(load => load.status === "done").length);
}

renderAll();