import { useState } from "react";
import "./App.css";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getWeatherCondition = (code) => {
    if (code === 0) return "Clear Sky";
    if ([1, 2, 3].includes(code)) return "Partly Cloudy";
    if ([45, 48].includes(code)) return "Foggy";
    if ([51, 53, 55].includes(code)) return "Drizzle";
    if ([61, 63, 65].includes(code)) return "Rainy";
    if ([71, 73, 75].includes(code)) return "Snowy";
    if ([95, 96, 99].includes(code)) return "Thunderstorm";
    return "Cloudy";
  };

  const searchWeather = async (e) => {
    e.preventDefault();

    if (!city.trim()) {
      setError("Please enter a city name.");
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);
    setForecast([]);

    try {
      const locationResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          city
        )}&count=1&language=en&format=json`
      );

      if (!locationResponse.ok) {
        throw new Error("Location search failed");
      }

      const locationData = await locationResponse.json();

      if (!locationData.results || locationData.results.length === 0) {
        setError("City not found. Please try another city.");
        return;
      }

      const location = locationData.results[0];

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`
      );

      if (!weatherResponse.ok) {
        throw new Error("Weather request failed");
      }

      const data = await weatherResponse.json();

      setWeather({
        city: location.name,
        temperature: data.current.temperature_2m,
        humidity: data.current.relative_humidity_2m,
        wind: data.current.wind_speed_10m,
        condition: getWeatherCondition(
          data.current.weather_code
        ),
      });

      const forecastData = data.daily.time.map((date, index) => ({
        date,
        max: data.daily.temperature_2m_max[index],
        min: data.daily.temperature_2m_min[index],
        condition: getWeatherCondition(
          data.daily.weather_code[index]
        ),
      }));

      setForecast(forecastData);
    } catch (err) {
      setError("Unable to fetch weather. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="weather-container">
        <h1>🌤️ Weather App</h1>

        <p>Check current weather and 5-day forecast</p>

        <form
          onSubmit={searchWeather}
          className="search-box"
        >
          <input
            type="text"
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />

          <button type="submit">
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        {weather && !loading && (
          <>
            <div className="weather-card">
              <h2>{weather.city}</h2>

              <div className="weather-icon">🌤️</div>

              <h3>{weather.temperature}°C</h3>

              <p className="condition">
                {weather.condition}
              </p>

              <div className="weather-details">
                <div>
                  <span>💧</span>
                  <strong>{weather.humidity}%</strong>
                  <small>Humidity</small>
                </div>

                <div>
                  <span>💨</span>
                  <strong>{weather.wind} km/h</strong>
                  <small>Wind Speed</small>
                </div>
              </div>
            </div>

            <div className="forecast">
              <h2>5-Day Forecast</h2>

              <div className="forecast-list">
                {forecast.map((day) => (
                  <div className="forecast-card" key={day.date}>
                    <strong>{day.date}</strong>

                    <span className="forecast-icon">
                      🌤️
                    </span>

                    <span>{day.condition}</span>

                    <span>
                      {day.max}° / {day.min}°
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;