const token = localStorage.getItem("token");
if (!token) {
    window.location.href = "login.html";
}
const logoutBtn = document.getElementById("logout-btn");

function displayEmissionRecords(data) {

    const recordsContainer =
        document.getElementById("emission-records");

    recordsContainer.innerHTML = "";

    if (data.length === 0) {
        recordsContainer.textContent = "No emission records found.";
        return;
    }

    data.forEach(item => {

        const record = document.createElement("div");

        record.className = "emission-record";

        record.innerHTML = `
        <span class="record-category">
            ${item.category}
        </span>

        <span class="record-emission">
            ${Number(item.emission).toFixed(2)} kg CO₂e
        </span>
        
        <span class = "record-date">${new Date(item.created_at).toLocaleDateString("en-IN",{
            day: "numeric",
            month: "long",
            year: "numeric"
        })}
        </span>
        
        `;

        recordsContainer.appendChild(record);
    });
}


fetch(`/api/emissions`, {
    headers: {
        "Authorization": `Bearer ${token}`
    }
})
    .then(response => response.json())
    .then(data => {

        console.log(data);

        displayEmissionRecords(data);

        let totalEmission = 0;

        let travelEmission = 0;
        let electricityEmission = 0;
        let foodEmission = 0;
        let shoppingEmission = 0;

        data.forEach(item => {

            const emission = Number(item.emission);

            totalEmission += emission;

            if (item.category === "travel") {
                travelEmission += emission;
            }

            else if (item.category === "electricity") {
                electricityEmission += emission;
            }

            else if (item.category === "food") {
                foodEmission += emission;
            }

            else if (
                item.category === "online" ||
                item.category === "store"
            ) {
                shoppingEmission += emission;
            }
        });

        document.getElementById("travel-emission").textContent =
            travelEmission.toFixed(2);

        document.getElementById("electricity-emission").textContent =
            electricityEmission.toFixed(2);

        document.getElementById("food-emission").textContent =
            foodEmission.toFixed(2);

        document.getElementById("shopping-emission").textContent =
            shoppingEmission.toFixed(2);

        document.getElementById("total-emission").textContent =
            totalEmission.toFixed(2);
    });

    logoutBtn.addEventListener("click", () => {

        localStorage.removeItem("userId");
        localStorage.removeItem("token");
    
        window.location.href = "login.html";
    
    });


