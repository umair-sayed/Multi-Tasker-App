document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const firstname = document.getElementById("firstname").value;
    const lastname = document.getElementById("lastname").value;

    signUp(email, password, firstname, lastname);
});

function signUp(email, password, firstname, lastname) {
    clearErrorMessage();

    firebase.auth().createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            const user = userCredential.user;
            const userId = user.uid; // Retrieve the user's UID
            // Send email verification
            user.sendEmailVerification()
                .then(() => {
                    console.log("Verification email sent");
                    // Save user details to Firebase with their UID
                    saveEntryToFirebase(userId, firstname, lastname, () => {
                        // Callback function to reload the page after saving data
                        alert("Verification Email Sent")
                        location.replace("login.html");
                    });
                })
                .catch((error) => {
                    console.error("Error sending verification email:", error);
                    displayErrorMessage(error.message);
                });
        })
        .catch((error) => {
            console.error("Error creating user:", error);
            displayErrorMessage(error.message);
        });
}

function saveEntryToFirebase(userId, firstname, lastname, callback) {
    const database = firebase.database();
    // Save the entry under a node with the user's UID
    database.ref('users/' + userId).set({
        firstname: firstname,
        lastname: lastname
    }).then(() => {
        // After saving the new entry, execute the callback function
        if (callback && typeof callback === 'function') {
            callback();
        }
    }).catch((error) => {
        console.error("Error saving entry: ", error);
    });
}

function clearErrorMessage() {
    const errorMessage = document.getElementById("error");
    errorMessage.innerHTML = ""; // Clear the error message content
}

function displayErrorMessage(message) {
    const errorMessage = document.getElementById("error");
    errorMessage.innerHTML = message; // Set the error message content

    // Clear the error message after 5 seconds
    setTimeout(clearErrorMessage, 5000);
}

firebase.auth().onAuthStateChanged((user) => {
    if (user) {
        sessionStorage.setItem("user", JSON.stringify(user));
        //location.replace("/calendar/calendar/calendar.html");
    }
});



function login() {
    clearErrorMessage();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    firebase.auth().signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            const user = userCredential.user;
            if (user.emailVerified) {

                location.replace("/calendar/calendar/calendar.html");
            } else {
                // User is not verified, display an error message
                document.getElementById("error").innerHTML = "Please verify your email address first.";

            }

        })

    .catch((error) => {
        document.getElementById("error").innerHTML = error.message;
    });
}

function logout() {
    sessionStorage.removeItem("user");
    // Redirect the user to the login page or perform other actions
    location.replace("login.html");
}

function sendVerificationEmail(email, password) {
    firebase.auth().createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            const user = userCredential.user;
            // Send email verification
            user.sendEmailVerification()
                .then(() => {
                    console.log("Verification email sent");
                    // You can display a message to the user to check their email for verification
                })
                .catch((error) => {
                    console.error("Error sending verification email:", error);
                    document.getElementById("error").innerHTML = error.message;
                });
        })
        .catch((error) => {
            console.error("Error creating user:", error);
            document.getElementById("error").innerHTML = error.message;
        });
}

function forgotPass() {
    const email = document.getElementById("email").value;
    firebase.auth().sendPasswordResetEmail(email)
        .then(() => {
            alert("Reset link sent to your email id");
        })
        .catch((error) => {
            document.getElementById("error").innerHTML = error.message;
        });
}

document.addEventListener("DOMContentLoaded", function() {
    clearErrorMessage();
});

function getUserSession() {
    const userSession = sessionStorage.getItem("user");
    if (userSession) {
        return JSON.parse(userSession);
    } else {
        return null;
    }
}

function getFormValues() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    return { email, password };
}