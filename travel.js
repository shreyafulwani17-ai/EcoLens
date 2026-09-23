
const transport = document.getElementById("transport");
const frequency = document.getElementById("frequency");
const passengerContainer = document.getElementById("passenger-container")
const occasionalContainer = document.getElementById("occasional-container")
const calculateBtn = document.getElementById("calculate-btn");
const travelResult = document.getElementById("travel-result");

const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}


const emissionFactors = {
    car: 0.209,
    motorcycle: 0.113,
    scooter: 0.113,
    bus: 0.104,
    train: 0.035,
    bicycle: 0,
    walking: 0
};

const frequencyMultiplier = {
    daily: 30,
    weekly: 4,
    monthly: 1,
    occasionally: 1
}

transport.addEventListener("change",() =>{
    if(transport.value === "car" || transport.value === "motorcycle" || transport.value === "scooter"){
        passengerContainer.innerHTML = `
            <div class = "form-group">
                <label for = "passengers">Number of people</label>
                <input 
                   type = "number"
                   id = "passengers"
                   min = "1"
                   value = "1" 
                ></input>
            </div>
            `;
    }
    else{
        passengerContainer.innerHTML = "";
    }
})

frequency.addEventListener("change",() => {
    if(frequency.value == "occasionally"){
        occasionalContainer.innerHTML = `
        <div class = "form-group">
        <label for = "times-per-month">Number of times per month</label>
        
        <input 
        type = "number"
        id = "times-per-month"
        min = "1"
        value = "1"
        >
        </div>`
    }else{
        occasionalContainer.innerHTML = "";
    }
})

calculateBtn.addEventListener("click", async () => {
    const selectedTransport = transport.value;
    const distance = Number(document.getElementById("distance").value)
    const selectedFrequency = frequency.value;

    if (selectedTransport === "") {
        travelResult.innerHTML = "Please select a mode of transport.";
        return;
    }

    if (distance <= 0 || isNaN(distance)) {
        travelResult.innerHTML = "Please enter a valid distance.";
        return;
    }

    if (selectedFrequency === "") {
        travelResult.innerHTML = "Please select the frequency.";
        return;
    }

    let monthlyDistance;

    if (selectedFrequency === "daily") {
        monthlyDistance = distance * 30;
    }
    else if (selectedFrequency === "weekly") {
        monthlyDistance = distance * 4;
    }
    else if (selectedFrequency === "monthly") {
        monthlyDistance = distance;
    }
    else if(selectedFrequency == "occasionally"){
        const timesPerMonth = Number(
            document.getElementById("times-per-month").value
        );
        
        if (timesPerMonth <= 0 || isNaN(timesPerMonth)) {
            travelResult.innerHTML = "Please enter a valid number of times per month.";
            return;
        }
        
        monthlyDistance = distance * timesPerMonth;
    }

    const factor = emissionFactors[selectedTransport];

    let emission;

    if (
        selectedTransport === "car" ||
        selectedTransport === "motorcycle" ||
        selectedTransport === "scooter"
    ) {

        const passengers =
            Number(document.getElementById("passengers").value);

        if (passengers <= 0 || isNaN(passengers)) {
            alert("Please enter a valid number of passengers.");
            return;
        }

        emission = (monthlyDistance * factor) / passengers;

    } 
    else{
        emission = monthlyDistance * factor;
    }
    travelResult.innerHTML = `
        <h3>Travel Carbon Emission</h3>
        <p>${emission.toFixed(2)} kg CO<sub>2</sub>e per month</p>
    `;
    localStorage.setItem("travelEmission", emission.toFixed(2));

    const response = await fetch("/api/travel",{
        method: 'POST',
        headers: {
            "Content-Type" : "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            emission: emission.toFixed(2)    
        })
    });
    handleAuthError(response);
})