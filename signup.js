const signupForm = document.getElementById("signup-form");
const signupMessage = document.getElementById("signup-message");

signupForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    fetch("/api/signup", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: name,
            email: email,
            password: password
        })
    })
    .then(response => response.json())
    .then(data => {

        signupMessage.textContent = data.message;
        if (data.message === "Account created successfully") {
            signupMessage.style.color = "green";

            window.location.href = "login.html";


        } else {
            signupMessage.style.color = "red";
        }

    })
    .catch(error => {

        console.log("Signup error:", error);
        signupMessage.textContent = "Something went wrong";

    });

});
