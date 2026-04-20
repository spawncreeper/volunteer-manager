const STORAGE_KEY = "volunteer-flow-board-v1";

const sampleTasks = [
  {
    id: crypto.randomUUID(),
    title: "Prepare welcome kits",
    assignee: "Neha",
    category: "Onboarding",
    priority: "High",
    dueDate: "2026-04-22",
    notes: "Include volunteer badges, map, and event contact list.",
    status: "todo",
  },
  {
    id: crypto.randomUUID(),
    title: "Confirm food stall schedule",
    assignee: "Ravi",
    category: "Coordination",
    priority: "Medium",
    dueDate: "2026-04-20",
    notes: "Call the two partner stalls and lock arrival times.",
    status: "inprogress",
  },
  {
    id: crypto.randomUUID(),
    title: "Post recap photos",
    assignee: "Aisha",
    category: "Communications",
    priority: "Low",
    dueDate: "2026-04-18",
    notes: "Upload selected images and thank volunteers on social channels.",
    status: "done",
  },
];

const state = {
  tasks: loadTasks(),
  search: "",
  volunteerFilter: "all",
};

const form = document.getElementById("taskForm");
const board = document.getElementById("board");
const searchInput = document.getElementById("searchInput");
const volunteerFilter = document.getElementById("volunteerFilter");
const resetBoardBtn = document.getElementById("resetBoardBtn");
const heroStats = document.getElementById("heroStats");
const cardTemplate = document.getElementById("taskCardTemplate");

let draggedTaskId = null;

render();
wireEvents();

function wireEvents() {
  form.addEventListener("submit", handleAddTask);
  searchInput.addEventListener("input", (event) => {
    state.search = event.target.value.trim().toLowerCase();
    renderBoard();
  });

  volunteerFilter.addEventListener("change", (event) => {
    state.volunteerFilter = event.target.value;
    renderBoard();
  });

  resetBoardBtn.addEventListener("click", () => {
    state.tasks = structuredClone(sampleTasks);
    persistTasks();
    render();
  });

  board.querySelectorAll(".drop-zone").forEach((zone) => {
    zone.addEventListener("dragover", (event) => {
      event.preventDefault();
      zone.classList.add("drag-over");
    });

    zone.addEventListener("dragleave", () => {
      zone.classList.remove("drag-over");
    });

    zone.addEventListener("drop", () => {
      zone.classList.remove("drag-over");
      if (!draggedTaskId) {
        return;
      }

      moveTask(draggedTaskId, zone.dataset.status);
      draggedTaskId = null;
    });
  });
}

function handleAddTask(event) {
  event.preventDefault();
  const formData = new FormData(form);

  const task = {
    id: crypto.randomUUID(),
    title: formData.get("title").trim(),
    assignee: formData.get("assignee").trim(),
    category: formData.get("category").trim() || "General",
    priority: formData.get("priority"),
    dueDate: formData.get("dueDate"),
    notes: formData.get("notes").trim() || "No notes added.",
    status: "todo",
  };

  state.tasks.unshift(task);
  persistTasks();
  form.reset();
  render();
}

function moveTask(taskId, nextStatus) {
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task || task.status === nextStatus) {
    return;
  }

  task.status = nextStatus;
  persistTasks();
  render();
}

function deleteTask(taskId) {
  state.tasks = state.tasks.filter((task) => task.id !== taskId);
  persistTasks();
  render();
}

function render() {
  renderStats();
  renderVolunteerFilter();
  renderBoard();
}

function renderStats() {
  const completed = state.tasks.filter((task) => task.status === "done").length;
  const inProgress = state.tasks.filter((task) => task.status === "inprogress").length;
  const volunteers = new Set(state.tasks.map((task) => task.assignee)).size;

  heroStats.innerHTML = "";

  [
    { value: state.tasks.length, label: "Total tasks" },
    { value: inProgress, label: "Currently active" },
    { value: `${completed}/${state.tasks.length || 0}`, label: "Completed" },
    { value: volunteers, label: "Volunteers assigned" },
  ].forEach((item) => {
    const statCard = document.createElement("div");
    statCard.className = "stat-card";
    statCard.innerHTML = `<strong>${item.value}</strong><span>${item.label}</span>`;
    heroStats.appendChild(statCard);
  });
}

function renderVolunteerFilter() {
  const volunteers = [...new Set(state.tasks.map((task) => task.assignee).filter(Boolean))].sort();
  volunteerFilter.innerHTML = '<option value="all">All volunteers</option>';

  volunteers.forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    if (state.volunteerFilter === name) {
      option.selected = true;
    }
    volunteerFilter.appendChild(option);
  });
}

function renderBoard() {
  const filtered = state.tasks.filter((task) => {
    const matchesSearch = [task.title, task.assignee, task.category, task.notes]
      .join(" ")
      .toLowerCase()
      .includes(state.search);

    const matchesVolunteer =
      state.volunteerFilter === "all" || task.assignee === state.volunteerFilter;

    return matchesSearch && matchesVolunteer;
  });

  ["todo", "inprogress", "done"].forEach((status) => {
    const zone = board.querySelector(`.drop-zone[data-status="${status}"]`);
    const countPill = document.querySelector(`[data-count-for="${status}"]`);
    const tasks = filtered.filter((task) => task.status === status);

    zone.innerHTML = "";
    countPill.textContent = tasks.length;

    if (!tasks.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No tasks here yet.";
      zone.appendChild(empty);
      return;
    }

    tasks.forEach((task) => {
      const card = cardTemplate.content.firstElementChild.cloneNode(true);
      card.dataset.taskId = task.id;
      card.querySelector(".task-title").textContent = task.title;
      card.querySelector(".task-notes").textContent = task.notes;

      const priorityBadge = card.querySelector(".priority-badge");
      priorityBadge.textContent = task.priority;
      priorityBadge.classList.add(`priority-${task.priority.toLowerCase()}`);

      card.querySelector(".assignee-chip").textContent = `Volunteer: ${task.assignee}`;
      card.querySelector(".category-chip").textContent = `Category: ${task.category}`;
      card.querySelector(".due-chip").textContent = task.dueDate
        ? `Due: ${formatDate(task.dueDate)}`
        : "No due date";

      card.addEventListener("dragstart", () => {
        draggedTaskId = task.id;
      });

      card.addEventListener("dragend", () => {
        draggedTaskId = null;
      });

      card.querySelector(".delete-btn").addEventListener("click", () => {
        deleteTask(task.id);
      });

      zone.appendChild(card);
    });
  });
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : structuredClone(sampleTasks);
  } catch (error) {
    console.error("Failed to load tasks", error);
    return structuredClone(sampleTasks);
  }
}

function persistTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}
