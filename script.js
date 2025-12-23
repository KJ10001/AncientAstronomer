// Get user's current timezone offset in hours
function getUserTimezoneOffset() {
    // getTimezoneOffset() returns offset in minutes, negative for timezones ahead of UTC
    // We need to convert to hours and invert the sign
    const offsetMinutes = new Date().getTimezoneOffset();
    const offsetHours = -offsetMinutes / 60;
    // Round to nearest hour for the dropdown (handles fractional timezones like UTC+5:30)
    return Math.round(offsetHours);
}

// Initialize with current date and time
function initializeDateTime() {
    const now = new Date();
    const dateInput = document.getElementById('date');
    const timeInput = document.getElementById('time');
    const timezoneSelect = document.getElementById('timezone');
    
    // Set date (YYYY-MM-DD format)
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    dateInput.value = `${year}-${month}-${day}`;
    
    // Set time (HH:MM format)
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    timeInput.value = `${hours}:${minutes}`;
    
    // Set timezone to user's current timezone
    const userTimezone = getUserTimezoneOffset();
    timezoneSelect.value = userTimezone.toString();
}

// Convert local time to UTC based on timezone offset
function getUTCDate(dateStr, timeStr, timezoneOffset) {
    const [year, month, day] = dateStr.split('-').map(Number);
    const [hours, minutes] = timeStr.split(':').map(Number);
    
    // timezoneOffset: negative means behind UTC (e.g., -5 for UTC-5/EST)
    // To convert local time to UTC: UTC = localTime - timezoneOffset
    // Example: 16:00 in UTC-5 (timezoneOffset = -5) → UTC = 16:00 - (-5) = 21:00 UTC
    
    // Calculate UTC hours by subtracting the timezone offset
    // If timezoneOffset = -5 and localTime = 16:00, then UTC = 16 - (-5) = 21:00
    // Date.UTC will automatically handle day/month/year rollover if hours go outside 0-23
    const utcHours = hours - timezoneOffset;
    
    // Use Date.UTC to create a proper UTC date
    // Note: month is 0-indexed in Date.UTC (0 = January, 11 = December)
    // Date.UTC automatically handles overflow (e.g., if utcHours = 25, it becomes next day at 1:00)
    const utcDate = new Date(Date.UTC(year, month - 1, day, utcHours, minutes, 0, 0));
    
    // Debug logging (can be removed later)
    console.log('Input:', { dateStr, timeStr, timezoneOffset, hours, minutes });
    console.log('UTC conversion:', { year, month, day, utcHours, minutes });
    console.log('UTC Date:', utcDate.toISOString());
    
    return utcDate;
}

// Calculate sun position
function calculateSunPosition() {
    const dateStr = document.getElementById('date').value;
    const timeStr = document.getElementById('time').value;
    const timezoneOffset = parseFloat(document.getElementById('timezone').value);
    const latitude = parseFloat(document.getElementById('latitude').value);
    const longitude = parseFloat(document.getElementById('longitude').value);
    
    // Validate inputs
    if (!dateStr || !timeStr) {
        alert('Please enter both date and time');
        return;
    }
    
    if (isNaN(latitude) || latitude < -90 || latitude > 90) {
        alert('Please enter a valid latitude (-90 to 90)');
        return;
    }
    
    if (isNaN(longitude) || longitude < -180 || longitude > 180) {
        alert('Please enter a valid longitude (-180 to 180)');
        return;
    }
    
    // Get UTC date
    const date = getUTCDate(dateStr, timeStr, timezoneOffset);
    
    // Debug: Log the date being used
    console.log('Calculating sun position for:', {
        localTime: `${dateStr} ${timeStr}`,
        timezone: `UTC${timezoneOffset >= 0 ? '+' : ''}${timezoneOffset}`,
        utcTime: date.toISOString(),
        latitude,
        longitude
    });
    
    // Calculate sun position using SunCalc
    const sunPosition = SunCalc.getPosition(date, latitude, longitude);
    
    // Debug: Log sun position
    console.log('SunCalc result:', {
        altitudeRad: sunPosition.altitude,
        altitudeDeg: sunPosition.altitude * (180 / Math.PI),
        azimuthRad: sunPosition.azimuth,
        azimuthDeg: sunPosition.azimuth * (180 / Math.PI)
    });
    
    // Get altitude and azimuth directly from sunCalc (in radians)
    const altitudeRad = sunPosition.altitude;
    let suncalcAzimuthRad = sunPosition.azimuth;
    
    // Convert SunCalc azimuth to navigation azimuth (0° = North instead of 0° = South)
    // navAzimuth = (suncalcAzimuth + π) mod 2π
    let navAzimuthRad = (suncalcAzimuthRad + Math.PI) % (2 * Math.PI);
    if (navAzimuthRad < 0) navAzimuthRad += 2 * Math.PI;
    
    // Convert to degrees
    const altitudeDeg = altitudeRad * (180 / Math.PI);
    const suncalcAzimuthDeg = suncalcAzimuthRad * (180 / Math.PI);
    const navAzimuthDeg = navAzimuthRad * (180 / Math.PI);
    
    // Ensure SunCalc azimuth is positive for display (0-360 degrees)
    let suncalcAzimuthDegDisplay = suncalcAzimuthDeg;
    if (suncalcAzimuthDegDisplay < 0) {
        suncalcAzimuthDegDisplay += 360;
    }
    let suncalcAzimuthRadDisplay = suncalcAzimuthRad;
    if (suncalcAzimuthRadDisplay < 0) {
        suncalcAzimuthRadDisplay += 2 * Math.PI;
    }
    
    // Display results - radians (directly from sunCalc)
    document.getElementById('altitudeRad').textContent = altitudeRad.toFixed(6);
    document.getElementById('azimuthRad').textContent = suncalcAzimuthRadDisplay.toFixed(6);
    
    // Display results - degrees (navigation format: 0° = North)
    document.getElementById('altitudeDeg').textContent = altitudeDeg.toFixed(2);
    document.getElementById('azimuthDeg').textContent = navAzimuthDeg.toFixed(2);
    
    // Display additional info
    const infoText = document.getElementById('infoText');
    if (altitudeDeg < 0) {
        infoText.textContent = 'The sun is below the horizon (nighttime)';
        infoText.style.color = '#666';
    } else if (altitudeDeg < 10) {
        infoText.textContent = 'The sun is low on the horizon';
        infoText.style.color = '#f39c12';
    } else {
        infoText.textContent = 'The sun is above the horizon';
        infoText.style.color = '#27ae60';
    }
    
    // Dispatch event to update 3D scene (pass navigation azimuth directly)
    const event = new CustomEvent('sunPositionUpdated', {
        detail: {
            altitudeRad: altitudeRad,
            navAzimuthRad: navAzimuthRad, // Pass navigation azimuth (0 = North) directly
            latitude: latitude,
            longitude: longitude
        }
    });
    window.dispatchEvent(event);
}

