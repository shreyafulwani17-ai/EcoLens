
const addFoodBtn = document.getElementById("add-food");
const foodContainer = document.getElementById("food-container");
const calculateFoodBtn = document.getElementById("calculate-food");
const foodResult = document.getElementById("food-result");


const token = localStorage.getItem("token");
if (!token) {
    window.location.href = "login.html";
}

const emissionFactor = {
    beef: 60,
    mutton: 24,
    cheese: 21,
    chicken: 6,
    pork: 7,
    fish: 5,
    eggs: 4.5,
}

const mealEmissionFactor = {
    pizza: {
        slice: 0.7,
        pizza: 5.6
    },

    burger: {
        piece: 2.5
    },

    biryani: {
        plate: 2.0
    },

    noodles: {
        plate: 1.2,
        bowl: 1.2
    },

    sandwich: {
        piece: 0.8
    },
    milk: {
        glass: 0.75,
        litre: 3
    },
    rice : {
        plate : 1.0
    }
};

addFoodBtn.addEventListener("click",() => {
    foodResult.style.display = "none";
    const foodCard = document.createElement("div");
    foodCard.classList.add("food-card");

    foodCard.innerHTML = `
    <label>Food Item: </label>
    <select class="food-item">
            <option value="">Select Food</option>
            <option value="beef">Beef</option>
            <option value="mutton">Mutton</option>
            <option value="cheese">Cheese</option>
            <option value="chicken">Chicken</option>
            <option value="pork">Pork</option>
            <option value="fish">Fish</option>
            <option value="eggs">Eggs</option>
            <option value="milk">Milk</option>
            <option value="rice">Rice</option>
            <option value="pizza">Pizza</option>
            <option value="burger">Burger</option>
            <option value="noodles">Noodles</option>
            <option value="biryani">Biryani</option>
            <option value="sandwich">Sandwich / Wrap</option>
        </select>


    <label>Quantity:</label>
    <input type="number" class="food-quantity" placeholder="Enter qunantity"  onwheel="this.blur()"  min = "0">

    <label>Unit:</label>
        <select class="food-unit">
            <option value="kg">Kg</option>
            <option value="gram">gram</option>
        </select>

    <button class = "remove-food"> Remove</button>
    
    `
    foodContainer.appendChild(foodCard);

    const removeBtn = foodCard.querySelector(".remove-food");
    removeBtn.addEventListener("click",() => {
        foodCard.remove();
    })


    const unitSelect = foodCard.querySelector(".food-unit");
    const foodSelect = foodCard.querySelector(".food-item");

    foodSelect.addEventListener("change", function () {

        const food = foodSelect.value;

        if (food === "pizza") {
            unitSelect.innerHTML = `
                <option value="slice">Slice</option>
                <option value="pizza">Whole Pizza</option>
            `;
        }
        else if (food === "burger") {
            unitSelect.innerHTML = `
                <option value="piece">Piece</option>
            `;
        }
        else if (food === "biryani") {
            unitSelect.innerHTML = `
                <option value="plate">Plate</option>
            `;
        }
        else if (food === "noodles") {
            unitSelect.innerHTML = `
                <option value="plate">Plate</option>
                <option value="bowl">Bowl</option>
            `;
        }
        else if (food === "sandwich") {
            unitSelect.innerHTML = `
                <option value="piece">Piece</option>
            `;
        }
        else if (food === "milk") {
            unitSelect.innerHTML = `
                <option value="glass">Glass</option>
                <option value="litre">Litre</option>
            `;
        }
        else if (food === "rice") {
            unitSelect.innerHTML = `
                <option value="plate">Plate</option>
                <
            `;
        }
        else if (food === "eggs") {
            unitSelect.innerHTML = `
                <option value="piece">Piece</option>
            `;
        }
        else {
            unitSelect.innerHTML = `
                <option value="kg">Kg</option>
                <option value="gram">Gram</option>
            `;
        }
});

});


    calculateFoodBtn.addEventListener("click",async () => {
        const foodCards = document.querySelectorAll(".food-card");

        let totalEmission = 0;

        foodCards.forEach((card) => {
            const food = card.querySelector(".food-item").value;

            const quantity = Number(card.querySelector(".food-quantity").value);

            const unit = card.querySelector(".food-unit").value;

            if(food === "" || quantity <= 0){
                return;
            }
            let emission = 0;
            if (emissionFactor[food]) {

                let quantityInKg = quantity;
    
                if (unit === "gram") {
                    quantityInKg = quantity / 1000;
                }
    
                emission = quantityInKg * emissionFactor[food];
            }
    
            // Prepared meals
            else if (mealEmissionFactor[food]) {
    
                emission =
                    quantity * mealEmissionFactor[food][unit];
            }
    
            totalEmission += emission;
        });


        foodResult.style.display =  "block";
        foodResult.innerHTML = `
        <h3>Your Food Carbon Footprint</h3>
        <p>${totalEmission.toFixed(2)} kg CO₂e</p>`

        localStorage.setItem("foodEmission",totalEmission.toFixed(2));

        const response = await fetch("/api/food",{
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                emission : totalEmission.toFixed(2)
            })
        })
        handleAuthError(response);
});
