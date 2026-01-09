// Initialize Map
// Coordinates for Bandengan, Jepara
const mapConfig = {
    center: [-6.568, 110.655],
    zoom: 14
};

const map = L.map('map').setView(mapConfig.center, mapConfig.zoom);

// Base Maps
const baseLayers = {
    "OpenStreetMap": L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }),
    "Satellite": L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri'
    })
};

// Add default base layer
baseLayers["OpenStreetMap"].addTo(map);

// Custom Panes for Robust Layer Stacking
map.createPane('bgPane');
map.getPane('bgPane').style.zIndex = 300; // Below standard overlay (400)
map.getPane('bgPane').style.pointerEvents = 'none';

map.createPane('fgPane');
map.getPane('fgPane').style.zIndex = 450; // Above standard overlay but below markers (600)
map.getPane('fgPane').style.pointerEvents = 'none';

// Feature Groups for Layer Control

// Feature Groups for Layer Control
const adminLayer = L.layerGroup().addTo(map);
const rwLayer = L.layerGroup().addTo(map);
const rtLayer = L.layerGroup().addTo(map);
const roadsLayer = L.layerGroup().addTo(map);
const riversLayer = L.layerGroup().addTo(map);
const agriLayer = L.layerGroup().addTo(map);
const facilitiesLayer = L.layerGroup().addTo(map);

// Icons
const icons = {
    school: L.divIcon({
        className: 'custom-div-icon',
        html: "<div style='background-color:#3498db; width:30px; height:30px; border-radius:50%; border:2px solid white; display:flex; justify-content:center; align-items:center;'><i class='fa-solid fa-school' style='color:white'></i></div>",
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    }),
    mosque: L.divIcon({
        className: 'custom-div-icon',
        html: "<div style='background-color:#2ecc71; width:30px; height:30px; border-radius:50%; border:2px solid white; display:flex; justify-content:center; align-items:center;'><i class='fa-solid fa-mosque' style='color:white'></i></div>",
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    }),
    office: L.divIcon({
        className: 'custom-div-icon',
        html: "<div style='background-color:#e67e22; width:30px; height:30px; border-radius:50%; border:2px solid white; display:flex; justify-content:center; align-items:center;'><i class='fa-solid fa-building-user' style='color:white'></i></div>",
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    }),
    tourism: L.divIcon({
        className: 'custom-div-icon',
        html: "<div style='background-color:#ae4ccf; width:30px; height:30px; border-radius:50%; border:2px solid white; display:flex; justify-content:center; align-items:center;'><i class='fa-solid fa-umbrella-beach' style='color:white'></i></div>",
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    }),
    hotel: L.divIcon({
        className: 'custom-div-icon',
        html: "<div style='background-color:#8e44ad; width:30px; height:30px; border-radius:50%; border:2px solid white; display:flex; justify-content:center; align-items:center;'><i class='fa-solid fa-bed' style='color:white'></i></div>",
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    }),
    restaurant: L.divIcon({
        className: 'custom-div-icon',
        html: "<div style='background-color:#d35400; width:30px; height:30px; border-radius:50%; border:2px solid white; display:flex; justify-content:center; align-items:center;'><i class='fa-solid fa-utensils' style='color:white'></i></div>",
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    }),
    default: L.divIcon({
        className: 'custom-div-icon',
        html: "<div style='background-color:#95a5a6; width:30px; height:30px; border-radius:50%; border:2px solid white; display:flex; justify-content:center; align-items:center;'><i class='fa-solid fa-map-pin' style='color:white'></i></div>",
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    })
};

// Function to handle feature click
function onFeatureClick(e) {
    const props = e.target.feature.properties;
    showInfoPanel(props);
}

// Load Admin Boundary (Polygon)
fetch('data/bandengan_admin.json')
    .then(response => response.json())
    .then(data => {
        L.geoJSON(data, {
            pane: 'bgPane', // Force to background
            style: {
                color: '#333333', // Dark Gray/Black
                weight: 6, // Thickest
                opacity: 0.8,
                fill: false
            },
            onEachFeature: function (feature, layer) {
                // No interaction needed for background
            }
        }).addTo(adminLayer);
    })
    .catch(err => console.error("Error loading admin data:", err));

// Load RW Boundary (Polygon)
fetch('data/bandengan_rw.json')
    .then(response => response.json())
    .then(data => {
        L.geoJSON(data, {
            pane: 'fgPane', // Force to foreground
            style: {
                color: '#c0392b', // Red
                weight: 3, // Medium
                opacity: 1,
                fillOpacity: 0.05,
                dashArray: '10, 5'
            },
            onEachFeature: function (feature, layer) {
                layer.on('click', (e) => {
                    const props = e.target.feature.properties;
                    // Prevent propagation to admin layer if they overlap
                    L.DomEvent.stopPropagation(e);

                    showInfoPanel({
                        name: `RW ${props.rw}`,
                        type: 'Wilayah RW',
                        description: `Desa: ${props.desa}`
                    });
                });
                layer.bindTooltip(`RW ${feature.properties.rw}`, { permanent: true, direction: "center", className: "rw-label" }).openTooltip();
            }
        }).addTo(rwLayer);
    })
    .catch(err => console.error("Error loading RW data:", err));

// Load Facilities (Points)
fetch('data/facilities.json')
    .then(response => response.json())
    .then(data => {
        L.geoJSON(data, {
            pointToLayer: function (feature, latlng) {
                const type = feature.properties.type;
                return L.marker(latlng, { icon: icons[type] || icons.default });
            },
            onEachFeature: function (feature, layer) {
                layer.bindPopup(`<b>${feature.properties.name}</b>`);
                layer.on('click', onFeatureClick);
            }
        }).addTo(facilitiesLayer);
    })
    .catch(err => console.error("Error loading facilities data:", err));

