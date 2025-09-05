// Get farmId from URL
const urlParams = new URLSearchParams(window.location.search);
const farmId = urlParams.get('farmId');

// DOM Elements
const form = document.getElementById('sectionF-form');
const confirmationMsg = document.getElementById('confirmationMsg');

// Conditional sections
const conditionalSections = {
    nativePlantsYes: document.getElementById('nativePlantsYes'),
    practicesAffectHabitatsYes: document.getElementById('practicesAffectHabitatsYes'),
    soilSalinityIncreasingYes: document.getElementById('soilSalinityIncreasingYes'),
    waterLevelDeclineYes: document.getElementById('waterLevelDeclineYes'),
    groundwaterSalinityIncreasingYes: document.getElementById('groundwaterSalinityIncreasingYes')
};

// Initialize conditional sections
function initConditionalSections() {
    // Hide all conditional sections initially
    Object.values(conditionalSections).forEach(section => {
        if (section) section.style.display = 'none';
    });
    
    // Add event listeners to radio buttons
    document.querySelectorAll('input[type="radio"][name="nativePlants"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.nativePlantsYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
    
    document.querySelectorAll('input[type="radio"][name="practicesAffectHabitats"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.practicesAffectHabitatsYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
    
    document.querySelectorAll('input[type="radio"][name="soilSalinityIncreasing"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.soilSalinityIncreasingYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
    
    document.querySelectorAll('input[type="radio"][name="waterLevelDecline"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.waterLevelDeclineYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
    
    document.querySelectorAll('input[type="radio"][name="groundwaterSalinityIncreasing"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.groundwaterSalinityIncreasingYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
}

// Load existing data
async function loadExistingData() {
    try {
        // Try to load from backend first
        const response = await fetch(`/api/survey/${farmId}/sectionF`);
        if (response.ok) {
            const sectionFData = await response.json();
            populateForm(sectionFData);
            return;
        }
        
        // Fallback to localStorage if backend fails or no data
        const surveys = JSON.parse(localStorage.getItem('allSurveys')) || [];
        const existingData = surveys.find(s => s.farmId === farmId && s.section === 'F');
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
        // Prepare Section F data - wrapped in environmentData
        const sectionFData = {
            environmentData: getFormData()
        };

        // Save to backend
        const saveResponse = await saveToBackend(sectionFData);
        if (!saveResponse.ok) {
            const errorData = await saveResponse.json().catch(() => ({}));
            throw new Error(errorData.error || `Server error: ${saveResponse.status}`);
        }

        // Save to localStorage as backup
        saveToLocalStorage(sectionFData);
        
        // Show success message
        showMessage('Data saved successfully!', 'success');
        
        // Redirect to next section after a short delay (if applicable)
    
        setTimeout(() => {
            window.location.href = `Gindex.html?farmId=${farmId}`;
        }, 1500);
    
    } catch (error) {
        console.error('Error:', error);
        showMessage(error.message || 'Error saving data. Please try again.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Save & Continue';
    }
});

// Get all form data
function getFormData() {
    const data = {};
    
    // Native plants
    const nativePlants = document.querySelector('input[name="nativePlants"]:checked');
    data.nativePlants = nativePlants ? nativePlants.value : '';
    
    if (data.nativePlants === 'yes') {
        data.nativePlantsSpecify = document.getElementById('nativePlantsSpecify').value;
    }
    
    // RO discharge
    data.roDischargeMethod = document.getElementById('roDischargeMethod').value;
    
    // Discharge location
    data.dischargeLocation = [];
    document.querySelectorAll('input[name="dischargeLocation"]:checked').forEach(checkbox => {
        data.dischargeLocation.push(checkbox.value);
    });
    
    data.dischargeLocationOther = document.getElementById('dischargeLocationOther').value;
    
    // Discharge appropriate
    const dischargeAppropriate = document.querySelector('input[name="dischargeAppropriate"]:checked');
    data.dischargeAppropriate = dischargeAppropriate ? dischargeAppropriate.value : '';
    
    // Practices affect habitats
    const practicesAffectHabitats = document.querySelector('input[name="practicesAffectHabitats"]:checked');
    data.practicesAffectHabitats = practicesAffectHabitats ? practicesAffectHabitats.value : '';
    
    if (data.practicesAffectHabitats === 'yes') {
        data.practicesAffectHabitatsSpecify = document.getElementById('practicesAffectHabitatsSpecify').value;
    }
    
    // Soil salinity increasing
    const soilSalinityIncreasing = document.querySelector('input[name="soilSalinityIncreasing"]:checked');
    data.soilSalinityIncreasing = soilSalinityIncreasing ? soilSalinityIncreasing.value : '';
    
    if (data.soilSalinityIncreasing === 'yes') {
        data.salinityNoticedWhen = document.getElementById('salinityNoticedWhen').value;
    }
    
    // Soil salinity level
    data.soilSalinityLevel = document.getElementById('soilSalinityLevel').value;
    
    // Water level decline
    const waterLevelDecline = document.querySelector('input[name="waterLevelDecline"]:checked');
    data.waterLevelDecline = waterLevelDecline ? waterLevelDecline.value : '';
    
    if (data.waterLevelDecline === 'yes') {
        data.waterLevelDeclineAmount = document.getElementById('waterLevelDeclineAmount').value ? 
            parseFloat(document.getElementById('waterLevelDeclineAmount').value) : null;
    }
    
    // Water flow
    data.waterFlow = document.getElementById('waterFlow').value;
    
    // Groundwater salinity increasing
    const groundwaterSalinityIncreasing = document.querySelector('input[name="groundwaterSalinityIncreasing"]:checked');
    data.groundwaterSalinityIncreasing = groundwaterSalinityIncreasing ? groundwaterSalinityIncreasing.value : '';
    
    if (data.groundwaterSalinityIncreasing === 'yes') {
        data.currentGroundwaterSalinity = document.getElementById('currentGroundwaterSalinity').value;
    }
    
    return data;
}

// Save data to Flask backend
async function saveToBackend(data) {
    return await fetch(`/api/survey/${farmId}/sectionF`, {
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
    const existingIndex = surveys.findIndex(s => s.farmId === farmId && s.section === 'F');
    
    const surveyData = {
        farmId,
        section: 'F',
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
    // Handle wrapped data format
    const formData = data.environmentData || data;
    if (!formData) return;
    
    // Native plants
    if (formData.nativePlants) {
        document.querySelector(`input[name="nativePlants"][value="${formData.nativePlants}"]`).checked = true;
        
        // Trigger change event to show/hide conditional sections
        const event = new Event('change');
        document.querySelector(`input[name="nativePlants"][value="${formData.nativePlants}"]`).dispatchEvent(event);
        
        if (formData.nativePlants === 'yes' && formData.nativePlantsSpecify) {
            document.getElementById('nativePlantsSpecify').value = formData.nativePlantsSpecify;
        }
    }
    
    // RO discharge method
    if (formData.roDischargeMethod) {
        document.getElementById('roDischargeMethod').value = formData.roDischargeMethod;
    }
    
    // Discharge location
    if (formData.dischargeLocation) {
        // Clear existing selections
        document.querySelectorAll('input[name="dischargeLocation"]').forEach(checkbox => {
            checkbox.checked = false;
        });
        
        // Set new selections
        formData.dischargeLocation.forEach(location => {
            const checkbox = document.querySelector(`input[name="dischargeLocation"][value="${location}"]`);
            if (checkbox) checkbox.checked = true;
        });
    }
    
    if (formData.dischargeLocationOther) {
        document.getElementById('dischargeLocationOther').value = formData.dischargeLocationOther;
    }
    
    // Discharge appropriate
    if (formData.dischargeAppropriate) {
        document.querySelector(`input[name="dischargeAppropriate"][value="${formData.dischargeAppropriate}"]`).checked = true;
    }
    
    // Practices affect habitats
    if (formData.practicesAffectHabitats) {
        document.querySelector(`input[name="practicesAffectHabitats"][value="${formData.practicesAffectHabitats}"]`).checked = true;
        document.querySelector(`input[name="practicesAffectHabitats"][value="${formData.practicesAffectHabitats}"]`).dispatchEvent(new Event('change'));
        
        if (formData.practicesAffectHabitats === 'yes' && formData.practicesAffectHabitatsSpecify) {
            document.getElementById('practicesAffectHabitatsSpecify').value = formData.practicesAffectHabitatsSpecify;
        }
    }
    
    // Soil salinity increasing
    if (formData.soilSalinityIncreasing) {
        document.querySelector(`input[name="soilSalinityIncreasing"][value="${formData.soilSalinityIncreasing}"]`).checked = true;
        document.querySelector(`input[name="soilSalinityIncreasing"][value="${formData.soilSalinityIncreasing}"]`).dispatchEvent(new Event('change'));
        
        if (formData.soilSalinityIncreasing === 'yes' && formData.salinityNoticedWhen) {
            document.getElementById('salinityNoticedWhen').value = formData.salinityNoticedWhen;
        }
    }
    
    // Soil salinity level
    if (formData.soilSalinityLevel) {
        document.getElementById('soilSalinityLevel').value = formData.soilSalinityLevel;
    }
    
    // Water level decline
    if (formData.waterLevelDecline) {
        document.querySelector(`input[name="waterLevelDecline"][value="${formData.waterLevelDecline}"]`).checked = true;
        document.querySelector(`input[name="waterLevelDecline"][value="${formData.waterLevelDecline}"]`).dispatchEvent(new Event('change'));
        
        if (formData.waterLevelDecline === 'yes' && formData.waterLevelDeclineAmount) {
            document.getElementById('waterLevelDeclineAmount').value = formData.waterLevelDeclineAmount;
        }
    }
    
    // Water flow
    if (formData.waterFlow) {
        document.getElementById('waterFlow').value = formData.waterFlow;
    }
    
    // Groundwater salinity increasing
    if (formData.groundwaterSalinityIncreasing) {
        document.querySelector(`input[name="groundwaterSalinityIncreasing"][value="${formData.groundwaterSalinityIncreasing}"]`).checked = true;
        document.querySelector(`input[name="groundwaterSalinityIncreasing"][value="${formData.groundwaterSalinityIncreasing}"]`).dispatchEvent(new Event('change'));
        
        if (formData.groundwaterSalinityIncreasing === 'yes' && formData.currentGroundwaterSalinity) {
            document.getElementById('currentGroundwaterSalinity').value = formData.currentGroundwaterSalinity;
        }
    }
}

// Show message
function showMessage(message, type) {
    confirmationMsg.innerHTML = `
        <div class="${type}-message">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            ${message}
        </div>
    `;
    
    // Auto-hide success messages after 3 seconds
    if (type === 'success') {
        setTimeout(() => {
            confirmationMsg.style.display = 'none';
        }, 3000);
    }
}

// Return button handler
document.getElementById('returnButton').addEventListener('click', function() {
    window.location.href = `Eindex.html?farmId=${farmId}`;
});

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initConditionalSections();
    loadExistingData();
});