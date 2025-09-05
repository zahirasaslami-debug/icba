// Get farmId from URL
const urlParams = new URLSearchParams(window.location.search);
const farmId = urlParams.get('farmId');

// Validate farmId
if (!farmId) {
    showMessage('Error: Missing farm ID. Please start from the beginning.', 'error');
    document.querySelector('form').style.display = 'none';
    throw new Error('Missing farmId parameter');
}

// DOM Elements
const form = document.getElementById('sectionB-form');
const confirmationMsg = document.getElementById('confirmationMsg');

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Update section navigation labels
    const previousSectionEl = document.getElementById('previousSection');
    
    if (previousSectionEl) previousSectionEl.textContent = 'A';
    
    // Set up income earners hint functionality
    document.getElementById('incomeEarners').addEventListener('input', showIncomeEarnersHint);
    document.getElementById('familySize').addEventListener('input', showIncomeEarnersHint);
    
    // Load any existing data
    loadExistingData();
});

// Show/hide income earners hint
function showIncomeEarnersHint() {
    const familySize = parseInt(document.getElementById('familySize').value) || 0;
    const incomeEarners = parseInt(document.getElementById('incomeEarners').value) || 0;
    const hint = document.getElementById('incomeEarnersHint');
    
    if (familySize > 0 && incomeEarners > familySize) {
        hint.style.display = 'block';
    } else {
        hint.style.display = 'none';
    }
}

// Load existing data
async function loadExistingData() {
    try {
        showMessage('Loading your data...', 'info');
        
        // Try to load from backend first
        const response = await fetch(`/api/survey/${farmId}/sectionB`);
        if (response.ok) {
            const sectionBData = await response.json();
            populateForm(sectionBData);
            showMessage('Data loaded successfully', 'success');
            setTimeout(() => confirmationMsg.innerHTML = '', 2000);
            return;
        }
        
        // Fallback to localStorage if backend fails or no data
        const surveys = JSON.parse(localStorage.getItem('allSurveys')) || [];
        const existingData = surveys.find(s => s.farmId === farmId && s.section === 'B');
        if (existingData) {
            populateForm(existingData);
            showMessage('Draft data loaded', 'info');
            setTimeout(() => confirmationMsg.innerHTML = '', 2000);
        }
    } catch (error) {
        console.error('Error loading data:', error);
        showMessage('Error loading saved data. Starting fresh form.', 'error');
        setTimeout(() => confirmationMsg.innerHTML = '', 3000);
    }
}

// Form submission handler
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Validate form first
    if (!validateForm()) return;

    // Create loading state
    const submitBtn = form.querySelector('.submit-button');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

    try {
        // Prepare Section B data
        const sectionBData = getFormData();
        
        // Validate data before sending
        const validationResult = validateCompleteData(sectionBData);
        if (!validationResult.isValid) {
            showMessage(validationResult.message, 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
            return;
        }

        // Save to backend
        const saveResponse = await saveToBackend(sectionBData);
        
        if (!saveResponse.ok) {
            const errorData = await saveResponse.json().catch(() => ({}));
            throw new Error(errorData.message || `Server error: ${saveResponse.status}`);
        }

        // Save to localStorage as backup
        saveToLocalStorage(sectionBData);
        
        // Show success message
        showMessage('Data saved successfully! Redirecting...', 'success');
        
        // Redirect to Section C after a brief delay
        setTimeout(() => {
            window.location.href = `Cindex.html?farmId=${farmId}`;
        }, 1500);
        
    } catch (error) {
        console.error('Error:', error);
        showMessage(error.message || 'Error saving data. Please try again.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
});

// Get all form data
function getFormData() {
    return {
        farmName: document.getElementById('farmName').value.trim(),
        farmerName: document.getElementById('farmerName').value.trim(),
        relationship: document.getElementById('relationship').value,
        age: parseInt(document.getElementById('age').value),
        gender: document.querySelector('input[name="gender"]:checked')?.value,
        maritalStatus: document.querySelector('input[name="maritalStatus"]:checked')?.value,
        hhGender: document.querySelector('input[name="hhGender"]:checked')?.value,
        hhEducation: document.getElementById('hhEducation').value ? parseInt(document.getElementById('hhEducation').value) : null,
        farmerEducation: document.getElementById('farmerEducation').value ? parseInt(document.getElementById('farmerEducation').value) : null,
        familySize: parseInt(document.getElementById('familySize').value),
        incomeEarners: parseInt(document.getElementById('incomeEarners').value),
        mainOccupation: document.getElementById('mainOccupation').value,
        farmIncomeShare: parseInt(document.getElementById('farmIncomeShare').value),
    };
}

// Validate complete data object
function validateCompleteData(data) {
    // Check required fields
    const requiredFields = [
        'farmerName', 'relationship', 'age', 'gender', 
        'maritalStatus', 'hhGender', 'familySize', 
        'incomeEarners', 'mainOccupation', 'farmIncomeShare'
    ];
    
    for (const field of requiredFields) {
        if (data[field] === undefined || data[field] === null || data[field] === '') {
            return {
                isValid: false,
                message: `Missing required field: ${field}`
            };
        }
    }
    
    // Validate age
    if (data.age < 18 || data.age > 120) {
        return {
            isValid: false,
            message: 'Age must be between 18 and 120'
        };
    }
    
    // Validate family size
    if (data.familySize < 1 || data.familySize > 50) {
        return {
            isValid: false,
            message: 'Family size must be between 1 and 30'
        };
    }
    
    // Validate income earners
    if (data.incomeEarners < 0 || data.incomeEarners > data.familySize) {
        return {
            isValid: false,
            message: 'Number of income earners cannot exceed family size'
        };
    }
    
    // Validate income share
    if (data.farmIncomeShare < 0 || data.farmIncomeShare > 100) {
        return {
            isValid: false,
            message: 'Farm income share must be between 0% and 100%'
        };
    }
    
    return { isValid: true, message: 'Data is valid' };
}

// Save data to Flask backend
async function saveToBackend(data) {
    return await fetch(`/api/survey/${farmId}/sectionB`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    });
}

