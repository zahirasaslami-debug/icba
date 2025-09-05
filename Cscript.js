// Get farmId from URL
const urlParams = new URLSearchParams(window.location.search);
const farmId = urlParams.get('farmId');

// DOM Elements
const form = document.getElementById('sectionC-form');
const confirmationMsg = document.getElementById('confirmationMsg');
const cropProductionContainer = document.getElementById('crop-production-container');
const farmInputsContainer = document.getElementById('farm-inputs-container');
const addCropBtn = document.getElementById('add-crop-btn');
const totalAreaInput = document.getElementById('totalArea');
const areaUnitRadios = document.querySelectorAll('input[name="areaUnit"]');
const areaConversionHint = document.getElementById('areaConversionHint');

// Constants
const DONUM_TO_HECTARE = 0.1;
const MAX_CROPS = 4;
const CROP_TYPES = [
    'dates', 'field_crops', 'vegetables', 
    'fruits', 'forages', 'wheat', 'other'
];

// Crop type mapping for display
const CROP_TYPE_DISPLAY = {
    'dates': 'Dates',
    'field_crops': 'Field Crops',
    'vegetables': 'Vegetables',
    'fruits': 'Fruits',
    'forages': 'Forages',
    'wheat': 'Wheat',
    'other': 'Other'
};

// Track crops and save input data
let cropCount = 0;
let inputData = {}; // Store input values to preserve them
let cropIds = []; // Track all crop IDs
let nextCropId = 1; // Simple counter for ID generation

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    // Set up unit conversion hint only
    areaUnitRadios.forEach(radio => {
        radio.addEventListener('change', updateAreaConversion);
    });
    totalAreaInput.addEventListener('input', updateAreaConversion);
    
    // Load existing data if editing
    loadExistingData();
    
    // Setup farm inputs table
    updateFarmInputsTable();
    
    // Handle initial crop type changes
    const initialCropTypeSelect = document.querySelector('.crop-type');
    if (initialCropTypeSelect) {
        initialCropTypeSelect.addEventListener('change', updateFarmInputsTable);
    }
    
    // Add event delegation for remove buttons
    cropProductionContainer.addEventListener('click', function(e) {
        if (e.target.closest('.remove-crop-button')) {
            const cropItem = e.target.closest('.crop-production-item');
            removeCrop(cropItem);
        }
    });
    
    // Save input data when users type in the table
    farmInputsContainer.addEventListener('input', function(e) {
        if (e.target.tagName === 'INPUT') {
            inputData[e.target.name] = e.target.value;
        }
    });
});

// Update area conversion hint only (no actual conversion)
function updateAreaConversion() {
    const unit = document.querySelector('input[name="areaUnit"]:checked')?.value;
    const area = parseFloat(totalAreaInput.value);
    
    if (unit === 'donums' && area && !isNaN(area)) {
        const converted = area * DONUM_TO_HECTARE;
        areaConversionHint.textContent = `≈ ${converted.toFixed(2)} hectares`;
    } else {
        areaConversionHint.textContent = '';
    }
}

// Remove crop function
function removeCrop(cropItem) {
    // Get the crop ID before removing
    const cropId = cropItem.dataset.cropId;
    
    // Remove the crop UI element
    cropProductionContainer.removeChild(cropItem);
    cropCount--;
    
    // Remove the crop ID from tracking
    cropIds = cropIds.filter(id => id !== cropId);
    
    // Re-enable add button if below max
    if (cropCount < MAX_CROPS) {
        addCropBtn.disabled = false;
    }
    
    // Remove the specific table row for this crop by matching the crop ID
    const tableRows = document.querySelectorAll('.input-table tbody tr');
    tableRows.forEach(row => {
        if (row.dataset.cropId === cropId) {
            row.remove();
        }
    });
    
    // Renumber the remaining crops
    const remainingCrops = document.querySelectorAll('.crop-production-item');
    remainingCrops.forEach((crop, index) => {
        crop.querySelector('h3').textContent = `Crop ${index + 1}`;
    });
    
    // If no crops left, clear the entire table
    if (cropCount === 0) {
        farmInputsContainer.innerHTML = '';
    }
}

