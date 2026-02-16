// ========================================
// TASK MANAGEMENT DASHBOARD - JAVASCRIPT
// ========================================

// DOM Elements
const sidebar = document.querySelector('.sidebar');
const navItems = document.querySelectorAll('.nav-item');
const addTaskBtn = document.getElementById('addTaskBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const submitTaskBtn = document.getElementById('submitTaskBtn');
const addTaskModal = document.getElementById('addTaskModal');
const modalTaskInput = document.getElementById('modalTaskInput');
const modalTaskCategory = document.getElementById('modalTaskCategory');
const modalTaskDesc = document.getElementById('modalTaskDesc');
const searchInput = document.getElementById('searchInput');
const pageTitle = document.getElementById('pageTitle');
const taskCount = document.getElementById('taskCount');

const allTasksList = document.getElementById('allTasksList');
const assignTasksList = document.getElementById('assignTasksList');
const adminTasksList = document.getElementById('adminTasksList');

let currentSection = 'all';
let tasks = [];
let editingTaskId = null;

const avatars = ['👤', '👍', '👨', '👩', '🎯'];
const categoryNames = {
    all: 'All Tasks',
    my: 'My Tasks',
    assign: 'Assign Tasks',
    admin: 'Admin Tasks',
    new: 'New Task',
    upcoming: 'Upcoming',
    editing: 'Editing',
    add: 'Add a New'
};

// Initialize App
document.addEventListener('DOMContentLoaded', function () {
    loadTasks();
    renderAllTasks();
    setupEventListeners();
});

/**
 * SETUP EVENT LISTENERS - Attaches click handlers to UI elements
 * - Sidebar navigation switching between sections
 * - Modal open/close for adding tasks
 * - Task submission
 */
function setupEventListeners() {
    // Sidebar navigation
    navItems.forEach(item => {
        item.addEventListener('click', function () {
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            currentSection = this.dataset.section;
            pageTitle.textContent = categoryNames[currentSection];
            renderAllTasks();
        });
    });

    // Modal buttons
    addTaskBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    cancelModalBtn.addEventListener('click', closeModal);
    submitTaskBtn.addEventListener('click', submitTask);

    // Modal backdrop close
    addTaskModal.addEventListener('click', function (e) {
        if (e.target === this) closeModal();
    });

    // Search input
    searchInput.addEventListener('input', function () {
        renderAllTasks(this.value.toLowerCase());
    });

    // Enter key in modal input
    modalTaskInput.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') submitTask();
    });
}

/**
 * OPEN MODAL - Displays the add task modal
 * - Clears previous inputs
 * - Shows modal with animation
 */
function openModal() {
    modalTaskInput.value = '';
    modalTaskDesc.value = '';
    modalTaskCategory.value = 'all';
    addTaskModal.classList.add('active');
    modalTaskInput.focus();
}

/**
 * CLOSE MODAL - Hides the add task modal and resets to add mode
 */
function closeModal() {
    addTaskModal.classList.remove('active');
    editingTaskId = null;
    document.querySelector('.modal-header h2').textContent = 'Add New Task';
    document.getElementById('submitTaskBtn').textContent = 'Add Task';
}

/**
 * SUBMIT TASK - Creates and adds a new task, or updates an existing one
 * - Validates input is not empty
 * - If editing: updates existing task
 * - If adding: creates task object with unique ID
 * - Saves to localStorage
 * - Closes modal and refreshes display
 */
function submitTask() {
    const title = modalTaskInput.value.trim();
    const description = modalTaskDesc.value.trim();
    const category = modalTaskCategory.value;

    if (title === '') {
        alert('Please enter a task title!');
        return;
    }

    // Edit mode: update existing task
    if (editingTaskId !== null) {
        const task = tasks.find(t => t.id === editingTaskId);
        if (task) {
            task.title = title;
            task.description = description;
            task.category = category;
        }
        editingTaskId = null;
    } else {
        // Add mode: create new task
        const task = {
            id: Date.now(),
            title: title,
            description: description,
            category: category,
            completed: false,
            assignee: avatars[Math.floor(Math.random() * avatars.length)]
        };
        tasks.push(task);
    }

    saveTasks();
    closeModal();
    renderAllTasks();
}

/**
 * RENDER ALL TASKS - Displays tasks organized by category
 * - Renders All Tasks, Assign Tasks, and Admin Tasks sections
 * - Filters tasks based on search query if provided
 * - Updates task count
 */
function renderAllTasks(searchQuery = '') {
    clearAllTasksDisplay();
    updateTaskCount();

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchQuery) ||
            task.description.toLowerCase().includes(searchQuery);
        return matchesSearch;
    });

    // Render All Tasks
    const allTasks = filteredTasks;
    renderTasksInSection(allTasksList, allTasks);

    // Render Assign Tasks
    const assignTasks = filteredTasks.filter(t => t.category === 'assign');
    renderTasksInSection(assignTasksList, assignTasks);

    // Render Admin Tasks
    const adminTasks = filteredTasks.filter(t => t.category === 'admin');
    renderTasksInSection(adminTasksList, adminTasks);
}

/**
 * RENDER TASKS IN SECTION - Displays tasks in a specific section
 * - Creates task cards with checkboxes, info, and delete buttons
 * - Applies completed styling if task is marked complete
 */
function renderTasksInSection(container, taskList) {
    container.innerHTML = '';

    if (taskList.length === 0) {
        container.innerHTML = '<div style="color: #bfb3a3; text-align: center; padding: 20px;">No tasks</div>';
        return;
    }

    taskList.forEach(task => {
        const taskCard = createTaskCard(task);
        container.appendChild(taskCard);
    });
}