// Adjust time by hours
function adjustTime(hours) {
    const dateInput = document.getElementById('date');
    const timeInput = document.getElementById('time');
    
    const [year, month, day] = dateInput.value.split('-').map(Number);
    const [currentHours, currentMinutes] = timeInput.value.split(':').map(Number);
    
    // Create a date object and add hours
    const dateObj = new Date(year, month - 1, day, currentHours, currentMinutes);
    dateObj.setHours(dateObj.getHours() + hours);
    
    // Update the inputs
    dateInput.value = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
    timeInput.value = `${String(dateObj.getHours()).padStart(2, '0')}:${String(dateObj.getMinutes()).padStart(2, '0')}`;
    
    calculateSunPosition();
}

// Adjust date by days
function adjustDate(days) {
    const dateInput = document.getElementById('date');
    const [year, month, day] = dateInput.value.split('-').map(Number);
    
    const dateObj = new Date(year, month - 1, day);
    dateObj.setDate(dateObj.getDate() + days);
    
    dateInput.value = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
    
    calculateSunPosition();
}

// Adjust date by months
function adjustMonth(months) {
    const dateInput = document.getElementById('date');
    const [year, month, day] = dateInput.value.split('-').map(Number);
    
    const dateObj = new Date(year, month - 1, day);
    dateObj.setMonth(dateObj.getMonth() + months);
    
    dateInput.value = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
    
    calculateSunPosition();
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Initialize date and time
    initializeDateTime();
    
    // Calculate button click
    document.getElementById('calculateBtn').addEventListener('click', calculateSunPosition);
    
    // Auto-calculate on input change
    const inputs = ['date', 'time', 'timezone', 'latitude', 'longitude'];
    inputs.forEach(id => {
        document.getElementById(id).addEventListener('change', calculateSunPosition);
    });
    
    // Time adjustment buttons
    document.getElementById('hourMinus').addEventListener('click', () => adjustTime(-1));
    document.getElementById('hourPlus').addEventListener('click', () => adjustTime(1));
    
    // Date adjustment buttons
    document.getElementById('dayMinus').addEventListener('click', () => adjustDate(-1));
    document.getElementById('dayPlus').addEventListener('click', () => adjustDate(1));
    document.getElementById('weekPlus').addEventListener('click', () => adjustDate(7));
    document.getElementById('monthPlus').addEventListener('click', () => adjustMonth(1));
    
    // Listen for 3D scene ready event to recalculate sun position
    window.addEventListener('scene3dReady', function() {
        console.log('3D scene ready, recalculating sun position');
        calculateSunPosition();
    });
    
    // Initial calculation
    calculateSunPosition();
});

