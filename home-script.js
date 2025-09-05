document.addEventListener('DOMContentLoaded', function() {
    const newSurveyBtn = document.getElementById('newSurveyBtn');
    const enumeratorInput = document.getElementById('globalEnumerator');

    // Set focus on input
    enumeratorInput.focus();

    newSurveyBtn.addEventListener('click', function() {
        const enumerator = enumeratorInput.value.trim();
        
        if (!enumerator) {
            // Show error state
            enumeratorInput.style.borderColor = '#dc3545';
            enumeratorInput.classList.add('shake');
            setTimeout(() => {
                enumeratorInput.classList.remove('shake');
            }, 500);
            alert('Please enter your name as enumerator');
            return;
        }
        
        // Store and navigate
        sessionStorage.setItem('enumerator', enumerator);
        newSurveyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
        newSurveyBtn.disabled = true;
        window.location.href = "Aindex.html";
    });

    // Handle Enter key
    enumeratorInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            newSurveyBtn.click();
        }
    });

    // Reset button state when returning
    window.addEventListener('pageshow', function() {
        if (newSurveyBtn.disabled) {
            newSurveyBtn.innerHTML = '<i class="fas fa-plus-circle"></i> Start New Survey';
            newSurveyBtn.disabled = false;
        }
    });
});