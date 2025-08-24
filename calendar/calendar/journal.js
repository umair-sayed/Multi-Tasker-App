var database = firebase.database();

// Function to handle form submission
document.getElementById('entryForm').addEventListener('submit', function(event) {
    event.preventDefault(); // Prevent the form from submitting normally

    // Get values from the form
    var entryTitle = document.getElementById('journalTitle').value;
    var entryText = document.getElementById('journalEntries').value;

    // Check if the user is logged in
    var user = firebase.auth().currentUser;
    if (user) {
        // Get the user's ID
        var userId = user.uid;

        // Get the date parameter from the URL
        var urlParams = new URLSearchParams(window.location.search);
        var selectedDate = urlParams.get('date');

        // Check if the selected date is available
        if (selectedDate) {
            // Save the entry to Firebase under the user's ID and the specific date
            saveEntryToFirebase(userId, selectedDate, entryTitle, entryText, function() {
                // After saving the entry, reload the page
                location.reload();
            });
        } else {
            console.error("No date parameter found in URL");
        }

        // Clear the form fields after submission
        document.getElementById('entryForm').reset();
    } else {
        // No user logged in, prompt them to log in or redirect to the login page
        alert("Please log in to save your entry.");
        // You can also redirect them to the login page
        // window.location.href = "login.html";
    }
});

// Function to save entry to Firebase
function saveEntryToFirebase(userId, date, title, text, callback) {
    // Save the entry under the user's ID and the specific date
    database.ref('users/' + userId + '/journalEntries/' + date).push({
        title: title,
        text: text
    }).then(function() {
        // After saving the new entry, execute the callback function
        if (callback && typeof callback === 'function') {
            callback();
        }
    }).catch(function(error) {
        console.error("Error saving entry: ", error);
    });
}