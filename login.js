const loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    fetch("/api/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email: email,
            password: password
        })
    })
    .then(response => response.json())
    .then(data => {

        console.log(data);

        if (data.token) {
            localStorage.setItem("token", data.token);

            window.location.href = "index.html";
        } else {
            document.getElementById("login-message").textContent =
                data.message;
        }
    })
    .catch(error => {
        console.log("Login error:", error);

        document.getElementById("login-message").textContent =
            "Something went wrong";
    });
});
