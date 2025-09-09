// ===== DOM References =====
const addBtn = document.querySelector("svg");                     // Floating add button
const addPage = document.querySelector(".add");                   // Add modal/page
const addBtnInside = document.querySelector(".add_button");       // Add button inside modal
const delBtn = document.querySelector("i");                       // Delete-all button
const secBigDiv = document.querySelector(".bh");                  // Container for sections
const secTemplate = document.querySelector(".sec");               // Template section to clone

// Inputs inside the add modal
const inputName = document.querySelector(".name input");
const inputGrade = document.querySelector(".grade input");
const inputPlace = document.querySelector(".place input");
const inputTime = document.querySelector(".time input");
const daysContainer = document.querySelector(".days");

// App state
let timeArr = [];
const STORAGE_KEY = "time";

// ===== Day Selection (multi-select) =====
// Toggle .selected on click so user can pick multiple days
if (daysContainer) {
    daysContainer.querySelectorAll('span').forEach(daySpan => {
        daySpan.addEventListener('click', () => {
            daySpan.classList.toggle('selected');
        });
    });
}

// Helper: get selected days as a user-friendly string
function getSelectedDaysText() {
    const selected = [...document.querySelectorAll('.days span.selected')]
        .map(s => s.getAttribute('value') || s.textContent.trim());
    return selected.join(' - ');
}

// Helper: clear the add form fields and selections
function resetAddForm() {
    inputName.value = '';
    inputGrade.value = '';
    inputPlace.value = '';
    inputTime.value = '';
    document.querySelectorAll('.days span.selected').forEach(s => s.classList.remove('selected'));
}

// ===== Render Section =====
function renderSection(obj) {
    const c = secTemplate.cloneNode(true);
    c.style.display = "block";
    // Store a stable identifier for later delete (time is unique here)
    c.dataset.time = obj.time;
    // Map data to the proper elements inside the section
    c.querySelector('.timee').textContent = obj.time;
    c.querySelector('.dayy').textContent = obj.days || '';
    c.querySelector('.placee').textContent = obj.place;
    c.querySelector('.namee').textContent = obj.name;
    c.querySelector('.gradee').textContent = obj.grade;
    secBigDiv.append(c);
}

// ===== Storage Helpers =====
function loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
        const arr = JSON.parse(raw);
        return Array.isArray(arr) ? arr : [];
    } catch (_) {
        return [];
    }
}

function saveToStorage(arr) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}

// ===== Initial Load =====
(function initialLoad() {
    timeArr = loadFromStorage();
    timeArr.forEach(renderSection);
})();

// Hide delete button initially
delBtn.style.display = "none";
addBtn.style.zIndex = delBtn.style.zIndex = "1";

// Always show delete button if there are entries
if (timeArr.length) delBtn.style.display = "block";

// ===== UI Actions =====
// Show add page on add button click
addBtn.onclick = () => {
    addPage.style.display = "flex";
};

// Handle add action inside modal
addBtnInside.onclick = () => {
    // Collect input values
    const t = inputTime.value.trim();
    const g = inputGrade.value.trim();
    const n = inputName.value.trim();
    const p = inputPlace.value.trim();
    const d = getSelectedDaysText();

    // Validation: all fields including at least one day
    if (!(t && g && n && p && d)) {
        Swal.fire({
            title: "يرجي مليء جميع الحقول", 
            icon: "warning", 
            draggable: true
        });
        return;
    }

    // Business rule: no duplicate time
    if (timeArr.some(e => e.time === t)) {
        Swal.fire({title: "لا يمكن اضافاته بسبب ان الوقت هذا محجوز", icon: "error", draggable: true});
        return;
    }

    // Build object and persist
    const newEntry = { name: n, grade: g, place: p, time: t, days: d };
    timeArr.push(newEntry);
    saveToStorage(timeArr);

    // Render to UI
    renderSection(newEntry);

    // Close modal and show delete button
    addPage.style.display = "none";
    delBtn.style.display = "block";

    // Optional: reset form for next input
    resetAddForm();
};

// Delete all entries
delBtn.onclick = () => {
    // Remove all cloned sections but keep the template intact
    const sections = [...secBigDiv.querySelectorAll('.sec')];
    sections.forEach(sec => {
        if (sec !== secTemplate) {
            sec.remove();
        } else {
            sec.style.display = 'none';
            delete sec.dataset.time;
            // Also clear any texts on the template to keep it clean
            const t = sec.querySelector('.timee'); if (t) t.textContent = '4:30-6:00';
            const d = sec.querySelector('.dayy'); if (d) d.textContent = '';
            const p = sec.querySelector('.placee'); if (p) p.textContent = '';
            const n = sec.querySelector('.namee'); if (n) n.textContent = '';
            const g = sec.querySelector('.gradee'); if (g) g.textContent = ' ';
        }
    });

    // Clear storage and state for this app only
    localStorage.removeItem(STORAGE_KEY);
    timeArr = [];

    // Hide delete-all button when nothing left
    delBtn.style.display = "none";
};

// ===== Per-section delete (event delegation) =====
secBigDiv.addEventListener('click', (ev) => {
    // Match clicks on the delete button or its inner icon within a section
    const deleteButton = ev.target.closest('.sec button');
    if (!deleteButton) return;

    const section = deleteButton.closest('.sec');
    if (!section || section === secTemplate) return;

    // Identify the item by stored dataset.time, fallback to reading the time text
    const sectionTime = section.dataset.time || (section.querySelector('.timee')?.textContent || '').trim();
    if (!sectionTime) return;

    // Remove from data and storage
    timeArr = timeArr.filter(item => item.time !== sectionTime);
    if (timeArr.length) {
        saveToStorage(timeArr);
    } else {
        localStorage.removeItem(STORAGE_KEY);
    }

    // Remove from UI
    section.remove();

    // Toggle delete-all button depending on remaining items
    if (!timeArr.length) delBtn.style.display = 'none';
});

// ===== Responsive UI: adjust CSS vars based on window width =====
function adjustResponsiveUI() {
    let w = window.innerWidth, r = document.documentElement;
    if (w <= 400)      { r.style.setProperty('--width','98vw'); r.style.setProperty('--hight','28px'); r.style.setProperty('--margin','8px'); }
    else if (w <= 600) { r.style.setProperty('--width','90vw'); r.style.setProperty('--hight','32px'); r.style.setProperty('--margin','12px'); }
    else if (w <= 700) { r.style.setProperty('--width','270px'); r.style.setProperty('--hight','35px'); r.style.setProperty('--margin','20px'); }
    else if (w <= 1000){ r.style.setProperty('--width','350px'); r.style.setProperty('--hight','40px'); r.style.setProperty('--margin','24px'); }
    else               { r.style.setProperty('--width','480px'); r.style.setProperty('--hight','48px'); r.style.setProperty('--margin','28px'); }
}
adjustResponsiveUI();
window.addEventListener('resize', adjustResponsiveUI);

//button for close add page
let deleteButton_add=document.querySelector("#closeadd");
deleteButton_add.addEventListener("click",function(e){
    let x = e.target.parentElement
    x.parentElement.style.display = "none"
})





    
