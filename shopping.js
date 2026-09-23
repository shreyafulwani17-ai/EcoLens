const onlineBtn = document.getElementById("online-btn");
const storeBtn = document.getElementById("store-btn");

const onlineSection = document.getElementById("online-section");
const storeSection = document.getElementById("store-section");

const token = localStorage.getItem("token");
if (!token) {
    window.location.href = "login.html";
}

const shoppingEmissionFactor = {
    car: 0.209,
    motorcycle: 0.113,
    bus: 0.089,
    train: 0.041,
    bicycle: 0,
    walking: 0
};
const onlineEmissionFactor = 0.27;


// ONLINE SHOPPING
onlineBtn.addEventListener("click", async () => {
    onlineSection.style.display = "block";
    storeSection.style.display = "none";

    onlineSection.innerHTML = `
        <h3>Online Shopping Details</h3>

        <label>How frequently do you shop online?</label>

        <select id="shopping-frequency">
            <option value="">Select Frequency</option>
            <option value="weekly">Once a week</option>
            <option value="2-3-weekly">2–3 times a week</option>
            <option value="monthly">Once a month</option>
            <option value="2-3-monthly">2–3 times a month</option>
            <option value="rarely">Rarely</option>
        </select>

        <label>Average Delivery Distance (km):</label>

        <input type="number"
               id="delivery-distance"
               min="0"
               onwheel="this.blur()" 
               placeholder="Enter approximate distance">

        <button id="calculate-online">
            Calculate Emissions
        </button>

        <div id="online-result"></div>
    `;

    storeSection.innerHTML = "";


    // ONLINE CALCULATION
    const calculateOnlineBtn =
        document.getElementById("calculate-online");

    calculateOnlineBtn.addEventListener("click", async () => {

        const frequency =
            document.getElementById("shopping-frequency").value;

        const distance =
            Number(document.getElementById("delivery-distance").value);

        if (frequency === "" || distance <= 0) {

            document.getElementById("online-result").innerHTML = `
                <p>Please enter valid details.</p>
            `;

            return;
        }

        let tripsPerMonth = 0;

        if (frequency === "weekly") {
            tripsPerMonth = 4;
        }
        else if (frequency === "2-3-weekly") {
            tripsPerMonth = 10;
        }
        else if (frequency === "monthly") {
            tripsPerMonth = 1;
        }
        else if (frequency === "2-3-monthly") {
            tripsPerMonth = 2;
        }
        else if (frequency === "rarely") {
            tripsPerMonth = 0.5;
        }

        const totalDistance =
            distance * tripsPerMonth;

        const emission =
            totalDistance *  onlineEmissionFactor;

        document.getElementById("online-result").innerHTML = `
            <h3>Online Shopping Carbon Footprint</h3>
            <p>${emission.toFixed(2)} kg CO₂e per month</p>
        `;

        localStorage.setItem("onlineShoppingEmission", emission);

        const response = await fetch("/api/shopping", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                type: "online",
                emission: emission
            })
        });
        handleAuthError(response);
    });
});


// IN-STORE SHOPPING
storeBtn.addEventListener("click", async () => {

    storeSection.style.display = "block";
    onlineSection.style.display = "none";

    storeSection.innerHTML = `
        <h3>In-Store Shopping Details</h3>

        <label>Distance to Store (km):</label>

        <input type="number"
               id="store-distance"
               min="0"
               onwheel="this.blur()" 
               placeholder="Enter distance">

        <label>How many times do you visit the store?</label>

        <input type="number"
               id="store-trips"
               min="1"
               onwheel="this.blur()" 
               placeholder="Enter number of trips">

        <label>Mode of Transport:</label>

        <select id="store-transport">
            <option value="">Select Transport</option>
            <option value="car">Car</option>
            <option value="motorcycle">Motorcycle</option>
            <option value="bus">Bus</option>
            <option value="train">Train</option>
            <option value="bicycle">Bicycle</option>
            <option value="walking">Walking</option>
        </select>

        <button id="calculate-store">
            Calculate Emissions
        </button>

        <div id="store-result"></div>
    `;

    onlineSection.innerHTML = "";


    // IN-STORE CALCULATION
    const calculateStoreBtn =
        document.getElementById("calculate-store");

    calculateStoreBtn.addEventListener("click", async () => {

        const distance =
            Number(document.getElementById("store-distance").value);

        const trips =
            Number(document.getElementById("store-trips").value);

        const transport =
            document.getElementById("store-transport").value;

        if (distance <= 0 || trips <= 0 || transport === "") {

            document.getElementById("store-result").innerHTML = `
                <p>Please enter valid details.</p>
            `;

            return;
        }

        // Distance × 2 = going + coming back
        const totalDistance =
            distance * 2 * trips;

        const emission =
            totalDistance * shoppingEmissionFactor[transport];

        document.getElementById("store-result").innerHTML = `
            <h3>In-Store Shopping Carbon Footprint</h3>
            <p>${emission.toFixed(2)} kg CO₂e</p>
        `;

        localStorage.setItem("storeShoppingEmission", emission);

        const response = await fetch("/api/shopping", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                type: "store",
                emission: emission
            })
        });
        handleAuthError(response);
    });
});