// Add new crop
addCropBtn.addEventListener('click', function() {
    if (cropCount >= MAX_CROPS) {
        showMessage(`Maximum of ${MAX_CROPS} crops allowed`, 'error');
        addCropBtn.disabled = true;
        return;
    }
    
    cropCount++;
    const newCropId = `crop_${nextCropId++}`;
    cropIds.push(newCropId);
    
    const newCrop = document.createElement('div');
    newCrop.className = 'crop-production-item';
    newCrop.dataset.cropId = newCropId;
    newCrop.innerHTML = `
        <div class="form-row">
            <div class="form-col">
                <h3>Crop ${cropCount}</h3>
            </div>
            <div class="form-col" style="text-align: right;">
                <button type="button" class="remove-crop-button">
                    <i class="fas fa-times"></i> Remove
                </button>
            </div>
        </div>
        <div class="form-row">
            <div class="form-col">
                <label>Crop Type*</label>
                <select class="crop-type" required>
                    <option value="">-- Select --</option>
                    <option value="dates">Dates</option>
                    <option value="field_crops">Field Crops</option>
                    <option value="vegetables">Vegetables</option>
                    <option value="fruits">Fruits</option>
                    <option value="forages">Forages</option>
                    <option value="wheat">Wheat</option>
                    <option value="other">Other</option>
                </select>
            </div>
            <div class="form-col">
                <label>Varieties</label>
                <input type="text" class="varieties">
            </div>
        </div>

        <div class="form-row">
            <div class="form-col">
                <label>Production System*</label>
                <select class="production-system" required>
                    <option value="">-- Select --</option>
                    <option value="1">Open Field</option>
                    <option value="2">Greenhouse</option>
                    <option value="3">Mixed</option>
                </select>
            </div>
            <div class="form-col">
                <label>Area Cultivated *</label>
                <input type="number" step="0.01" class="area-cultivated" required>
            </div>
        </div>

        <div class="form-row">
            <div class="form-col">
                <label>Total Production (kg)*</label>
                <input type="number" step="0.01" class="total-production" required>
            </div>
            <div class="form-col">
                <label>Cropping Calendar*</label>
                <select class="cropping-calendar" required>
                    <option value="">-- Select --</option>
                    <option value="1">Oct-Dec</option>
                    <option value="2">Jan-Mar</option>
                    <option value="3">Apr-Jun</option>
                    <option value="4">Jul-Sep</option>
                </select>
            </div>
        </div>

        <div class="form-row">
            <div class="form-col">
                <label>Farm Gate Price (AED/kg)*</label>
                <input type="number" step="0.01" class="farm-gate-price" required>
            </div>
        </div>
    `;
    
    cropProductionContainer.appendChild(newCrop);
    
    // Add event listener for crop type change
    newCrop.querySelector('.crop-type').addEventListener('change', updateFarmInputsTable);
    
    // Disable add button if max reached
    if (cropCount >= MAX_CROPS) {
        addCropBtn.disabled = true;
    }
    
    // Update the farm inputs table
    updateFarmInputsTable();
});

