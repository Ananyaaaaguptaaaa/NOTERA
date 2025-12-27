let currentSection = "study";

const intro = document.getElementById("intro");
const notepad = document.getElementById("notepad");
const notesDiv = document.getElementById("notes");
const completionDiv = document.getElementById("completion");
const title = document.getElementById("currentSectionTitle");
const confetti = document.getElementById("confetti");

function openNotepad() {
  intro.classList.add("hidden");
  notepad.classList.remove("hidden");
  const flowers = document.getElementById("flowers");
  if (flowers) flowers.style.display = "none";  // Hide flowers on notepad open
  loadNotes();
}

function switchSection(section) { 
  currentSection = section;
  completionDiv.classList.add("hidden");
  notesDiv.classList.remove("hidden");
  title.innerText = section === "study" ? "📚 Study" : section === "personal" ? "🌷 Personal" : "💡 Ideas";
  loadNotes();
}

function addTask() {
  const text = taskInput.value.trim();
  if(!text) return;

  const notes = getNotes();
  notes.push({
    id: Date.now(),
    text,
    section: currentSection,
    color: colorSelect.value,
    date: dateInput.value || null,
    time: timeInput.value || null,
    comment: commentInput.value || "",
    done: false
  });

  localStorage.setItem("noteraNotes", JSON.stringify(notes));
  scheduleReminder(notes.at(-1));
  taskInput.value = ""; commentInput.value = ""; dateInput.value = ""; timeInput.value = "";
  loadNotes();
}

function loadNotes() {
  notesDiv.innerHTML = "";
  getNotes().filter(n => n.section === currentSection).forEach(renderNote);
}

function renderNote(note) {
  const div = document.createElement("div");
  div.className = `note ${note.color}`;
  div.innerHTML = `
    <label><input type="checkbox" ${note.done?"checked":""}><span>${note.text}</span></label>
    ${note.date ? `<small>📅 ${note.date} ⏰ ${note.time || ""}</small>` : ""}
    <textarea placeholder="Add comment...">${note.comment || ""}</textarea>
    <button>🗑</button>
  `;

  const checkbox = div.querySelector("input");
  const textarea = div.querySelector("textarea");
  const delBtn = div.querySelector("button");

  checkbox.onchange = () => toggleDone(note.id);
  textarea.oninput = () => updateComment(note.id, textarea.value);
  delBtn.onclick = () => deleteNote(note.id);

  notesDiv.appendChild(div);
}

function toggleDone(id) {
  const notes = getNotes();
  const note = notes.find(n => n.id === id);
  note.done = !note.done;
  localStorage.setItem("noteraNotes", JSON.stringify(notes));
}

function updateComment(id, value) {
  const notes = getNotes();
  const note = notes.find(n => n.id === id);
  note.comment = value;
  localStorage.setItem("noteraNotes", JSON.stringify(notes));
}

function deleteNote(id) {
  localStorage.setItem("noteraNotes", JSON.stringify(getNotes().filter(n=>n.id!==id)));
  loadNotes();
}

function getNotes() { return JSON.parse(localStorage.getItem("noteraNotes"))||[]; }

/* Completion */
function showCompletion() {
  notesDiv.classList.add("hidden");
  completionDiv.classList.remove("hidden");
  title.innerText = "🎉 Completion";

  const notes = getNotes();
  const done = notes.filter(n=>n.done).length;
  const percent = notes.length? Math.round((done/notes.length)*100) : 0;

  document.getElementById("progressText").innerText = `${percent}% completed (${done}/${notes.length})`;
  launchConfetti();
}

/* Confetti */
function launchConfetti(){
  confetti.innerHTML=""; confetti.classList.remove("hidden");
  for(let i=0;i<30;i++){
    const span=document.createElement("span");
    span.innerText=["🎉","✨","🌸","💜","🌷"][Math.floor(Math.random()*5)];
    span.style.left=Math.random()*100+"vw";
    confetti.appendChild(span);
  }
  setTimeout(()=>confetti.classList.add("hidden"),2000);
}

/* Reminder */
function scheduleReminder(note) {
  if(!note.date || !note.time) return;
  const delay = new Date(`${note.date}T${note.time}`)-Date.now();
  if(delay>0) setTimeout(()=>alert(`⏰ Reminder:\n${note.text}`), delay);
}
