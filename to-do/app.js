const database = firebase.database();

// Function to add a new task
function addTask() {
    const taskInput = document.getElementById("taskInput");
    const taskText = taskInput.value.trim();
    if (taskText !== "") {
        // Check if task already exists
        database.ref('tasks').orderByChild('text').equalTo(taskText).once('value', (snapshot) => {
            if (!snapshot.exists()) {
                // Task does not exist, add it
                const newTaskRef = database.ref('tasks').push();
                newTaskRef.set({
                    text: taskText,
                    done: false
                }, () => {
                    taskInput.value = "";
                    loadTasks(); // Refresh the task list after adding a task
                });
            } else {
                // Task already exists, show error message
                alert("Task already exists!");
            }
        });
    }
}


// Function to load tasks from Firebase
function loadTasks() {
    const taskList = document.getElementById("taskList");
    taskList.innerHTML = "";
    database.ref('tasks').on('value', (snapshot) => {
        snapshot.forEach((childSnapshot) => {
            const task = childSnapshot.val();
            const taskId = childSnapshot.key;
            const listItem = document.createElement("li");
            listItem.dataset.taskId = taskId;
            listItem.innerHTML = `
                <span class="${task.done ? 'done' : ''}">${task.text}</span>
                <button onclick="editTask('${taskId}', '${task.text}')">Edit</button>
                <button onclick="toggleDone('${taskId}', ${task.done})">${task.done ? 'Undo' : 'Done'}</button>
                <button onclick="deleteTask('${taskId}')">Delete</button>`;
            taskList.appendChild(listItem);
        });
    });
}

// Function to edit a task
function editTask(taskId, currentText) {
    const newText = prompt("Enter new text:", currentText);
    if (newText !== null && newText.trim() !== "" && newText !== currentText) {
        // Check if the new text already exists
        database.ref('tasks').orderByChild('text').equalTo(newText).once('value', (snapshot) => {
            if (!snapshot.exists()) {
                // Task does not exist, update it
                database.ref('tasks/' + taskId).update({ text: newText.trim() }, () => {
                    loadTasks(); // Refresh the task list after editing a task
                });
            } else {
                // Task already exists, show error message
                alert("Task already exists!");
            }
        });
    }
}


// Function to toggle task status (done/undone)
function toggleDone(taskId, isDone) {
    database.ref('tasks/' + taskId).update({ done: !isDone }, () => {
        loadTasks(); // Refresh the task list after toggling task status
    });
}

// Function to delete a task
function deleteTask(taskId) {
    if (confirm("Are you sure you want to delete this task?")) {
        database.ref('tasks/' + taskId).remove(() => {
            loadTasks(); // Refresh the task list after deleting a task
        });
    }
}

// Load tasks when the page is loaded
document.addEventListener("DOMContentLoaded", function() {
    loadTasks();

    const addTaskBtn = document.getElementById("addTaskBtn");
    addTaskBtn.addEventListener("click", addTask);
});