// Update farm inputs table (preserves existing input values)
function updateFarmInputsTable() {
    // Save current input values before rebuilding
    saveInputValues();
    
    // Rebuild the table
    farmInputsContainer.innerHTML = '';
    
    const table = document.createElement('table');
    table.className = 'input-table';
    
    // Create table header
    const thead = document.createElement('thead');
    thead.innerHTML = `
        <tr>
            <th rowspan="2">Crop</th>
            <th colspan="2">Seed</th>
            <th colspan="2">Water for irrigation</th>
            <th colspan="2">Fertilizers</th>
            <th colspan="2">Pesticides</th>
            <th colspan="2">Compost</th>
            <th colspan="2">Others</th>
        </tr>
        <tr>
            <th>Amount (kg/plant)</th>
            <th>Cost (AED)</th>
            <th>Amount (litre)</th>
            <th>Cost (AED)</th>
            <th>Amount (kg)</th>
            <th>Cost (AED)</th>
            <th>Amount (kg)</th>
            <th>Cost (AED)</th>
            <th>Amount (kg)</th>
            <th>Cost (AED)</th>
            <th>Amount</th>
            <th>Cost (AED)</th>
        </tr>
    `;
    table.appendChild(thead);
    
    // Create table body
    const tbody = document.createElement('tbody');
    
    // Add rows for each selected crop
    const cropItems = document.querySelectorAll('.crop-production-item');
    cropItems.forEach(item => {
        const cropId = item.dataset.cropId;
        const cropType = item.querySelector('.crop-type').value;
        const varieties = item.querySelector('.varieties').value;
        
        if (!cropType) return;
        
        const cropName = CROP_TYPE_DISPLAY[cropType] || cropType;
        const displayName = varieties ? `${cropName} (${varieties})` : cropName;
        
        const row = document.createElement('tr');
        row.dataset.cropId = cropId;
        
        // Crop name cell
        const nameCell = document.createElement('td');
        nameCell.textContent = displayName;
        row.appendChild(nameCell);
        
        // Seed cells
        row.appendChild(createInputCell('number', `seed_amount_${cropId}`, inputData[`seed_amount_${cropId}`]));
        row.appendChild(createInputCell('number', `seed_cost_${cropId}`, inputData[`seed_cost_${cropId}`]));
        
        // Water cells
        row.appendChild(createInputCell('number', `water_amount_${cropId}`, inputData[`water_amount_${cropId}`]));
        row.appendChild(createInputCell('number', `water_cost_${cropId}`, inputData[`water_cost_${cropId}`]));
        
        // Fertilizer cells
        row.appendChild(createInputCell('number', `fertilizer_amount_${cropId}`, inputData[`fertilizer_amount_${cropId}`]));
        row.appendChild(createInputCell('number', `fertilizer_cost_${cropId}`, inputData[`fertilizer_cost_${cropId}`]));
        
        // Pesticide cells
        row.appendChild(createInputCell('number', `pesticide_amount_${cropId}`, inputData[`pesticide_amount_${cropId}`]));
        row.appendChild(createInputCell('number', `pesticide_cost_${cropId}`, inputData[`pesticide_cost_${cropId}`]));
        
        // Compost cells
        row.appendChild(createInputCell('number', `compost_amount_${cropId}`, inputData[`compost_amount_${cropId}`]));
        row.appendChild(createInputCell('number', `compost_cost_${cropId}`, inputData[`compost_cost_${cropId}`]));
        
        // Other cells
        row.appendChild(createInputCell('text', `other_amount_${cropId}`, inputData[`other_amount_${cropId}`]));
        row.appendChild(createInputCell('number', `other_cost_${cropId}`, inputData[`other_cost_${cropId}`]));
        
        tbody.appendChild(row);
    });
    
    table.appendChild(tbody);
    farmInputsContainer.appendChild(table);
}

// Save current input values
function saveInputValues() {
    const inputs = farmInputsContainer.querySelectorAll('input');
    inputs.forEach(input => {
        inputData[input.name] = input.value;
    });
}

// Create input cell for table with preserved value
function createInputCell(type, name, value = '') {
    const cell = document.createElement('td');
    const input = document.createElement('input');
    input.type = type;
    input.name = name;
    input.value = value;
    input.step = type === 'number' ? '0.01' : null;
    input.min = type === 'number' ? '0' : null;
    cell.appendChild(input);
    return cell;
}

// Form submission
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Validate required fields
    if (!validateForm()) return;

    // Create loading state
    const submitBtn = form.querySelector('.submit-button');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

    try {
        // Get selected unit and area values
        const unit = document.querySelector('input[name="areaUnit"]:checked')?.value;
        const rawArea = parseFloat(totalAreaInput.value);
        
        // Prepare survey data
        const surveyData = {
            farmId,
            totalArea: rawArea,
            areaUnit: unit,
            cultivationShare: parseInt(document.getElementById('cultivationShare').value),
            farmType: document.querySelector('input[name="farmType"]:checked')?.value,
            cropProduction: getCropProductionData(),
            farmInputs: getFarmInputsData(),
            productionSold: parseInt(document.getElementById('production-sold').value)
        };

        // Save to backend
        const response = await fetch(`/api/survey/${farmId}/sectionC`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(surveyData)
        });

        if (!response.ok) throw new Error('Failed to save data');

        // Also save to localStorage as backup
        saveToLocalStorage(surveyData);
        
        // Show success message
        showMessage('Survey completed successfully! Redirecting...', 'success');
        
        // Redirect to Section D
        setTimeout(() => {
            window.location.href = `Dindex.html?farmId=${farmId}`;
        }, 1500);
    } catch (error) {
        console.error('Error:', error);
        showMessage(error.message || 'Error saving data. Please try again.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Save & Complete Survey';
    }
});

