const addAppliances = document.getElementById("add-appliances");
const applianceContainer = document.getElementById("appliance-container");
const calculateElectricity = document.getElementById("calculate-electricity");
const electricityResult = document.getElementById("electricity-result");
const electricityEmissionFactor = 0.7;

const token = localStorage.getItem("token");
if (!token) {
    window.location.href = "login.html";
}


addAppliances.addEventListener("click",async () => {
    electricityResult.style.display = "none";
    
    const applianceCard = document.createElement("div");
    applianceCard.classList.add("appliance-card");

    applianceCard.innerHTML = `
        <div class="form-group">
            <label>Appliance</label>
            <select class="appliance">
                <option value="">Select appliance</option>
                <option value="ac">Air Conditioner</option>
                <option value="refrigerator">Refrigerator</option>
                <option value="fan">Fan</option>
                <option value="television">Television</option>
                <option value="washing-machine">Washing Machine</option>
                <option value="microwave">Microwave</option>
                <option value="oven">Oven</option>
                <option value="other">Other</option>
            </select>
        </div>

    <div class="form-group">
        <label>Power</label>

         <div class="input-with-unit">
         <input
            type="number"
            class="power"
            placeholder="Enter power"
            onwheel="this.blur()"
            min="1"
        >
        <span>W</span>
        </div>
    </div>

    <div class="form-group">
    <label>Usage Duration</label>

    <div class="input-with-unit">
        <input
            type="number"
            class="hours"
            placeholder="Hours used per day"
            onwheel="this.blur()"
            min="0"
        >
        <span>hours/day</span>
    </div>
    </div>

    <button class = "remove-appliance">Remove</button>
    `;

    applianceContainer.appendChild(applianceCard);

    const removeBtn = applianceCard.querySelector(".remove-appliance");
    removeBtn.addEventListener("click",() => {
        applianceCard.remove();
    })

})

calculateElectricity.addEventListener("click",async () => {
    const appliances = document.querySelectorAll(".appliance-card");

    let totalKwh = 0;

    appliances.forEach((appliance) => {

        const power = Number(
            appliance.querySelector(".power").value
        );

        const hours = Number(
            appliance.querySelector(".hours").value
        );

        if (power > 0 && hours > 0) {

            const monthlyKwh =
                (power * hours * 30) / 1000;

            totalKwh += monthlyKwh;
        }
    });

    const totalEmission =
        totalKwh * electricityEmissionFactor;

    electricityResult.style.display = "block";
    electricityResult.innerHTML = `
    <h3>Electricity Carbon Emission</h3>
    <p>${totalEmission.toFixed(2)} kg CO₂e per month</p>
    `;

    localStorage.setItem("electricityEmission", totalEmission.toFixed(2));

    const response = await fetch("/api/electricity",{
        method : "POST",
        headers : {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            emission : totalEmission.toFixed(2)
        })
    })
    handleAuthError(response);
});
