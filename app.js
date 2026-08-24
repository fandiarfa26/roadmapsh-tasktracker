const form = document.getElementById("new-task-form");
const input = document.getElementById("new-task-input");
const list = document.getElementById("task-list");

let tasks = [];
let lastActedIndex = null;

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const description = input.value.trim();
  if (!description) return;
  tasks.push({ description, completed: false });
  input.value = "";
  lastActedIndex = null;
  renderTasks();
});

list.addEventListener("change", (e) => {
  const li = e.target.closest("li");
  if (!li || e.target.type !== "checkbox") return;
  const index = Number(li.dataset.index);
  tasks[index].completed = e.target.checked;
  lastActedIndex = index;
  renderTasks();
});

list.addEventListener("click", (e) => {
  if (!e.target.matches(".delete-btn")) return;
  const li = e.target.closest("li");
  tasks.splice(Number(li.dataset.index), 1);
  lastActedIndex = null;
  renderTasks();
});

function renderTasks() {
  list.innerHTML = "";
  const ordered = [...tasks]
    .map((task, index) => ({ task, index }))
    .sort((a, b) => Number(a.task.completed) - Number(b.task.completed));
  for (const { task, index } of ordered) {
    const li = document.createElement("li");
    li.dataset.index = index;
    if (task.completed) li.classList.add("completed");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;

    const span = document.createElement("span");
    span.textContent = task.description;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.setAttribute("aria-label", `Delete ${task.description}`);
    deleteBtn.textContent = "\u{1F5D1}";

    li.append(checkbox, span, deleteBtn);
    list.appendChild(li);
  }
  if (lastActedIndex !== null)
    list.querySelector(`li[data-index="${lastActedIndex}"] input[type="checkbox"]`)?.focus();
}

renderTasks();