// Get crop production data
function getCropProductionData() {
    const crops = [];
    
    document.querySelectorAll('.crop-production-item').forEach(item => {
        const cropId = item.dataset.cropId;
        const cropTypeSelect = item.querySelector('.crop-type');
        const productionSystemSelect = item.querySelector('.production-system');
        const croppingCalendarSelect = item.querySelector('.cropping-calendar');
        
        crops.push({
            cropId: cropId,
            cropType: cropTypeSelect.options[cropTypeSelect.selectedIndex]?.text || '',
            varieties: item.querySelector('.varieties').value,
            productionSystem: productionSystemSelect.options[productionSystemSelect.selectedIndex]?.text || '',
            areaCultivated: parseFloat(item.querySelector('.area-cultivated').value) || null,
            totalProduction: parseFloat(item.querySelector('.total-production').value) || null,
            croppingCalendar: croppingCalendarSelect.options[croppingCalendarSelect.selectedIndex]?.text || '',
            farmGatePrice: parseFloat(item.querySelector('.farm-gate-price').value) || null
        });
    });
    
    return crops;
}

// Get farm inputs data
function getFarmInputsData() {
    const inputs = {};
    
    // Get all crop items
    const cropItems = document.querySelectorAll('.crop-production-item');
    
    cropItems.forEach(item => {
        const cropId = item.dataset.cropId;
        const cropType = item.querySelector('.crop-type').value;
        
        inputs[cropId] = {
            cropType: cropType,
            seed: {
                amount: document.querySelector(`input[name="seed_amount_${cropId}"]`)?.value ? 
                      parseFloat(document.querySelector(`input[name="seed_amount_${cropId}"]`).value) : null,
                cost: document.querySelector(`input[name="seed_cost_${cropId}"]`)?.value ? 
                      parseFloat(document.querySelector(`input[name="seed_cost_${cropId}"]`).value) : null
            },
            water: {
                amount: document.querySelector(`input[name="water_amount_${cropId}"]`)?.value ? 
                      parseFloat(document.querySelector(`input[name="water_amount_${cropId}"]`).value) : null,
                cost: document.querySelector(`input[name="water_cost_${cropId}"]`)?.value ? 
                      parseFloat(document.querySelector(`input[name="water_cost_${cropId}"]`).value) : null
            },
            fertilizer: {
                amount: document.querySelector(`input[name="fertilizer_amount_${cropId}"]`)?.value ? 
                      parseFloat(document.querySelector(`input[name="fertilizer_amount_${cropId}"]`).value) : null,
                cost: document.querySelector(`input[name="fertilizer_cost_${cropId}"]`)?.value ? 
                      parseFloat(document.querySelector(`input[name="fertilizer_cost_${cropId}"]`).value) : null
            },
            pesticide: {
                amount: document.querySelector(`input[name="pesticide_amount_${cropId}"]`)?.value ? 
                      parseFloat(document.querySelector(`input[name="pesticide_amount_${cropId}"]`).value) : null,
                cost: document.querySelector(`input[name="pesticide_cost_${cropId}"]`)?.value ? 
                      parseFloat(document.querySelector(`input[name="pesticide_cost_${cropId}"]`).value) : null
            },
            compost: {
                amount: document.querySelector(`input[name="compost_amount_${cropId}"]`)?.value ? 
                      parseFloat(document.querySelector(`input[name="compost_amount_${cropId}"]`).value) : null,
                cost: document.querySelector(`input[name="compost_cost_${cropId}"]`)?.value ? 
                      parseFloat(document.querySelector(`input[name="compost_cost_${cropId}"]`).value) : null
            },
            other: {
                description: document.querySelector(`input[name="other_amount_${cropId}"]`)?.value || '',
                cost: document.querySelector(`input[name="other_cost_${cropId}"]`)?.value ? 
                      parseFloat(document.querySelector(`input[name="other_cost_${cropId}"]`).value) : null
            }
        };
    });
    
    return inputs;
}

// Form validation
function validateForm() {
    let isValid = true;
    
    // Validate farm characteristics
    const areaUnit = document.querySelector('input[name="areaUnit"]:checked');
    const totalArea = document.getElementById('totalArea').value;
    const cultivationShare = document.getElementById('cultivationShare').value;
    const farmType = document.querySelector('input[name="farmType"]:checked');
    
    if (!areaUnit || !totalArea || !cultivationShare || !farmType) {
        showMessage('Please fill all required farm characteristics', 'error');
        return false;
    }
    
    // Validate at least one crop
    const cropItems = document.querySelectorAll('.crop-production-item');
    if (cropItems.length === 0) {
        showMessage('Please add at least one crop', 'error');
        return false;
    }
    
    // Validate each crop
    cropItems.forEach(item => {
        const cropType = item.querySelector('.crop-type').value;
        const productionSystem = item.querySelector('.production-system').value;
        const areaCultivated = item.querySelector('.area-cultivated').value;
        const totalProduction = item.querySelector('.total-production').value;
        const croppingCalendar = item.querySelector('.cropping-calendar').value;
        const farmGatePrice = item.querySelector('.farm-gate-price').value;

        if (!cropType || !productionSystem || !areaCultivated || !totalProduction || !croppingCalendar || !farmGatePrice) {
            isValid = false;
            item.style.border = '1px solid #dc3545';
        } else {
            item.style.border = '';
        }
    });
    
    // Validate production sold
    const productionSold = document.getElementById('production-sold').value;
    if (!productionSold) {
        isValid = false;
        document.getElementById('production-sold').style.borderColor = '#dc3545';
    } else {
        document.getElementById('production-sold').style.borderColor = '#ddd';
    }
    
    if (!isValid) {
        showMessage('Please fill all required fields', 'error');
    }
    
    return isValid;
}

