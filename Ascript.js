// Regions data
const emirateRegions = {
    abu_dhabi: ["Al Ain", "Mussafah", "Al Dhafra", "Abu Dhabi City"],
    dubai: ["Deira", "Bur Dubai", "Jumeirah", "Dubai Marina", "Al Quoz"],
    sharjah: ["Al Nahda", "Al Majaz", "Al Khan", "Muwaileh"],
    ajman: ["Ajman City", "Al Jurf", "Al Nuaimia"],
    umm_al_quwain: ["Umm Al Quwain City", "Falaj Al Mualla"],
    ras_al_khaimah: ["Al Nakheel", "Al Hamra", "Julfar"],
    fujairah: ["Fujairah City", "Dibba Al-Fujairah", "Masafi"]
};

// DOM Elements
const emirateSelect = document.getElementById('emirate');
const regionSelect = document.getElementById('region');
const gpsStatus = document.getElementById('gps-status');
const coordEastInput = document.getElementById('coordEast');
const coordNorthInput = document.getElementById('coordNorth');
const coordinatesInput = document.getElementById('coordinates');
const form = document.getElementById('sectionA-form');
const submitButton = form.querySelector('.submit-button');
const confirmationMsg = document.getElementById('confirmationMsg');

// Load regions when emirate changes
emirateSelect.addEventListener('change', () => {
    const selectedEmirate = emirateSelect.value;
    regionSelect.innerHTML = '<option value="">-- Select Region --</option>';

    if (emirateRegions[selectedEmirate]) {
        emirateRegions[selectedEmirate].forEach(region => {
            const option = document.createElement('option');
            option.value = region.toLowerCase().replace(/\s+/g, '_');
            option.textContent = region;
            regionSelect.appendChild(option);
        });
    }
});

// GPS Location
document.getElementById('getGPS').addEventListener('click', () => {
    if (!navigator.geolocation) {
        showMessage("Geolocation not supported by your browser", "error");
        return;
    }

    gpsStatus.textContent = "Locating...";
    gpsStatus.style.color = "#4a6fa5";

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            coordEastInput.value = lon;
            coordNorthInput.value = lat;
            coordinatesInput.value = `${lon.toFixed(6)}, ${lat.toFixed(6)}`;
            gpsStatus.textContent = "Location captured";
            gpsStatus.style.color = "#2a7a42";
        },
        (error) => {
            gpsStatus.textContent = "Location access denied";
            gpsStatus.style.color = "#dc3545";
        }
    );
});

// Form Submission
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    submitButton.disabled = true;
    submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

    // Validate required fields
    const requiredFields = [
        'interviewDate', 'emirate', 'region', 'city',
        'farmName', 'farmCode', 'coordinates', 'farmType'
    ];
    
    const farmType = document.getElementById('farmType').value;
    if (farmType === 'commercial') {
        requiredFields.push('managerType');
    }
    
    let isValid = true;
    for (const fieldId of requiredFields) {
        const field = document.getElementById(fieldId);
        if (!field.value.trim()) {
            field.style.borderColor = '#dc3545';
            isValid = false;
        } else {
            field.style.borderColor = '#ddd';
        }
    }

    if (!isValid) {
        showMessage('Please fill all required fields', 'error');
        submitButton.disabled = false;
        submitButton.innerHTML = '<i class="fas fa-save"></i> Save & Continue';
        return;
    }

    try {
        // Create survey object
        const farmId = 'farm_' + Date.now(); // e.g., "farm_1718923456789"
        const sectionA = {
            farmId: farmId,
            section: 'A',
            enumerator: document.getElementById('enumerator').value.trim(),
            date: document.getElementById('interviewDate').value,
            emirate: emirateSelect.value,
            region: regionSelect.value,
            city: document.getElementById('city').value.trim(),
            farmName: document.getElementById('farmName').value.trim(),
            farmCode: document.getElementById('farmCode').value.trim(),
            coordinates: coordinatesInput.value,
            coordEast: coordEastInput.value,
            coordNorth: coordNorthInput.value,
            farmType: farmType,
            managerType: farmType === 'commercial' ? document.getElementById('managerType').value : 'N/A'
        };

        // Save to backend
        const response = await fetch('/api/survey', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(sectionA)
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Server error');

        // Navigation logic
        if (sectionA.farmType === 'family' || sectionA.managerType === 'family') {
            window.location.href = `Bindex.html?farmId=${farmId}`;
        } else {
            window.location.href = `Cindex.html?farmId=${farmId}`;
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage(error.message || 'Error saving data. Please try again.', 'error');
        submitButton.disabled = false;
        submitButton.innerHTML = '<i class="fas fa-save"></i> Save & Continue';
    }
});

function showMessage(message, type) {
    confirmationMsg.textContent = message;
    confirmationMsg.className = type + '-message';
    confirmationMsg.style.display = 'block';
    
    setTimeout(() => {
        confirmationMsg.style.display = 'none';
    }, 5000);
}


