const STORAGE_KEY = "taskboard.tasks.v1";
const priorityOrder = { high: 0, medium: 1, low: 2 };

const taskForm = document.getElementById("taskForm");
const taskTitleInput = document.getElementById("taskTitle");
const taskDueDateInput = document.getElementById("taskDueDate");
const taskPriorityInput = document.getElementById("taskPriority");
const taskRows = document.getElementById("taskRows");
const emptyState = document.getElementById("emptyState");
const formMessage = document.getElementById("formMessage");
const sortSelect = document.getElementById("sortTasks");

let tasks = loadTasks();

function loadTasks() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return [];
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed)) throw new Error("Saved task data is invalid.");
        return parsed.filter(task =>
            task &&
            typeof task.id === "string" &&
            typeof task.title === "string" &&
            Object.hasOwn(priorityOrder, task.priority) &&
            typeof task.completed === "boolean" &&
            typeof task.createdAt === "number" &&
            (task.dueDate === "" || typeof task.dueDate === "string")
        );
    } catch (error) {
        formMessage.textContent = "Saved tasks could not be loaded. You can still add tasks for this visit.";
        console.error("Could not load saved tasks:", error);
        return [];
    }
}

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        formMessage.textContent = "";
    } catch (error) {
        formMessage.textContent = "Your changes could not be saved on this device.";
        console.error("Could not save tasks:", error);
    }
}

function createCell(className = "") {
    const cell = document.createElement("td");
    if (className) cell.className = className;
    return cell;
}

function createSelect(className, label, options, value, onChange) {
    const select = document.createElement("select");
    select.className = className;
    select.setAttribute("aria-label", label);
    for (const [optionValue, optionLabel] of options) {
        const option = document.createElement("option");
        option.value = optionValue;
        option.textContent = optionLabel;
        select.append(option);
    }
    select.value = value;
    select.addEventListener("change", () => {
        onChange(select.value);
        saveTasks();
        render();
    });
    return select;
}

function sortTasks(taskList) {
    const sortBy = sortSelect.value;
    return [...taskList].sort((a, b) => {
        if (sortBy === "priority") {
            return priorityOrder[a.priority] - priorityOrder[b.priority] || b.createdAt - a.createdAt;
        }
        if (sortBy === "dueDate") {
            const aDate = a.dueDate || "9999-12-31";
            const bDate = b.dueDate || "9999-12-31";
            return aDate.localeCompare(bDate) || priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return b.createdAt - a.createdAt;
    });
}

function visibleTasks() {
    return sortTasks(tasks);
}

function renderTask(task) {
    const row = document.createElement("tr");
    if (task.completed) row.classList.add("is-completed");

    const taskCell = createCell();
    const taskName = document.createElement("div");
    taskName.className = "task-name";
    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;
    taskName.append(title);
    taskCell.append(taskName);

    const dateCell = createCell();
    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.className = "cell-editor";
    dateInput.value = task.dueDate;
    dateInput.setAttribute("aria-label", `Due date for ${task.title}`);
    dateInput.addEventListener("change", () => {
        task.dueDate = dateInput.value;
        saveTasks();
        render();
    });
    dateCell.append(dateInput);

    const priorityCell = createCell();
    const prioritySelect = createSelect(
        "cell-editor",
        `Priority for ${task.title}`,
        [["high", "High"], ["medium", "Medium"], ["low", "Low"]],
        task.priority,
        value => { task.priority = value; }
    );
    priorityCell.append(prioritySelect);

    const statusCell = createCell();
    const statusSelect = createSelect(
        "cell-editor",
        `Status for ${task.title}`,
        [["active", "In progress"], ["completed", "Completed"]],
        task.completed ? "completed" : "active",
        value => { task.completed = value === "completed"; }
    );
    statusCell.append(statusSelect);

    const actionCell = createCell();
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${task.title}`);
    deleteButton.addEventListener("click", () => {
        tasks = tasks.filter(item => item.id !== task.id);
        saveTasks();
        render();
    });
    actionCell.append(deleteButton);
    row.append(taskCell, dateCell, priorityCell, statusCell, actionCell);
    return row;
}

function render() {
    const shownTasks = visibleTasks();
    taskRows.replaceChildren(...shownTasks.map(renderTask));
    document.getElementById("visibleCount").textContent = String(shownTasks.length);
    emptyState.classList.toggle("is-visible", shownTasks.length === 0);
}

taskForm.addEventListener("submit", event => {
    event.preventDefault();
    const title = taskTitleInput.value.trim();
    if (!title) {
        formMessage.textContent = "Please enter a task name.";
        taskTitleInput.focus();
        return;
    }

    tasks.push({
        id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        title,
        dueDate: taskDueDateInput.value,
        priority: taskPriorityInput.value,
        completed: false,
        createdAt: Date.now()
    });
    saveTasks();
    taskForm.reset();
    taskPriorityInput.value = "medium";
    render();
    taskTitleInput.focus();
});

sortSelect.addEventListener("change", render);

render();
