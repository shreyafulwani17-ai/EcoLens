function handleAuthError(response) {
    if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");

        window.location.href = "login.html";
        return true;
    }

    return false;
}