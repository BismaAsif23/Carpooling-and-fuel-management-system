// Map initialization and geolocation logic
let map;
let routingControl;
let userLat = 51.505;
let userLon = -0.09;

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('map')) {
        initMap();
    }
});

function initMap() {
    map = L.map('map').setView([userLat, userLon], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap'
    }).addTo(map);
}

function getUserLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                userLat = position.coords.latitude;
                userLon = position.coords.longitude;
                map.setView([userLat, userLon], 14);
                L.marker([userLat, userLon]).addTo(map).bindPopup("You are here.").openPopup();
                document.getElementById('start-location').value = "Current Location";
            },
            (error) => {
                console.error("Error fetching location:", error);
                alert("Unable to retrieve your location.");
            }
        );
    } else {
        alert("Geolocation is not supported by this browser.");
    }
}

function calculateRoute() {
    const endLocation = document.getElementById('end-location').value;
    if (!endLocation) {
        alert("Please enter a destination.");
        return;
    }

    // Geocode destination (simple placeholder logic, normally use Nominatim API)
    // For demonstration, let's assume we just use a hardcoded destination coordinate if they type something
    // Or we can ask user to use coordinates.
    // Better: We fetch from Nominatim API
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${endLocation}`)
        .then(response => response.json())
        .then(data => {
            if (data && data.length > 0) {
                const destLat = parseFloat(data[0].lat);
                const destLon = parseFloat(data[0].lon);

                if (routingControl) {
                    map.removeControl(routingControl);
                }

                routingControl = L.Routing.control({
                    waypoints: [
                        L.latLng(userLat, userLon),
                        L.latLng(destLat, destLon)
                    ],
                    routeWhileDragging: true,
                    lineOptions: {
                        styles: [{color: '#00f2fe', opacity: 0.8, weight: 6}]
                    }
                }).addTo(map);

                routingControl.on('routesfound', function(e) {
                    const routes = e.routes;
                    const summary = routes[0].summary;
                    const distKm = (summary.totalDistance / 1000).toFixed(2);
                    
                    document.getElementById('dist-val').innerText = distKm;
                    document.getElementById('route-info').style.display = 'block';

                    // Fetch fuel estimates
                    fetch(`/api/calculate_fuel?distance=${distKm}`)
                        .then(res => res.json())
                        .then(data => {
                            document.getElementById('fuel-val').innerText = data.estimated_fuel_liters.toFixed(2) + " ($" + data.estimated_cost.toFixed(2) + ")";
                        });
                });
            } else {
                alert("Destination not found!");
            }
        });
}

// Attach to button
document.addEventListener('DOMContentLoaded', () => {
    const calcBtn = document.querySelector('button.w-100.btn-primary');
    if(calcBtn && document.getElementById('map')) {
        calcBtn.setAttribute('onclick', 'calculateRoute()');
        calcBtn.removeAttribute('type');
    }
});
