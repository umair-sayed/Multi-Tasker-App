// Check authentication state
firebase.auth().onAuthStateChanged(function(user) {
    if (user) {
        // User is signed in.
        console.log("User is signed in");

    } else {
        // User is signed out.
        console.log("User is signed out");
        // Display a message and redirect after a short delay
        alert("Please sign in to access this page.");
        setTimeout(function() {
            window.location.href = "../login.html";
        }, 1000); // Redirect after 1 second (1000 milliseconds)
    }
});