// Save to localStorage
function saveToLocalStorage(data) {
    const surveys = JSON.parse(localStorage.getItem('allSurveys')) || [];
    const existingIndex = surveys.findIndex(s => s.farmId === farmId && s.section === 'C');
    
    const dataToSave = {
        ...data,
        section: 'C'
    };

    if (existingIndex >= 0) {
        surveys[existingIndex] = dataToSave;
    } else {
        surveys.push(dataToSave);
    }
    
    localStorage.setItem('allSurveys', JSON.stringify(surveys));
}

// Load existing data
function loadExistingData() {
    const surveys = JSON.parse(localStorage.getItem('allSurveys')) || [];
    const existingData = surveys.find(s => s.farmId === farmId && s.section === 'C');
    
    if (existingData) {
        // Load farm characteristics
        if (existingData.areaUnit) {
            document.querySelector(`input[name="areaUnit"][value="${existingData.areaUnit}"]`).checked = true;
        }
        if (existingData.totalArea) {
            totalAreaInput.value = existingData.totalArea;
        }
        if (existingData.cultivationShare) {
            document.getElementById('cultivationShare').value = existingData.cultivationShare;
        }
        if (existingData.farmType) {
            document.querySelector(`input[name="farmType"][value="${existingData.farmType}"]`).checked = true;
        }
        
        // Load crops
        if (existingData.cropProduction && existingData.cropProduction.length > 0) {
            // Clear default crop
            cropProductionContainer.innerHTML = '';
            cropCount = 0;
            cropIds = [];

            // Find the highest crop ID to continue from
            let maxId = 0;
            existingData.cropProduction.forEach(crop => {
                if (crop.cropId) {
                    const idNum = parseInt(crop.cropId.replace('crop_', ''));
                    if (idNum > maxId) maxId = idNum;
                }
            });
            nextCropId = maxId + 1;

            existingData.cropProduction.forEach((crop, index) => {
                if (index >= MAX_CROPS) return;
                cropCount++;
                
                // Use existing cropId or generate a new one
                const cropId = crop.cropId || `crop_${nextCropId++}`;
                cropIds.push(cropId);
                
                const newCrop = document.createElement('div');
                newCrop.className = 'crop-production-item';
                newCrop.dataset.cropId = cropId;
                newCrop.innerHTML = `
                    <div class="form-row">
                        <div class="form-col">
                            <h3>Crop ${cropCount}</h3>
                        </div>
                        <div class="form-col" style="text-align: right;">
                            <button type="button" class="remove-crop-button">
                                <i class="fas fa-times"></i> Remove
                            </button>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-col">
                            <label>Crop Type*</label>
                            <select class="crop-type" required>
                                <option value="">-- Select --</option>
                                <option value="dates">Dates</option>
                                <option value="field_crops">Field Crops</option>
                                <option value="vegetables">Vegetables</option>
                                <option value="fruits">Fruits</option>
                                <option value="forages">Forages</option>
                                <option value="wheat">Wheat</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div class="form-col">
                            <label>Varieties</label>
                            <input type="text" class="varieties">
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-col">
                            <label>Production System*</label>
                            <select class="production-system" required>
                                <option value="">-- Select --</option>
                                <option value="1">Open Field</option>
                                <option value="2">Greenhouse</option>
                                <option value="3">Mixed</option>
                            </select>
                        </div>
                        <div class="form-col">
                            <label>Area Cultivated*</label>
                            <input type="number" step="0.01" class="area-cultivated" required>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-col">
                            <label>Total Production (kg)*</label>
                            <input type="number" step="0.01" class="total-production" required>
                        </div>
                        <div class="form-col">
                            <label>Cropping Calendar*</label>
                            <select class="cropping-calendar" required>
                                <option value="">-- Select --</option>
                                <option value="1">Oct-Dec</option>
                                <option value="2">Jan-Mar</option>
                                <option value="3">Apr-Jun</option>
                                <option value="4">Jul-Sep</option>
                            </select>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-col">
                            <label>Farm Gate Price (AED/kg)*</label>
                            <input type="number" step="0.01" class="farm-gate-price" required>
                        </div>
                    </div>
                `;
                
                // Set values
                const cropTypeValue = Object.keys(CROP_TYPE_DISPLAY).find(
                    key => CROP_TYPE_DISPLAY[key] === crop.cropType
                ) || '';
                
                newCrop.querySelector('.crop-type').value = cropTypeValue;
                newCrop.querySelector('.varieties').value = crop.varieties || '';
                newCrop.querySelector('.production-system').value = crop.productionSystem || '';
                newCrop.querySelector('.area-cultivated').value = crop.areaCultivated || '';
                newCrop.querySelector('.total-production').value = crop.totalProduction || '';
                newCrop.querySelector('.cropping-calendar').value = crop.croppingCalendar || '';
                newCrop.querySelector('.farm-gate-price').value = crop.farmGatePrice || '';

                // Append and add listeners
                cropProductionContainer.appendChild(newCrop);
                newCrop.querySelector('.crop-type').addEventListener('change', updateFarmInputsTable);
            });

            if (cropCount >= MAX_CROPS) {
                addCropBtn.disabled = true;
            }
        }

        // Load farm inputs
        if (existingData.farmInputs) {
            updateFarmInputsTable();
            setTimeout(() => {
                for (const cropId in existingData.farmInputs) {
                    const inputs = existingData.farmInputs[cropId];
                    if (document.querySelector(`input[name="seed_amount_${cropId}"]`)) {
                        document.querySelector(`input[name="seed_amount_${cropId}"]`).value = inputs.seed?.amount || '';
                        document.querySelector(`input[name="seed_cost_${cropId}"]`).value = inputs.seed?.cost || '';
                        document.querySelector(`input[name="water_amount_${cropId}"]`).value = inputs.water?.amount || '';
                        document.querySelector(`input[name="water_cost_${cropId}"]`).value = inputs.water?.cost || '';
                        document.querySelector(`input[name="fertilizer_amount_${cropId}"]`).value = inputs.fertilizer?.amount || '';
                        document.querySelector(`input[name="fertilizer_cost_${cropId}"]`).value = inputs.fertilizer?.cost || '';
                        document.querySelector(`input[name="pesticide_amount_${cropId}"]`).value = inputs.pesticide?.amount || '';
                        document.querySelector(`input[name="pesticide_cost_${cropId}"]`).value = inputs.pesticide?.cost || '';
                        document.querySelector(`input[name="compost_amount_${cropId}"]`).value = inputs.compost?.amount || '';
                        document.querySelector(`input[name="compost_cost_${cropId}"]`).value = inputs.compost?.cost || '';
                        document.querySelector(`input[name="other_amount_${cropId}"]`).value = inputs.other?.description || '';
                        document.querySelector(`input[name="other_cost_${cropId}"]`).value = inputs.other?.cost || '';
                    }
                }
            }, 100);
        }

        // Load production sold
        if (existingData.productionSold) {
            document.getElementById('production-sold').value = existingData.productionSold;
        }

        updateAreaConversion();
        updateFarmInputsTable();
    } else {
        // Initialize with one empty crop if no existing data
        cropCount = 1;
        cropIds = [`crop_${nextCropId++}`];
    }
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
document.getElementById('returnButton')?.addEventListener('click', function() {
    const surveyData = {
        farmId,
        section: 'C',
        totalArea: parseFloat(totalAreaInput.value) || null,
        areaUnit: document.querySelector('input[name="areaUnit"]:checked')?.value,
        cultivationShare: parseInt(document.getElementById('cultivationShare').value) || null,
        farmType: document.querySelector('input[name="farmType"]:checked')?.value,
        cropProduction: getCropProductionData(),
        farmInputs: getFarmInputsData(),
        productionSold: parseInt(document.getElementById('production-sold').value) || null,
        timestamp: new Date().toISOString()
    };

    saveToLocalStorage(surveyData);
    window.location.href = `Bindex.html?farmId=${farmId}`;
});