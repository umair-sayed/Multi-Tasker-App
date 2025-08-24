const todoValue = document.getElementById("todoText");
const todoAlert = document.getElementById("Alert");
const listItems = document.getElementById("list-items");
const addUpdate = document.getElementById("AddUpdateClick");

// Get a reference to the database service
const database = firebase.database();

// Function to save data to Firebase
function saveToFirebase(todo) {
    database.ref('todos').push(todo);
}

// Function to load data from Firebase
// Function to load data from Firebase and set up real-time listener
function loadFromFirebase() {
    database.ref('todos').on('value', (snapshot) => {
        listItems.innerHTML = ''; // Clear existing items
        const todoData = snapshot.val();
        if (todoData) {
            Object.values(todoData).forEach(todo => {
                let li = document.createElement("li");
                let style = todo.status ? 'style="text-decoration: line-through"' : '';
                const todoItems = `<div ${style} title="Hit Double Click and Complete" ondblclick="CompletedToDoItems(this)" data-todo-id="${todo.id}">${todo.item}
                           ${todo.status ? '<img class="todo-controls" src="check-mark.png" />' : ''}
                           </div>
                           <div>
                           ${!todo.status ? '<img class="edit todo-controls" onclick="UpdateToDoItems(this)" src="pencil.png" />' : ''}
                           <img class="delete todo-controls" onclick="DeleteToDoItems(this)" src="bin.jpg" /></div>`;
                li.innerHTML = todoItems;
                listItems.appendChild(li);
            });
        } else {
            console.log("No todo data found in Firebase.");
        }
    }, (error) => {
        console.error('Error loading data from Firebase:', error);
    });
}


// Load data from Firebase
loadFromFirebase();

function CreateToDoItems() {
    if (todoValue.value === "") {
        todoAlert.innerText = "Please enter your todo text!";
        todoValue.focus();
    } else {
        // Check if the item is already present in the list
        let isPresent = false;
        listItems.querySelectorAll('div[title="Hit Double Click and Complete"]').forEach((element) => {
            if (element.innerText === todoValue.value) {
                isPresent = true;
            }
        });

        if (isPresent) {
            setAlertMessage("This item already present in the list!");
            return;
        }

        let li = document.createElement("li");
        const todoId = generateUniqueId(); // Generate a unique ID for the todo item
        const todoItems = `<div title="Hit Double Click and Complete" ondblclick="CompletedToDoItems(this)" data-todo-id="${todoId}">${todoValue.value}</div>
                       <div>
                       <img class="edit todo-controls" onclick="UpdateToDoItems(this)" src="pencil.png" />
                       <img class="delete todo-controls" onclick="DeleteToDoItems(this)" src="bin.jpg" /></div>`;
        li.innerHTML = todoItems;
        listItems.appendChild(li);

        // Save todo item to Firebase
        saveToFirebase({ id: todoId, item: todoValue.value, status: false });

        todoValue.value = "";
        setAlertMessage("Todo item Created Successfully!");
    }
}

function generateUniqueId() {
    return '_' + Math.random().toString(36).substr(2, 9); // Generate a random unique ID
}


function UpdateToDoItems(e) {
    if (e.parentElement.parentElement.querySelector("div").style.textDecoration === "") {
        todoValue.value = e.parentElement.parentElement.querySelector("div").innerText;
        updateText = e.parentElement.parentElement.querySelector("div");
        console.log("updateText:", updateText); // Add this line for debugging
        console.log("updateText dataset:", updateText.dataset); // Add this line for debugging
        if (!updateText.dataset.todoId) {
            console.error("Error: Unable to extract todoId from updateText.");
            return;
        }
        addUpdate.setAttribute("onclick", "UpdateOnSelectionItems()");
        addUpdate.setAttribute("src", "refresh.png");
        todoValue.focus();
    }
}





function UpdateOnSelectionItems() {
    // Check if todoValue is not empty
    if (todoValue.value.trim() === "") {
        setAlertMessage("Please enter your todo text!");
        return;
    }

    // Check if updateText is defined and contains the dataset
    if (!updateText || !updateText.dataset || !updateText.dataset.todoId) {
        console.error("Error: Unable to extract todoId from updateText.");
        return;
    }

    const todoText = todoValue.value.trim(); // Trim whitespace from the input value
    const todoId = updateText.dataset.todoId; // Get the ID of the todo item to be updated

    // Update todo item in Firebase
    database.ref('todos/' + todoId).update({ item: todoText })
        .then(() => {
            // Update the UI with the new text
            updateText.innerText = todoText;
            // Reset input value and button attributes
            todoValue.value = "";
            addUpdate.setAttribute("onclick", "CreateToDoItems()");
            addUpdate.setAttribute("src", "plus.png");
            setAlertMessage("Todo item Updated Successfully!");
        })
        .catch((error) => {
            console.error('Error updating todo item in Firebase:', error);
            setAlertMessage("Error updating todo item. Please try again later.");
        });
}



function DeleteToDoItems(e) {
    let deleteValue = e.parentElement.parentElement.querySelector("div").innerText;

    if (confirm(`Are you sure you want to delete this ${deleteValue}!`)) {
        e.parentElement.parentElement.setAttribute("class", "deleted-item");
        todoValue.focus();

        database.ref('todos').once('value')
            .then((snapshot) => {
                const todoData = snapshot.val();
                Object.keys(todoData).forEach((key) => {
                    const todoItem = todoData[key];
                    if (todoItem.item === deleteValue.trim()) {
                        // Delete todo item from Firebase
                        database.ref('todos/' + key).remove();
                    }
                });
            })
            .catch((error) => {
                console.error('Error deleting data from Firebase:', error);
            });

        setTimeout(() => {
            e.parentElement.parentElement.remove();
        }, 1000);
    }
}

function CompletedToDoItems(e) {
    const todoId = e.dataset.todoId; // Get the ID of the clicked todo item
    const todoText = e.innerText.trim(); // Get the text of the clicked todo item

    // Update status of the clicked todo item in Firebase
    database.ref('todos/' + todoId).update({ status: true })
        .then(() => {
            // Update the UI to mark the todo item as completed
            const img = document.createElement("img");
            img.src = "check-mark.png";
            img.className = "todo-controls";
            e.style.textDecoration = "line-through";
            e.appendChild(img);
            e.parentElement.querySelector("img.edit").remove();

            setAlertMessage("Todo item Completed Successfully!");
        })
        .catch((error) => {
            console.error('Error updating data in Firebase:', error);
            setAlertMessage("Error updating todo item. Please try again later.");
        });
}


function setAlertMessage(message) {
    todoAlert.removeAttribute("class");
    todoAlert.innerText = message;
    setTimeout(() => {
        todoAlert.classList.add("toggleMe");
    }, 1000);
}