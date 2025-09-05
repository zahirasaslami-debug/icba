// Get farmId from URL
const urlParams = new URLSearchParams(window.location.search);
const farmId = urlParams.get('farmId');

// DOM Elements
const form = document.getElementById('sectionG-form');
const confirmationMsg = document.getElementById('confirmationMsg');

// Conditional sections
const conditionalSections = {
    waterCrucialYes: document.getElementById('waterCrucialYes'),
    participatedProgramYes: document.getElementById('participatedProgramYes'),
    governmentConsultedYes: document.getElementById('governmentConsultedYes'),
    waterTrainingYes: document.getElementById('waterTrainingYes'),
    knowDesalinationYes: document.getElementById('knowDesalinationYes')
};

// Initialize conditional sections
function initConditionalSections() {
    // Hide all conditional sections initially
    Object.values(conditionalSections).forEach(section => {
        if (section) section.style.display = 'none';
    });
    
    // Add event listeners to radio buttons
    document.querySelectorAll('input[type="radio"][name="waterCrucial"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.waterCrucialYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
    
    document.querySelectorAll('input[type="radio"][name="participatedProgram"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.participatedProgramYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
    
    document.querySelectorAll('input[type="radio"][name="governmentConsulted"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.governmentConsultedYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
    
    document.querySelectorAll('input[type="radio"][name="waterTraining"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.waterTrainingYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
    
    document.querySelectorAll('input[type="radio"][name="knowDesalination"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.knowDesalinationYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
}

// Load existing data
async function loadExistingData() {
    try {
        // Try to load from backend first
        const response = await fetch(`/api/survey/${farmId}/sectionG`);
        if (response.ok) {
            const sectionGData = await response.json();
            populateForm(sectionGData);
            return;
        }
        
        // Fallback to localStorage if backend fails or no data
        const surveys = JSON.parse(localStorage.getItem('allSurveys')) || [];
        const existingData = surveys.find(s => s.farmId === farmId && s.section === 'G');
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
        // Prepare Section G data - wrapped in awarenessData
        const sectionGData = {
            awarenessData: getFormData()
        };

        // Save to backend
        const saveResponse = await saveToBackend(sectionGData);
        if (!saveResponse.ok) {
            const errorData = await saveResponse.json().catch(() => ({}));
            throw new Error(errorData.error || `Server error: ${saveResponse.status}`);
        }

        // Save to localStorage as backup
        saveToLocalStorage(sectionGData);
        
        // Show success message
        showMessage('Survey completed successfully! Thank you for your participation.', 'success');
        
        // Redirect to home page after a short delay
        setTimeout(() => {
            window.location.href = `index.html`;
        }, 3000);
    } catch (error) {
        console.error('Error:', error);
        showMessage(error.message || 'Error saving data. Please try again.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Save & Complete Survey';
    }
});

// Get all form data
function getFormData() {
    const data = {};
    
    // Water crucial for development
    const waterCrucial = document.querySelector('input[name="waterCrucial"]:checked');
    data.waterCrucial = waterCrucial ? waterCrucial.value : '';
    
    if (data.waterCrucial === 'yes') {
        data.waterCrucialReasons = [];
        document.querySelectorAll('input[name="waterCrucialReasons"]:checked').forEach(checkbox => {
            data.waterCrucialReasons.push(checkbox.value);
        });
        
        data.waterCrucialReasonsOther = document.getElementById('waterCrucialReasonsOther').value;
    }
    
    // Participated in program
    const participatedProgram = document.querySelector('input[name="participatedProgram"]:checked');
    data.participatedProgram = participatedProgram ? participatedProgram.value : '';
    
    if (data.participatedProgram === 'yes') {
        data.programOrganization = [];
        document.querySelectorAll('input[name="programOrganization"]:checked').forEach(checkbox => {
            data.programOrganization.push(checkbox.value);
        });
        
        data.programOrganizationOther = document.getElementById('programOrganizationOther').value;
    }
    
    // Government consulted
    const governmentConsulted = document.querySelector('input[name="governmentConsulted"]:checked');
    data.governmentConsulted = governmentConsulted ? governmentConsulted.value : '';
    
    if (data.governmentConsulted === 'yes') {
        const consultationFruitful = document.querySelector('input[name="consultationFruitful"]:checked');
        data.consultationFruitful = consultationFruitful ? consultationFruitful.value : '';
    }
    
    // Water training
    const waterTraining = document.querySelector('input[name="waterTraining"]:checked');
    data.waterTraining = waterTraining ? waterTraining.value : '';
    
    if (data.waterTraining === 'yes') {
        data.trainingTimes = document.getElementById('trainingTimes').value ? parseInt(document.getElementById('trainingTimes').value) : null;
    }
    
    // Know desalination plants
    const knowDesalination = document.querySelector('input[name="knowDesalination"]:checked');
    data.knowDesalination = knowDesalination ? knowDesalination.value : '';
    
    if (data.knowDesalination === 'yes') {
        const usedDesalination = document.querySelector('input[name="usedDesalination"]:checked');
        data.usedDesalination = usedDesalination ? usedDesalination.value : '';
    }
    
    // Suggestions
    data.suggestions = document.getElementById('suggestions').value;
    
    return data;
}

// Save data to Flask backend
async function saveToBackend(data) {
    return await fetch(`/api/survey/${farmId}/sectionG`, {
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
    const existingIndex = surveys.findIndex(s => s.farmId === farmId && s.section === 'G');
    
    const surveyData = {
        farmId,
        section: 'G',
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
    const formData = data.awarenessData || data;
    if (!formData) return;
    
    // Water crucial for development
    if (formData.waterCrucial) {
        document.querySelector(`input[name="waterCrucial"][value="${formData.waterCrucial}"]`).checked = true;
        
        // Trigger change event to show/hide conditional sections
        const event = new Event('change');
        document.querySelector(`input[name="waterCrucial"][value="${formData.waterCrucial}"]`).dispatchEvent(event);
        
        if (formData.waterCrucial === 'yes' && formData.waterCrucialReasons) {
            // Clear existing selections
            document.querySelectorAll('input[name="waterCrucialReasons"]').forEach(checkbox => {
                checkbox.checked = false;
            });
            
            // Set new selections
            formData.waterCrucialReasons.forEach(reason => {
                const checkbox = document.querySelector(`input[name="waterCrucialReasons"][value="${reason}"]`);
                if (checkbox) checkbox.checked = true;
            });
            
            if (formData.waterCrucialReasonsOther) {
                document.getElementById('waterCrucialReasonsOther').value = formData.waterCrucialReasonsOther;
            }
        }
    }
    
    // Participated in program
    if (formData.participatedProgram) {
        document.querySelector(`input[name="participatedProgram"][value="${formData.participatedProgram}"]`).checked = true;
        document.querySelector(`input[name="participatedProgram"][value="${formData.participatedProgram}"]`).dispatchEvent(new Event('change'));
        
        if (formData.participatedProgram === 'yes' && formData.programOrganization) {
            // Clear existing selections
            document.querySelectorAll('input[name="programOrganization"]').forEach(checkbox => {
                checkbox.checked = false;
            });
            
            // Set new selections
            formData.programOrganization.forEach(org => {
                const checkbox = document.querySelector(`input[name="programOrganization"][value="${org}"]`);
                if (checkbox) checkbox.checked = true;
            });
            
            if (formData.programOrganizationOther) {
                document.getElementById('programOrganizationOther').value = formData.programOrganizationOther;
            }
        }
    }
    
    // Government consulted
    if (formData.governmentConsulted) {
        document.querySelector(`input[name="governmentConsulted"][value="${formData.governmentConsulted}"]`).checked = true;
        document.querySelector(`input[name="governmentConsulted"][value="${formData.governmentConsulted}"]`).dispatchEvent(new Event('change'));
        
        if (formData.governmentConsulted === 'yes' && formData.consultationFruitful) {
            document.querySelector(`input[name="consultationFruitful"][value="${formData.consultationFruitful}"]`).checked = true;
        }
    }
    
    // Water training
    if (formData.waterTraining) {
        document.querySelector(`input[name="waterTraining"][value="${formData.waterTraining}"]`).checked = true;
        document.querySelector(`input[name="waterTraining"][value="${formData.waterTraining}"]`).dispatchEvent(new Event('change'));
        
        if (formData.waterTraining === 'yes' && formData.trainingTimes) {
            document.getElementById('trainingTimes').value = formData.trainingTimes;
        }
    }
    
    // Know desalination plants
    if (formData.knowDesalination) {
        document.querySelector(`input[name="knowDesalination"][value="${formData.knowDesalination}"]`).checked = true;
        document.querySelector(`input[name="knowDesalination"][value="${formData.knowDesalination}"]`).dispatchEvent(new Event('change'));
        
        if (formData.knowDesalination === 'yes' && formData.usedDesalination) {
            document.querySelector(`input[name="usedDesalination"][value="${formData.usedDesalination}"]`).checked = true;
        }
    }
    
    // Suggestions
    if (formData.suggestions) {
        document.getElementById('suggestions').value = formData.suggestions;
    }
    // Comments
    if (formData.comments) {
        document.getElementById('sectionGComments').value = formData.comments;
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
    
    // Auto-hide success messages after 5 seconds
    if (type === 'success') {
        setTimeout(() => {
            confirmationMsg.style.display = 'none';
        }, 5000);
    }
}

// Return button handler
document.getElementById('returnButton').addEventListener('click', function() {
    window.location.href = `Findex.html?farmId=${farmId}`;
});

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initConditionalSections();
    loadExistingData();
});