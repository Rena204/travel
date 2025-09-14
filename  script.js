let currentUser = null;
let map;
let markers = [];

// Авторизация
document.getElementById("login-btn").addEventListener("click", () => {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !password) {
        alert("Введите имя и пароль");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users") || "{}");
    if (!users[username]) {
        users[username] = { password, travels: [] };
        localStorage.setItem("users", JSON.stringify(users));
        alert("Пользователь создан!");
    } else if (users[username].password !== password) {
        alert("Неверный пароль");
        return;
    }

    currentUser = username;
    document.getElementById("auth-section").classList.add("hidden");
    document.getElementById("travel-section").classList.remove("hidden");
    loadTravels();
});

// Добавление путешествия
document.getElementById("add-travel-btn").addEventListener("click", () => {
    const title = document.getElementById("travel-title").value.trim();
    const description = document.getElementById("travel-description").value.trim();
    const cost = document.getElementById("travel-cost").value;
    const location = document.getElementById("travel-location").value.trim();
    const imageFile = document.getElementById("travel-image").files[0];
    const heritagePlaces = document.getElementById("heritage-places").value.trim();
    const ratingMobility = document.getElementById("rating-mobility").value;
    const ratingSafety = document.getElementById("rating-safety").value;
    const ratingPopulation = document.getElementById("rating-population").value;
    const ratingNature = document.getElementById("rating-nature").value;

    if (!title || !description || !location) {
        alert("Заполните обязательные поля: название, описание, местоположение");
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const image = e.target.result;
        let users = JSON.parse(localStorage.getItem("users"));
        users[currentUser].travels.push({ 
            title, description, cost, location, image, 
            heritagePlaces, 
            ratings: { mobility: ratingMobility, safety: ratingSafety, population: ratingPopulation, nature: ratingNature } 
        });
        localStorage.setItem("users", JSON.stringify(users));
        clearForm();
        loadTravels();
    }

    if (imageFile) {
        reader.readAsDataURL(imageFile);
    } else {
        reader.onload({ target: { result: "" } });
    }
});

// Фильтры
document.getElementById("apply-filter").addEventListener("click", () => loadTravels(true));
document.getElementById("clear-filter").addEventListener("click", () => {
    document.getElementById("filter-location").value = "";
    document.getElementById("filter-cost").value = "";
    loadTravels();
});

// Звёздочки рейтинга
function renderStars(value) {
    let stars = "";
    for (let i = 1; i <= 5; i++) {
        stars += i <= value ? '<span class="star">&#9733;</span>' : '<span class="star star-grey">&#9733;</span>';
    }
    return stars;
}

// Загрузка путешествий
function loadTravels(applyFilter=false) {
    const travelList = document.getElementById("travel-list");
    travelList.innerHTML = "";
    clearMarkers();

    const users = JSON.parse(localStorage.getItem("users"));
    const locationFilter = document.getElementById("filter-location").value.trim().toLowerCase();
    const costFilter = document.getElementById("filter-cost").value;

    Object.values(users).forEach(user => {
        user.travels.forEach(travel => {
            if (applyFilter) {
                if (locationFilter && !travel.location.toLowerCase().includes(locationFilter)) return;
                if (costFilter && travel.cost > costFilter) return;
            }

            const card = document.createElement("div");
            card.className = "travel-card";
            card.innerHTML = `
                ${travel.image ? `<img src="${travel.image}" alt="${travel.title}">` : ""}
                <div class="travel-content">
                    <div class="travel-title">${travel.title}</div>
                    <div class="travel-description">${travel.description}</div>
                    <div class="travel-meta">Стоимость: ${travel.cost || "не указана"}</div>
                    <div class="travel-meta">Местоположение: ${travel.location}</div>
                    ${travel.heritagePlaces ? `<div class="travel-meta">Культурные места: ${travel.heritagePlaces}</div>` : ""}
                    ${travel.ratings ? `
                        <div class="rating-block">
                            <div class="rating-item"><span class="rating-label">Удобство:</span> ${renderStars(travel.ratings.mobility || 0)}</div>
                            <div class="rating-item"><span class="rating-label">Безопасность:</span> ${renderStars(travel.ratings.safety || 0)}</div>
                            <div class="rating-item"><span class="rating-label">Населенность:</span> ${renderStars(travel.ratings.population || 0)}</div>
                            <div class="rating-item"><span class="rating-label">Растительность:</span> ${renderStars(travel.ratings.nature || 0)}</div>
                        </div>
                    ` : ""}
                </div>
            `;
            travelList.appendChild(card);
            addMarker(travel.location, travel.title, travel.heritagePlaces);
        });
    });
}

// Очистка формы
function clearForm() {
    document.getElementById("travel-title").value = "";
    document.getElementById("travel-description").value = "";
    document.getElementById("travel-cost").value = "";
    document.getElementById("travel-location").value = "";
    document.getElementById("travel-image").value = "";
    document.getElementById("heritage-places").value = "";
    document.getElementById("rating-mobility").value = "";
    document.getElementById("rating-safety").value = "";
    document.getElementById("rating-population").value = "";
    document.getElementById("rating-nature").value = "";
}

// Карта
function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 55.7558, lng: 37.6173 },
        zoom: 2
    });
}

// Маркеры
function addMarker(location, title, heritagePlaces="") {
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address: location }, (results, status) => {
        if (status === "OK") {
            const marker = new google.maps.Marker({
                map: map,
                position: results[0].geometry.location,
                title: title
            });

            const infowindow = new google.maps.InfoWindow({
                content: `<strong>${title}</strong><br>${heritagePlaces ? "Культурные места: " + heritagePlaces : ""}`
            });

            marker.addListener("click", () => infowindow.open(map, marker));
            markers.push(marker);
        }
    });
}

function clearMarkers() {
    markers.forEach(m => m.setMap(null));
    markers = [];
}

window.initMap = initMap;