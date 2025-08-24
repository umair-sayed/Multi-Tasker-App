// Get the date parameter from the URL
const urlParams = new URLSearchParams(window.location.search);
const selectedDate = urlParams.get('date');

// Get a reference to the database service
const database = firebase.database();

function addTask() {
    const taskInput = document.getElementById("taskInput");
    const taskText = taskInput.value.trim();
    if (taskText !== "") {
        // Retrieve the current user
        const user = firebase.auth().currentUser;
        if (user) {
            const userId = user.uid; // Retrieve the user's UID
            // Check if task already exists
            database.ref(`todos/${userId}/${selectedDate}`).orderByChild('text').equalTo(taskText).once('value', (snapshot) => {
                if (!snapshot.exists()) {
                    // Task does not exist, add it
                    const newTaskRef = database.ref(`todos/${userId}/${selectedDate}`).push();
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
        } else {
            // No user signed in, display error message or redirect to sign-in page
            alert("Please sign in first to add tasks.");
        }
    }
}

function loadTasks() {
    const taskList = document.getElementById("taskList");
    taskList.innerHTML = "";

    // Retrieve the current user session from sessionStorage
    const userSession = sessionStorage.getItem("user");

    if (userSession) {
        const user = JSON.parse(userSession);
        const userId = user.uid; // Retrieve the user's UID

        database.ref(`todos/${userId}/${selectedDate}`).on('value', (snapshot) => {
            snapshot.forEach((childSnapshot) => {
                const task = childSnapshot.val();
                const taskId = childSnapshot.key;
                const listItem = document.createElement("li");
                listItem.dataset.taskId = taskId;
                listItem.innerHTML = `
                    <span class="${task.done ? 'done' : ''}">${task.text}</span>
                    <button onclick="editTask('${taskId}', '${task.text}')" style="border-radius: 40%; margin-left:60%; background-color: salmon;"> <img src="pencil.png" alt="" style="height: 30px; "> </button>
                    <button onclick="toggleDone('${taskId}', ${task.done})"style="border-radius: 40%; background-color: salmon;" >${task.done ? 'Undo' : ''} <img src="check-mark.png" alt="" style="height: 30px; "></button>
                    <button onclick="deleteTask('${taskId}')" style="border-radius: 40%; background-color: salmon;" ><img src="bin.jpg" alt="" style="height: 30px; "> </button>`;
                taskList.appendChild(listItem);
            });
        });
    } else {
        // No user session found, redirect to the login page
        window.location.href = "../login.html";
    }
}

// Function to edit a task
function editTask(taskId, currentText) {
    const newText = prompt("Enter new text:", currentText);
    if (newText !== null && newText.trim() !== "" && newText !== currentText) {
        // Retrieve the current user session from sessionStorage
        const userSession = sessionStorage.getItem("user");

        if (userSession) {
            const user = JSON.parse(userSession);
            const userId = user.uid; // Retrieve the user's UID

            // Check if the new text already exists
            database.ref(`todos/${userId}/${selectedDate}`).orderByChild('text').equalTo(newText).once('value', (snapshot) => {
                if (!snapshot.exists()) {
                    // Task does not exist, update it
                    database.ref(`todos/${userId}/${selectedDate}/${taskId}`).update({ text: newText.trim() }, () => {
                        loadTasks(); // Refresh the task list after editing a task
                    });
                } else {
                    // Task already exists, show error message
                    alert("Task already exists!");
                }
            });
        } else {
            // No user session found, redirect to the login page
            window.location.href = "../login.html";
        }
    }
}

// Function to toggle task status (done/undone)
function toggleDone(taskId, isDone) {
    // Retrieve the current user session from sessionStorage
    const userSession = sessionStorage.getItem("user");

    if (userSession) {
        const user = JSON.parse(userSession);
        const userId = user.uid; // Retrieve the user's UID

        database.ref(`todos/${userId}/${selectedDate}/${taskId}`).update({ done: !isDone }, () => {
            loadTasks(); // Refresh the task list after toggling task status
        });
    } else {
        // No user session found, redirect to the login page
        window.location.href = "../login.html";
    }
}

// Function to delete a task
function deleteTask(taskId) {
    if (confirm("Are you sure you want to delete this task?")) {
        // Retrieve the current user session from sessionStorage
        const userSession = sessionStorage.getItem("user");

        if (userSession) {
            const user = JSON.parse(userSession);
            const userId = user.uid; // Retrieve the user's UID

            database.ref(`todos/${userId}/${selectedDate}/${taskId}`).remove(() => {
                loadTasks(); // Refresh the task list after deleting a task
            });
        } else {
            // No user session found, redirect to the login page
            window.location.href = "../login.html";
        }
    }
}

document.addEventListener("DOMContentLoaded", function() {
    loadTasks();

    const addTaskBtn = document.getElementById("addTaskBtn");
    addTaskBtn.addEventListener("click", addTask);
});