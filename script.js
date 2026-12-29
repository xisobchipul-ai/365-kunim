
const dateInput = document.getElementById("entryDate");
const titleInput = document.getElementById("entryTitle");
const textInput = document.getElementById("entryText");

const STORAGE_KEY = "365kunim_entries_v1";

let entries = {};

function getToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(date) {
  return new Date(date + "T12:00:00").toLocaleDateString("uz-UZ", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function loadEntries() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    entries = saved ? JSON.parse(saved) : {};
    if (!entries || typeof entries !== "object" || Array.isArray(entries)) {
      entries = {};
    }
  } catch (error) {
    entries = {};
    alert("Yozuvlarni o‘qishda xatolik yuz berdi.");
  }
}

function saveEntriesToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    return true;
  } catch (error) {
    alert("Saqlashda xatolik yuz berdi. Zaxira nusxasini oling.");
    return false;
  }
}

function showToday() {
  const today = getToday();

  document.getElementById("todayDate").textContent = formatDate(today);

  document.getElementById("todayDay").textContent =
    new Date(today + "T12:00:00").toLocaleDateString("uz-UZ", {
      weekday: "long"
    });

  document.getElementById("headerYear").textContent =
    new Date().getFullYear() + "-yil";

  dateInput.value = today;
}

function loadSelectedEntry() {
  const date = dateInput.value;
  if (!date) return;

  const entry = entries[date];

  titleInput.value = entry ? entry.title : "";
  textInput.value = entry ? entry.text : "";

  updateWordCount();

  document.getElementById("saveStatus").textContent =
    entry ? "Saqlangan yozuv" : "Yangi yozuv";
}

function updateWordCount() {
  const text = textInput.value.trim();
  const words = text ? text.split(/\s+/).length : 0;

  document.getElementById("wordCount").textContent =
    words + " ta so‘z";
}

function saveEntry() {
  const date = dateInput.value;
  const title = titleInput.value.trim();
  const text = textInput.value.trim();

  if (!date) {
    alert("Avval sanani tanlang.");
    return;
  }

  if (!title && !text) {
    alert("Avval biror narsa yozing.");
    return;
  }

  entries[date] = {
    title: title || "Mening kunim",
    text: text,
    updatedAt: new Date().toISOString()
  };

  if (!saveEntriesToStorage()) return;

  document.getElementById("saveStatus").textContent =
    "✓ Muvaffaqiyatli saqlandi";

  renderEntries();
  updateStats();

  alert("Yozuvingiz saqlandi! 📖");
}

function clearEditor() {
  const date = dateInput.value;

  if (entries[date]) {
    const answer = confirm("Bu yozuvni ham o‘chirmoqchimisiz?");

    if (answer) {
      delete entries[date];
      if (!saveEntriesToStorage()) return;
      renderEntries();
      updateStats();
    } else {
      return;
    }
  }

  titleInput.value = "";
  textInput.value = "";
  updateWordCount();

  document.getElementById("saveStatus").textContent =
    "Yangi yozuv";
}

function updateStats() {
  const dates = Object.keys(entries);
  let words = 0;

  Object.values(entries).forEach(entry => {
    const content = (entry.title || "") + " " + (entry.text || "");
    words += content.trim().split(/\s+/).filter(Boolean).length;
  });

  document.getElementById("totalEntries").textContent = dates.length;
  document.getElementById("totalWords").textContent = words;
}