/**
 * CREATE TASK CARD - Builds a task card element
 * - Creates HTML structure with checkbox, title, description, and delete button
 * - Attaches event listeners for checkbox and delete
 */
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.id = `task-${task.id}`;

    if (task.completed) {
        card.classList.add('completed');
    }

    const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];
    const randomAvatarClass = `avatar-${Math.floor(Math.random() * 5) + 1}`;

    card.innerHTML = `
        <input 
            type="checkbox" 
            class="task-checkbox" 
            ${task.completed ? 'checked' : ''}
            data-id="${task.id}"
        >
        <div class="task-avatar ${randomAvatarClass}">${randomAvatar}</div>
        <div class="task-content">
            <div class="task-card-title">${escapeHtml(task.title)}</div>
            ${task.description ? `<div class="task-card-desc">${escapeHtml(task.description)}</div>` : ''}
            <div class="task-meta">
                <span>📅 Today</span>
                <span>⏰ 2:30 PM</span>
            </div>
        </div>
        <div class="task-actions">
            <button class="task-edit-btn" data-id="${task.id}">✎</button>
            <button class="task-delete-btn" data-id="${task.id}">🗑️</button>
        </div>
    `;

    // Event listeners
    card.querySelector('.task-checkbox').addEventListener('change', toggleTaskComplete);
    card.querySelector('.task-edit-btn').addEventListener('click', startEditTask);
    card.querySelector('.task-delete-btn').addEventListener('click', deleteTask);

    return card;
}

/**
 * TOGGLE TASK COMPLETE - Marks a task as complete or incomplete
 * - Toggles completed state on task
 * - Updates localStorage
 * - Refreshes display
 */
function toggleTaskComplete(event) {
    const taskId = parseInt(event.target.dataset.id);
    const task = tasks.find(t => t.id === taskId);

    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderAllTasks();
    }
}

/**
 * START EDIT TASK - Opens modal to edit an existing task
 * - Finds task by ID
 * - Populates modal with current task data
 * - Sets editing mode flag
 * - Opens modal for user to make changes
 */
function startEditTask(event) {
    const taskId = parseInt(event.target.dataset.id);
    const task = tasks.find(t => t.id === taskId);

    if (task) {
        editingTaskId = taskId;
        modalTaskInput.value = task.title;
        modalTaskDesc.value = task.description;
        modalTaskCategory.value = task.category;
        
        // Update modal title
        document.querySelector('.modal-header h2').textContent = 'Edit Task';
        document.getElementById('submitTaskBtn').textContent = 'Save Changes';
        
        addTaskModal.classList.add('active');
        modalTaskInput.focus();
    }
}

/**
 * DELETE TASK - Removes a task from the list
 * - Removes task from array
 * - Updates localStorage
 * - Refreshes display with animation
 */
function deleteTask(event) {
    const taskId = parseInt(event.target.dataset.id);
    const taskCard = document.getElementById(`task-${taskId}`);

    taskCard.style.animation = 'slideIn 0.3s ease reverse';
    setTimeout(() => {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderAllTasks();
    }, 300);
}

/**
 * SAVE TASKS - Stores all tasks to browser's localStorage
 * - Converts tasks array to JSON
 * - Saves to localStorage for persistence across sessions
 */
function saveTasks() {
    localStorage.setItem('dashboardTasks', JSON.stringify(tasks));
}

/**
 * LOAD TASKS - Retrieves tasks from localStorage
 * - Checks if tasks exist in localStorage
 * - Parses and loads them into tasks array
 */
function loadTasks() {
    const tasksJSON = localStorage.getItem('dashboardTasks');

    if (tasksJSON) {
        tasks = JSON.parse(tasksJSON);
    } else {
        // Sample tasks for demo
        tasks = [
            {
                id: 1,
                title: "Video Aces Montages",
                description: "Create montage video",
                category: "all",
                completed: false,
                assignee: avatars[0]
            },
            {
                id: 2,
                title: "Make a wireframe",
                description: "Design UI wireframe",
                category: "all",
                completed: false,
                assignee: avatars[1]
            },
            {
                id: 3,
                title: "Brand Style",
                description: "Create brand guidelines",
                category: "all",
                completed: false,
                assignee: avatars[2]
            },
            {
                id: 4,
                title: "Mobile App",
                description: "Develop mobile version",
                category: "assign",
                completed: false,
                assignee: avatars[3]
            },
            {
                id: 5,
                title: "Website design",
                description: "Redesign website",
                category: "assign",
                completed: false,
                assignee: avatars[4]
            },
            {
                id: 6,
                title: "Create icon set",
                description: "Design icon pack",
                category: "admin",
                completed: false,
                assignee: avatars[0]
            }
        ];
        saveTasks();
    }
}

/**
 * UPDATE TASK COUNT - Updates the task count badge
 * - Counts total number of tasks
 * - Updates badge display
 */
function updateTaskCount() {
    taskCount.textContent = tasks.length;
}

/**
 * CLEAR ALL TASKS DISPLAY - Clears task lists from DOM
 * - Removes all rendered task cards
 */
function clearAllTasksDisplay() {
    allTasksList.innerHTML = '';
    assignTasksList.innerHTML = '';
    adminTasksList.innerHTML = '';
}

/**
 * ESCAPE HTML - Prevents XSS attacks
 * - Converts special characters to HTML entities
 * - Ensures user input is safely displayed
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