// Save data to localStorage
function saveToLocalStorage(data) {
    try {
        const surveys = JSON.parse(localStorage.getItem('allSurveys')) || [];
        const existingIndex = surveys.findIndex(s => s.farmId === farmId && s.section === 'B');
        
        const surveyData = {
            farmId,
            section: 'B',
            ...data
        };

        if (existingIndex >= 0) {
            surveys[existingIndex] = surveyData;
        } else {
            surveys.push(surveyData);
        }
        
        localStorage.setItem('allSurveys', JSON.stringify(surveys));
        return true;
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        return false;
    }
}

// Form validation (updated to match Section C style)
function validateForm() {
    let isValid = true;
    
    // Clear previous error styling
    document.querySelectorAll('.error').forEach(el => {
        el.classList.remove('error');
    });
    document.querySelectorAll('.radio-group.error').forEach(el => {
        el.classList.remove('error');
    });
    
    // Check radio buttons
    const radioGroups = ['gender', 'maritalStatus', 'hhGender'];
    radioGroups.forEach(group => {
        if (!document.querySelector(`input[name="${group}"]:checked`)) {
            isValid = false;
            document.querySelector(`input[name="${group}"]`).closest('.radio-group').classList.add('error');
        }
    });

    // Check other required fields
    const requiredFields = [
        'farmerName', 'relationship', 'age', 'familySize', 
        'incomeEarners', 'mainOccupation', 'farmIncomeShare'
    ];

    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (!field.value.trim()) {
            field.classList.add('error');
            isValid = false;
        }
    });

    // Additional validation for specific fields
    const age = parseInt(document.getElementById('age').value);
    if (age && (age < 18 || age > 120)) {
        document.getElementById('age').classList.add('error');
        isValid = false;
    }

    const familySize = parseInt(document.getElementById('familySize').value);
    const incomeEarners = parseInt(document.getElementById('incomeEarners').value);
    if (familySize && incomeEarners > familySize) {
        document.getElementById('incomeEarners').classList.add('error');
        isValid = false;
        // Show the hint when there's an error
        document.getElementById('incomeEarnersHint').style.display = 'block';
    }

    const farmIncomeShare = parseInt(document.getElementById('farmIncomeShare').value);
    if (farmIncomeShare && (farmIncomeShare < 0 || farmIncomeShare > 100)) {
        document.getElementById('farmIncomeShare').classList.add('error');
        isValid = false;
    }

    if (!isValid) {
        showMessage('Please fill all required fields correctly', 'error');
        // Scroll to first error
        const firstError = document.querySelector('.error');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    return isValid;
}

// Populate form with existing data
function populateForm(data) {
    if (!data) return;
    
    document.getElementById('farmName').value = data.farmName || '';
    document.getElementById('farmerName').value = data.farmerName || '';
    document.getElementById('relationship').value = data.relationship || '';
    document.getElementById('age').value = data.age || '';
    
    if (data.gender) {
        const genderRadio = document.querySelector(`input[name="gender"][value="${data.gender}"]`);
        if (genderRadio) genderRadio.checked = true;
    }
    
    if (data.maritalStatus) {
        const statusRadio = document.querySelector(`input[name="maritalStatus"][value="${data.maritalStatus}"]`);
        if (statusRadio) statusRadio.checked = true;
    }
    
    if (data.hhGender) {
        const hhGenderRadio = document.querySelector(`input[name="hhGender"][value="${data.hhGender}"]`);
        if (hhGenderRadio) hhGenderRadio.checked = true;
    }
    
    document.getElementById('hhEducation').value = data.hhEducation || '';
    document.getElementById('farmerEducation').value = data.farmerEducation || '';
    document.getElementById('familySize').value = data.familySize || '';
    document.getElementById('incomeEarners').value = data.incomeEarners || '';
    document.getElementById('mainOccupation').value = data.mainOccupation || '';
    document.getElementById('farmIncomeShare').value = data.farmIncomeShare || '';
    
    // Show hint if needed when loading existing data
    showIncomeEarnersHint();

}

// Show status messages (matching Section C style)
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
    const sectionBData = getFormData();
    
    // Basic validation for draft save
    const hasData = Object.values(sectionBData).some(value => 
        value !== null && value !== '' && value !== undefined
    );
    
    if (hasData) {
        const saved = saveToLocalStorage(sectionBData);
        if (saved) {
            showMessage('Draft saved successfully', 'success');
        } else {
            showMessage('Error saving draft', 'error');
        }
    }
    
    // Go back to Section A
    window.location.href = `Aindex.html?farmId=${farmId}`;
});