function renderEntries() {
  const list = document.getElementById("entriesList");
  list.innerHTML = "";

  const dates = Object.keys(entries).sort().reverse();

  if (dates.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "Hozircha yozuvlar yo‘q.";
    list.appendChild(empty);
    return;
  }

  dates.forEach(date => {
    const entry = entries[date];

    const item = document.createElement("div");
    item.className = "entry-item";

    const heading = document.createElement("h3");
    heading.textContent = entry.title || "Mening kunim";

    const dateText = document.createElement("p");
    dateText.textContent = formatDate(date);

    const preview = document.createElement("p");
    preview.textContent = entry.text
      ? entry.text.slice(0, 100) + (entry.text.length > 100 ? "..." : "")
      : "Faqat sarlavha yozilgan.";

    const actions = document.createElement("div");
    actions.className = "entry-actions";

    const openButton = document.createElement("button");
    openButton.textContent = "Ochish";

    openButton.addEventListener("click", () => {
      dateInput.value = date;
      loadSelectedEntry();

      document.querySelector(".editor-card").scrollIntoView({
        behavior: "smooth"
      });
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "O‘chirish";

    deleteButton.addEventListener("click", () => {
      if (confirm(formatDate(date) + " yozuvi o‘chirilsinmi?")) {
        delete entries[date];

        if (!saveEntriesToStorage()) return;

        if (dateInput.value === date) {
          titleInput.value = "";
          textInput.value = "";
          updateWordCount();
        }

        renderEntries();
        updateStats();
      }
    });

    actions.append(openButton, deleteButton);
    item.append(heading, dateText, preview, actions);
    list.appendChild(item);
  });
}

function showReport() {
  const year = new Date().getFullYear();

  const dates = Object.keys(entries).filter(date =>
    date.startsWith(year + "-")
  );

  let totalWords = 0;

  dates.forEach(date => {
    const entry = entries[date];
    const content = (entry.title || "") + " " + (entry.text || "");
    totalWords += content.trim().split(/\s+/).filter(Boolean).length;
  });

  const yearDays =
    new Date(year, 1, 29).getMonth() === 1 ? 366 : 365;

  const result = document.getElementById("reportResult");
  result.hidden = false;
  result.innerHTML = "";

  const heading = document.createElement("h3");
  heading.textContent = year + "-yil hisoboti";

  const days = document.createElement("p");
  days.textContent = "Yozilgan kunlar: " + dates.length;

  const words = document.createElement("p");
  words.textContent = "Jami so‘zlar: " + totalWords;

  const remaining = document.createElement("p");
  remaining.textContent =
    "Yozilmagan kunlar: " + (yearDays - dates.length);

  const note = document.createElement("p");
  note.textContent =
    "Hisobot saqlangan yozuvlaringiz asosida tayyorlandi.";

  result.append(heading, days, words, remaining, note);
  result.scrollIntoView({ behavior: "smooth" });
}

function exportBackup() {
  const data = {
    app: "365 kunim",
    exportedAt: new Date().toISOString(),
    entries: entries
  };

  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "365-kunim-zaxira.json";
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

dateInput.addEventListener("change", loadSelectedEntry);
textInput.addEventListener("input", updateWordCount);

document.getElementById("saveButton")
  .addEventListener("click", saveEntry);

document.getElementById("clearButton")
  .addEventListener("click", clearEditor);

document.getElementById("reportButton")
  .addEventListener("click", showReport);

document.getElementById("exportButton")
  .addEventListener("click", exportBackup);

loadEntries();
showToday();
loadSelectedEntry();
renderEntries();
updateStats();

window.addEventListener("load", () => {
  const services = window.firebaseServices;

  if (!services) {
    console.error("Firebase hali ulanmagan");
    return;
  }

  const loginButton = document.createElement("button");
  loginButton.textContent = "Google orqali kirish";
  loginButton.style.cssText =
    "padding:12px 20px;border:0;border-radius:10px;background:#4285f4;color:white;font-size:16px;margin:15px;";

  const userInfo = document.createElement("p");
  userInfo.style.cssText = "margin:10px;font-size:15px;";

  document.body.prepend(userInfo);
  document.body.prepend(loginButton);

  loginButton.addEventListener("click", async () => {
    try {
      await services.signInWithGoogle();
    } catch (error) {
      userInfo.textContent =
        "Kirishda xatolik: " + error.message;
    }
  });

  services.onAuthStateChanged((user) => {
    if (user) {
      userInfo.textContent =
        "Xush kelibsiz: " + user.displayName;
      loginButton.textContent = "Google hisobiga ulandingiz";
    } else {
      userInfo.textContent = "Hisobga kirmagansiz";
    }
  });
});
