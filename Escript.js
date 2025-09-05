// Get farmId from URL
const urlParams = new URLSearchParams(window.location.search);
const farmId = urlParams.get('farmId');

// DOM Elements
const form = document.getElementById('sectionE-form');
const confirmationMsg = document.getElementById('confirmationMsg');

// Conditional sections
const conditionalSections = {
    waterMeteringYes: document.getElementById('waterMeteringYes'),
    waterMeteringNo: document.getElementById('waterMeteringNo'),
    irrigationControllerYes: document.getElementById('irrigationControllerYes'),
    interestedInMeterYes: document.getElementById('interestedInMeterYes'),
    roSystemYes: document.getElementById('roSystemYes'),
    purchaseWaterYes: document.getElementById('purchaseWaterYes')
};

// Initialize conditional sections
function initConditionalSections() {
    // Hide all conditional sections initially
    Object.values(conditionalSections).forEach(section => {
        if (section) section.style.display = 'none';
    });
    
    // Add event listeners to radio buttons
    document.querySelectorAll('input[type="radio"][name="waterMetering"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.waterMeteringYes.style.display = this.value === 'yes' ? 'block' : 'none';
            conditionalSections.waterMeteringNo.style.display = this.value === 'no' ? 'block' : 'none';
        });
    });
    
    document.querySelectorAll('input[type="radio"][name="irrigationController"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.irrigationControllerYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
    
    document.querySelectorAll('input[type="radio"][name="interestedInMeter"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.interestedInMeterYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
    
    document.querySelectorAll('input[type="radio"][name="roSystem"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.roSystemYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
    
    document.querySelectorAll('input[type="radio"][name="purchaseWater"]').forEach(radio => {
        radio.addEventListener('change', function() {
            conditionalSections.purchaseWaterYes.style.display = this.value === 'yes' ? 'block' : 'none';
        });
    });
}

// Load existing data
async function loadExistingData() {
    try {
        // Try to load from backend first
        const response = await fetch(`/api/survey/${farmId}/sectionE`);
        if (response.ok) {
            const sectionEData = await response.json();
            populateForm(sectionEData);
            return;
        }
        
        // Fallback to localStorage if backend fails or no data
        const surveys = JSON.parse(localStorage.getItem('allSurveys')) || [];
        const existingData = surveys.find(s => s.farmId === farmId && s.section === 'E');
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
        // Prepare Section E data - wrapped in waterManagementData like Section D
        const sectionEData = {
            waterManagementData: getFormData()
        };

        // Save to backend
        const saveResponse = await saveToBackend(sectionEData);
        if (!saveResponse.ok) {
            const errorData = await saveResponse.json().catch(() => ({}));
            throw new Error(errorData.error || `Server error: ${saveResponse.status}`);
        }

        // Save to localStorage as backup
        saveToLocalStorage(sectionEData);
        
        // Show success message
        showMessage('Data saved successfully! Redirecting to next section...', 'success');
        
        // Redirect to Section F after a short delay
        setTimeout(() => {
            window.location.href = `Findex.html?farmId=${farmId}`;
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
    
    // Basic fields
    data.waterTankSize = document.getElementById('waterTankSize').value ? parseFloat(document.getElementById('waterTankSize').value) : null;
    data.waterUsagePerDay = document.getElementById('waterUsagePerDay').value ? parseFloat(document.getElementById('waterUsagePerDay').value) : null;
    
    // Water metering
    const waterMetering = document.querySelector('input[name="waterMetering"]:checked');
    data.waterMetering = waterMetering ? waterMetering.value : '';
    
    if (data.waterMetering === 'yes') {
        data.irrigationFrequency = document.getElementById('irrigationFrequency').value;
    } else if (data.waterMetering === 'no') {
        data.noMeterReasons = [];
        document.querySelectorAll('input[name="noMeterReasons"]:checked').forEach(checkbox => {
            data.noMeterReasons.push(checkbox.value);
        });
    }
    
    // Irrigation controller
    const irrigationController = document.querySelector('input[name="irrigationController"]:checked');
    data.irrigationController = irrigationController ? irrigationController.value : '';
    
    if (data.irrigationController === 'yes') {
        data.pumpCapacity = document.getElementById('pumpCapacity').value;
        
        data.pumpEnergy = [];
        document.querySelectorAll('input[name="pumpEnergy"]:checked').forEach(checkbox => {
            data.pumpEnergy.push(checkbox.value);
        });
        
        data.pumpEnergyOther = document.getElementById('pumpEnergyOther').value;
        data.controllerUsageFrequency = document.getElementById('controllerUsageFrequency').value ? parseInt(document.getElementById('controllerUsageFrequency').value) : null;
        data.controllerUsageDuration = document.getElementById('controllerUsageDuration').value ? parseFloat(document.getElementById('controllerUsageDuration').value) : null;
    }
    
    // Interest in meter
    const interestedInMeter = document.querySelector('input[name="interestedInMeter"]:checked');
    data.interestedInMeter = interestedInMeter ? interestedInMeter.value : '';
    
    if (data.interestedInMeter === 'yes') {
        data.meterInterestReasons = [];
        document.querySelectorAll('input[name="meterInterestReasons"]:checked').forEach(checkbox => {
            data.meterInterestReasons.push(checkbox.value);
        });
    }
    
    // RO System
    const roSystem = document.querySelector('input[name="roSystem"]:checked');
    data.roSystem = roSystem ? roSystem.value : '';
    
    if (data.roSystem === 'yes') {
        data.roCapacity = document.getElementById('roCapacity').value ? parseFloat(document.getElementById('roCapacity').value) : null;
        
        data.roEnergy = [];
        document.querySelectorAll('input[name="roEnergy"]:checked').forEach(checkbox => {
            data.roEnergy.push(checkbox.value);
        });
        
        data.roEnergyOther = document.getElementById('roEnergyOther').value;
        data.energyConsumption = document.getElementById('energyConsumption').value ? parseFloat(document.getElementById('energyConsumption').value) : null;
        data.energyCost = document.getElementById('energyCost').value ? parseFloat(document.getElementById('energyCost').value) : null;
    }
    
    // Purchase water
    const purchaseWater = document.querySelector('input[name="purchaseWater"]:checked');
    data.purchaseWater = purchaseWater ? purchaseWater.value : '';
    
    if (data.purchaseWater === 'yes') {
        data.waterPricing = {
            groundwater: {
                price: document.querySelector('input[name="groundwaterPrice"]').value ? parseFloat(document.querySelector('input[name="groundwaterPrice"]').value) : null,
                providers: getProviders('groundwaterProvider', 'groundwaterProviderOther')
            },
            desalinatedOwn: {
                price: document.querySelector('input[name="desalinatedOwnPrice"]').value ? parseFloat(document.querySelector('input[name="desalinatedOwnPrice"]').value) : null,
                providers: getProviders('desalinatedOwnProvider', 'desalinatedOwnProviderOther')
            },
            desalinatedMunicipality: {
                price: document.querySelector('input[name="desalinatedMunicipalityPrice"]').value ? parseFloat(document.querySelector('input[name="desalinatedMunicipalityPrice"]').value) : null,
                providers: getProviders('desalinatedMunicipalityProvider', 'desalinatedMunicipalityProviderOther')
            },
            wastewater: {
                price: document.querySelector('input[name="wastewaterPrice"]').value ? parseFloat(document.querySelector('input[name="wastewaterPrice"]').value) : null,
                providers: getProviders('wastewaterProvider', 'wastewaterProviderOther')
            },
            other: {
                source: document.querySelector('input[name="otherWaterSource"]').value,
                price: document.querySelector('input[name="otherWaterPrice"]').value ? parseFloat(document.querySelector('input[name="otherWaterPrice"]').value) : null,
                providers: getProviders('otherWaterProvider', 'otherWaterProviderOther')
            }
        };
    }
    
    return data;
}

// Get provider information from checkboxes
function getProviders(providerName, otherName) {
    const providers = [];
    document.querySelectorAll(`input[name="${providerName}"]:checked`).forEach(checkbox => {
        providers.push(checkbox.value);
    });
    
    const otherValue = document.querySelector(`input[name="${otherName}"]`).value;
    if (otherValue) {
        providers.push(otherValue);
    }
    
    return providers;
}

// Save data to Flask backend
async function saveToBackend(data) {
    return await fetch(`/api/survey/${farmId}/sectionE`, {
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
    const existingIndex = surveys.findIndex(s => s.farmId === farmId && s.section === 'E');
    
    const surveyData = {
        farmId,
        section: 'E',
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
    const formData = data.waterManagementData || data;
    if (!formData) return;
    
    // Basic fields
    if (formData.waterTankSize) document.getElementById('waterTankSize').value = formData.waterTankSize;
    if (formData.waterUsagePerDay) document.getElementById('waterUsagePerDay').value = formData.waterUsagePerDay;
    
    // Water metering
    if (formData.waterMetering) {
        document.querySelector(`input[name="waterMetering"][value="${formData.waterMetering}"]`).checked = true;
        
        // Trigger change event to show/hide conditional sections
        const event = new Event('change');
        document.querySelector(`input[name="waterMetering"][value="${formData.waterMetering}"]`).dispatchEvent(event);
        
        if (formData.waterMetering === 'yes' && formData.irrigationFrequency) {
            document.getElementById('irrigationFrequency').value = formData.irrigationFrequency;
        } else if (formData.waterMetering === 'no' && formData.noMeterReasons) {
            formData.noMeterReasons.forEach(reason => {
                const checkbox = document.querySelector(`input[name="noMeterReasons"][value="${reason}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }
    }
    
    // Irrigation controller
    if (formData.irrigationController) {
        document.querySelector(`input[name="irrigationController"][value="${formData.irrigationController}"]`).checked = true;
        document.querySelector(`input[name="irrigationController"][value="${formData.irrigationController}"]`).dispatchEvent(new Event('change'));
        
        if (formData.irrigationController === 'yes') {
            if (formData.pumpCapacity) document.getElementById('pumpCapacity').value = formData.pumpCapacity;
            
            if (formData.pumpEnergy) {
                formData.pumpEnergy.forEach(energy => {
                    const checkbox = document.querySelector(`input[name="pumpEnergy"][value="${energy}"]`);
                    if (checkbox) checkbox.checked = true;
                });
            }
            
            if (formData.pumpEnergyOther) document.getElementById('pumpEnergyOther').value = formData.pumpEnergyOther;
            if (formData.controllerUsageFrequency) document.getElementById('controllerUsageFrequency').value = formData.controllerUsageFrequency;
            if (formData.controllerUsageDuration) document.getElementById('controllerUsageDuration').value = formData.controllerUsageDuration;
        }
    }
    
    // Interest in meter
    if (formData.interestedInMeter) {
        document.querySelector(`input[name="interestedInMeter"][value="${formData.interestedInMeter}"]`).checked = true;
        document.querySelector(`input[name="interestedInMeter"][value="${formData.interestedInMeter}"]`).dispatchEvent(new Event('change'));
        
        if (formData.interestedInMeter === 'yes' && formData.meterInterestReasons) {
            formData.meterInterestReasons.forEach(reason => {
                const checkbox = document.querySelector(`input[name="meterInterestReasons"][value="${reason}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }
    }
    
    // RO System
    if (formData.roSystem) {
        document.querySelector(`input[name="roSystem"][value="${formData.roSystem}"]`).checked = true;
        document.querySelector(`input[name="roSystem"][value="${formData.roSystem}"]`).dispatchEvent(new Event('change'));
        
        if (formData.roSystem === 'yes') {
            if (formData.roCapacity) document.getElementById('roCapacity').value = formData.roCapacity;
            
            if (formData.roEnergy) {
                formData.roEnergy.forEach(energy => {
                    const checkbox = document.querySelector(`input[name="roEnergy"][value="${energy}"]`);
                    if (checkbox) checkbox.checked = true;
                });
            }
            
            if (formData.roEnergyOther) document.getElementById('roEnergyOther').value = formData.roEnergyOther;
            if (formData.energyConsumption) document.getElementById('energyConsumption').value = formData.energyConsumption;
            if (formData.energyCost) document.getElementById('energyCost').value = formData.energyCost;
        }
    }
    
    // Purchase water
    if (formData.purchaseWater) {
        document.querySelector(`input[name="purchaseWater"][value="${formData.purchaseWater}"]`).checked = true;
        document.querySelector(`input[name="purchaseWater"][value="${formData.purchaseWater}"]`).dispatchEvent(new Event('change'));
        
        if (formData.purchaseWater === 'yes' && formData.waterPricing) {
            const wp = formData.waterPricing;
            
            // Groundwater
            if (wp.groundwater && wp.groundwater.price) {
                document.querySelector('input[name="groundwaterPrice"]').value = wp.groundwater.price;
                populateProviders(wp.groundwater.providers, 'groundwaterProvider', 'groundwaterProviderOther');
            }
            
            // Desalinated water (own source)
            if (wp.desalinatedOwn && wp.desalinatedOwn.price) {
                document.querySelector('input[name="desalinatedOwnPrice"]').value = wp.desalinatedOwn.price;
                populateProviders(wp.desalinatedOwn.providers, 'desalinatedOwnProvider', 'desalinatedOwnProviderOther');
            }
            
            // Desalinated water (municipality)
            if (wp.desalinatedMunicipality && wp.desalinatedMunicipality.price) {
                document.querySelector('input[name="desalinatedMunicipalityPrice"]').value = wp.desalinatedMunicipality.price;
                populateProviders(wp.desalinatedMunicipality.providers, 'desalinatedMunicipalityProvider', 'desalinatedMunicipalityProviderOther');
            }
            
            // Treated wastewater
            if (wp.wastewater && wp.wastewater.price) {
                document.querySelector('input[name="wastewaterPrice"]').value = wp.wastewater.price;
                populateProviders(wp.wastewater.providers, 'wastewaterProvider', 'wastewaterProviderOther');
            }
            
            // Other water sources
            if (wp.other) {
                if (wp.other.source) document.querySelector('input[name="otherWaterSource"]').value = wp.other.source;
                if (wp.other.price) document.querySelector('input[name="otherWaterPrice"]').value = wp.other.price;
                if (wp.other.providers) populateProviders(wp.other.providers, 'otherWaterProvider', 'otherWaterProviderOther');
            }
        }
    }
}

// Populate provider checkboxes and other field
function populateProviders(providers, checkboxName, otherName) {
    if (!providers) return;
    
    // Clear existing selections
    document.querySelectorAll(`input[name="${checkboxName}"]`).forEach(checkbox => {
        checkbox.checked = false;
    });
    document.querySelector(`input[name="${otherName}"]`).value = '';
    
    // Set new selections
    providers.forEach(provider => {
        const checkbox = document.querySelector(`input[name="${checkboxName}"][value="${provider}"]`);
        if (checkbox) {
            checkbox.checked = true;
        } else {
            // If it's not a standard checkbox value, it's a custom value
            document.querySelector(`input[name="${otherName}"]`).value = provider;
        }
    });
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
    window.location.href = `Dindex.html?farmId=${farmId}`;
});

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initConditionalSections();
    loadExistingData();
});