// Load Roads (Lines)
fetch('data/roads.json')
    .then(response => response.json())
    .then(data => {
        L.geoJSON(data, {
            style: {
                color: '#f39c12',
                weight: 3,
                opacity: 1
            },
            onEachFeature: function (feature, layer) {
                layer.bindPopup(`<b>${feature.properties.name}</b><br>Panjang: ${feature.properties.length}`);
                layer.on('click', (e) => {
                    // Prevent propagation to background layers
                    L.DomEvent.stopPropagation(e);

                    showInfoPanel({
                        name: feature.properties.name,
                        type: feature.properties.type,
                        description: `Panjang: ${feature.properties.length}`
                    });
                });
            }
        }).addTo(roadsLayer);
    })
    .catch(err => console.error("Error loading roads data:", err));

// Load RT Boundary
fetch('data/bandengan_rt.json')
    .then(response => response.json())
    .then(data => {
        L.geoJSON(data, {
            pane: 'fgPane', // Force to foreground pane
            style: {
                color: '#f39c12',
                weight: 1.5,
                opacity: 1,
                fillOpacity: 0,
                dashArray: '5, 5'
            },
            onEachFeature: function (feature, layer) {
                layer.on('click', (e) => {
                    L.DomEvent.stopPropagation(e);
                    const props = e.target.feature.properties;
                    showInfoPanel({
                        name: `RT ${props.rt} / RW ${props.rw}`,
                        type: 'Wilayah RT',
                        description: `Ketua RT: ${props.ketua_rt}<br>KK: ${props.kk}`
                    });
                });
            }
        }).addTo(rtLayer);
    })
    .catch(err => console.error("Error loading RT data:", err));

// Load Rivers
fetch('data/rivers.json')
    .then(response => response.json())
    .then(data => {
        L.geoJSON(data, {
            style: {
                color: '#3498db',
                weight: 3
            },
            onEachFeature: function (feature, layer) {
                layer.on('click', (e) => {
                    L.DomEvent.stopPropagation(e);
                    showInfoPanel({
                        name: feature.properties.name || "Sungai",
                        type: "Sungai",
                        description: `Lebar: ${feature.properties.width || '-'}`
                    });
                });
            }
        }).addTo(riversLayer);
    })
    .catch(err => console.error("Error loading rivers data:", err));

// Load Agriculture
fetch('data/agriculture.json')
    .then(response => response.json())
    .then(data => {
        L.geoJSON(data, {
            style: {
                color: '#27ae60',
                fillColor: '#2ecc71',
                weight: 1,
                fillOpacity: 0.4
            },
            onEachFeature: function (feature, layer) {
                layer.on('click', (e) => {
                    L.DomEvent.stopPropagation(e);
                    showInfoPanel({
                        name: feature.properties.type,
                        type: "Pertanian",
                        description: `Luas: ${feature.properties.luas}<br>Pemilik: ${feature.properties.pemilik}`
                    });
                });
            }
        }).addTo(agriLayer);
    })
    .catch(err => console.error("Error loading agriculture data:", err));


// Layer Control Logic (Sidebar)
document.getElementById('layer-admin').addEventListener('change', function (e) {
    if (e.target.checked) map.addLayer(adminLayer);
    else map.removeLayer(adminLayer);
});

document.getElementById('layer-rw').addEventListener('change', function (e) {
    if (e.target.checked) map.addLayer(rwLayer);
    else map.removeLayer(rwLayer);
});

document.getElementById('layer-roads').addEventListener('change', function (e) {
    if (e.target.checked) map.addLayer(roadsLayer);
    else map.removeLayer(roadsLayer);
});

document.getElementById('layer-rt').addEventListener('change', function (e) {
    if (e.target.checked) map.addLayer(rtLayer);
    else map.removeLayer(rtLayer);
});

document.getElementById('layer-rivers').addEventListener('change', function (e) {
    if (e.target.checked) map.addLayer(riversLayer);
    else map.removeLayer(riversLayer);
});

document.getElementById('layer-agriculture').addEventListener('change', function (e) {
    if (e.target.checked) map.addLayer(agriLayer);
    else map.removeLayer(agriLayer);
});

document.getElementById('layer-facilities').addEventListener('change', function (e) {
    if (e.target.checked) map.addLayer(facilitiesLayer);
    else map.removeLayer(facilitiesLayer);
});

// Info Panel Logic
const infoPanel = document.getElementById('feature-info');
const infoContent = document.getElementById('info-content');

function showInfoPanel(props) {
    infoContent.innerHTML = `
        <h3>${props.name}</h3>
        <p><strong>Tipe:</strong> ${props.type || '-'}</p>
        <p><strong>Keterangan:</strong> ${props.description || '-'}</p>
    `;
    infoPanel.classList.remove('hidden');
}

function closeInfo() {
    infoPanel.classList.add('hidden');
}

// Search Logic (Simple Client-side)
document.getElementById('searchInput').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        const query = this.value.toLowerCase();
        let found = false;

        // Search in facilities
        facilitiesLayer.eachLayer(function (layer) {
            if (found) return;
            const props = layer.feature.properties;
            if (props.name.toLowerCase().includes(query)) {
                map.flyTo(layer.getLatLng(), 16);
                layer.openPopup();
                showInfoPanel(props);
                found = true;
            }
        });

        if (!found) {
            alert('Lokasi tidak ditemukan');
        }
    }
});
