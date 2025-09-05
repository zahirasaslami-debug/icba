// Get farmId from URL
const urlParams = new URLSearchParams(window.location.search);
const farmId = urlParams.get('farmId');

// DOM Elements
const form = document.getElementById('sectionD-form');
const confirmationMsg = document.getElementById('confirmationMsg');

// Irrigation methods
const IRRIGATION_METHODS = [
    'surface',
    'drip',
    'sprinkler',
    'pivot',
    'subsurface'
];

// Load existing data
async function loadExistingData() {
    try {
        // Try to load from backend first
        const response = await fetch(`/api/survey/${farmId}`);
        if (response.ok) {
            const fullSurvey = await response.json();
            if (fullSurvey.sectionD) {
                populateForm(fullSurvey.sectionD);
                return;
            }
        }
        
        // Fallback to localStorage if backend fails or no data
        const surveys = JSON.parse(localStorage.getItem('allSurveys')) || [];
        const existingData = surveys.find(s => s.farmId === farmId && s.section === 'D');
        if (existingData) populateForm(existingData);
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// Form submission handler
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Create loading state
    const submitBtn = form.querySelector('.submit-button');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

    try {
        // Prepare Section D data
        const sectionDData = {
            irrigationData: getIrrigationData()
        };

        // Save to backend
        const saveResponse = await saveToBackend(sectionDData);
        if (!saveResponse.ok) throw new Error('Failed to save to server');

        // Save to localStorage as backup
        saveToLocalStorage(sectionDData);
        
        // Show success message
        showMessage('Data saved successfully! Redirecting to next section...', 'success');
        
        // Redirect to Section E after a short delay
        setTimeout(() => {
            window.location.href = `Eindex.html?farmId=${farmId}`;
        }, 1500);
    } catch (error) {
        console.error('Error:', error);
        showMessage(error.message || 'Error saving data. Please try again.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Save & Continue to Section E';
    }
});

// Get irrigation data from form - MODIFIED to return all fields like Section E
function getIrrigationData() {
    const data = {};
    
    IRRIGATION_METHODS.forEach(method => {
        const area = document.getElementById(`${method}_area`).value;
        const crop = document.getElementById(`${method}_crop`).value;
        const quality = document.getElementById(`${method}_quality`).value;
        
        // Get selected water sources
        const waterSources = [];
        document.querySelectorAll(`input[name="${method}_water_source"]:checked`).forEach(checkbox => {
            waterSources.push(checkbox.value);
        });
        
        // Always add data for each method, even if empty (like Section E)
        data[method] = {
            area: area ? parseFloat(area) : null,
            crop: crop || '',
            waterSources: waterSources,
            quality: quality || ''
        };
    });
    
    return data;
}

// Save data to Flask backend
async function saveToBackend(data) {
    return await fetch(`/api/survey/${farmId}/sectionD`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    });
}

// Save data to localStorage
function saveToLocalStorage(data) {
    const surveys = JSON.parse(localStorage.getItem('allSurveys')) || [];
    const existingIndex = surveys.findIndex(s => s.farmId === farmId && s.section === 'D');
    
    const surveyData = {
        farmId,
        section: 'D',
        ...data
    };

    if (existingIndex >= 0) {
        surveys[existingIndex] = surveyData;
    } else {
        surveys.push(surveyData);
    }
    
    localStorage.setItem('allSurveys', JSON.stringify(surveys));
}

// Populate form with existing data
function populateForm(data) {
    if (!data.irrigationData) return;
    
    Object.entries(data.irrigationData).forEach(([method, methodData]) => {
        if (document.getElementById(`${method}_area`)) {
            document.getElementById(`${method}_area`).value = methodData.area || '';
            document.getElementById(`${method}_crop`).value = methodData.crop || '';
            document.getElementById(`${method}_quality`).value = methodData.quality || '';
            
            // Check water source checkboxes
            if (methodData.waterSources && methodData.waterSources.length > 0) {
                methodData.waterSources.forEach(source => {
                    const checkbox = document.querySelector(`input[name="${method}_water_source"][value="${source}"]`);
                    if (checkbox) checkbox.checked = true;
                });
            }
        }
    });
}

// Show status messages
function showMessage(message, type) {
    confirmationMsg.innerHTML = `
        <div class="${type}-message">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            ${message}
        </div>
    `;
}

// Return button functionality
document.getElementById('returnButton').addEventListener('click', function() {
    // Save draft before leaving
    const sectionDData = {
        irrigationData: getIrrigationData()
    };
    
    saveToLocalStorage({
        farmId,
        section: 'D',
        ...sectionDData
    });
    
    // Go back to Section C
    window.location.href = `Cindex.html?farmId=${farmId}`;
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Update section navigation labels
    document.getElementById('previousSection').textContent = 'C';
    
    // Load any existing data
    loadExistingData();
});