var database = firebase.database();

// Function to handle form submission
document.getElementById('entryForm').addEventListener('submit', function(event) {
    event.preventDefault(); // Prevent the form from submitting normally

    // Get values from the form
    var entryTitle = document.getElementById('entry-title').value;
    var entryText = document.getElementById('entry').value;

    // Save the entry to Firebase
    saveEntryToFirebase(entryTitle, entryText);

    // Clear the form fields after submission
    document.getElementById('entryForm').reset();
});

// Function to save entry to Firebase
function saveEntryToFirebase(title, text) {
    // Push the new entry to the database
    database.ref('journalEntries').push({
        title: title,
        text: text,
        timestamp: firebase.database.ServerValue.TIMESTAMP // Optional: include a timestamp
    });
}

function displayEntries() {
    var entriesRef = database.ref('journalEntries');
    entriesRef.on('value', function(snapshot) {
        var entries = snapshot.val();
        var entryResultsSection = document.getElementById('entryResultsSection');
        if (entryResultsSection) {
            entryResultsSection.innerHTML = ''; // Clear previous entries
            var journalCounter = 1;

            for (var key in entries) {
                if (entries.hasOwnProperty(key)) {
                    var entry = entries[key];
                    var entryElement = document.createElement('div');
                    entryElement.classList.add('entry');

                    // Add heading for each journal
                    var heading = document.createElement('h2');
                    heading.textContent = 'Journal ' + journalCounter;
                    entryElement.appendChild(heading);

                    // Add title and text for each journal
                    var title = document.createElement('h3');
                    title.textContent = entry.title;
                    entryElement.appendChild(title);

                    var text = document.createElement('p');
                    text.textContent = entry.text;
                    entryElement.appendChild(text);

                    entryResultsSection.appendChild(entryElement);

                    // Add a separator line after each entry
                    var separator = document.createElement('hr');
                    entryResultsSection.appendChild(separator);

                    journalCounter++;
                }
            }
        }
    });
}


// Call the displayEntries function to show entries initially
displayEntries();