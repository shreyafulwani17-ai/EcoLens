const authNav = document.getElementById("auth-nav");
const token = localStorage.getItem("token");

if (token) {
    authNav.innerHTML = `
        <button id="logout-btn">Logout</button>
    `;

    document.getElementById("logout-btn").addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");

        window.location.href = "login.html";
    });
}