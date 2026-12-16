// public/js/weather.js - "Trail weather" box on the home page.
// Uses jQuery and $.ajax to call a free public API without reloading the page (Lab 9).
// API: https://open-meteo.com  (no account or key needed)

// Open-Meteo returns a number code for the weather. This object turns it into words.
const weatherNames = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow',
  80: 'Rain showers', 81: 'Rain showers', 82: 'Heavy showers', 95: 'Thunderstorm'
};

// $(function () { ... }) runs the code when the page is ready (same as $(document).ready).
$(function () {
  $('#weatherCity').on('change', function () {
    const value = $(this).val();
    const place = $(this).find('option:selected').text();
    if (!value) return;

    const [latitude, longitude] = value.split(',');   // "33.68,73.04" -> ["33.68", "73.04"]
    $('#weatherResult').html('<p class="muted">Loading weather...</p>');

    $.ajax({
      url: 'https://api.open-meteo.com/v1/forecast',
      method: 'GET',
      dataType: 'json',
      data: { latitude, longitude, current: 'temperature_2m,wind_speed_10m,weather_code' },
      success: function (data) {
        const now = data.current;
        // Build the result with jQuery and .text(), so the values are always plain text.
        const box = $('<div>');
        box.append($('<p class="weather-place">').text(place));
        box.append($('<p class="weather-temp">').text(`${Math.round(now.temperature_2m)}°C`));
        box.append($('<p>').text(weatherNames[now.weather_code] || 'Mixed weather'));
        box.append($('<p class="muted">').text(`Wind: ${now.wind_speed_10m} km/h`));
        $('#weatherResult').empty().append(box).hide().fadeIn(300);
      },
      error: function () {
        $('#weatherResult').html('<p class="text-danger">Could not load the weather. Check your internet connection.</p>');
      }
    });
  });
});
