import React, { useState, useEffect } from 'react';
import { Cloud, CloudRain, Sun, Wind, Droplets, Eye, Gauge, CloudSnow, CloudDrizzle, CloudLightning, Search, Sunrise, Sunset, Thermometer, MapPin } from 'lucide-react';

const WeatherApp = () => {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  const API_KEY = import.meta.env.VITE_API_KEY;

  useEffect(() => {
    if (!weather) return;
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchWeather = async (cityName) => {
    setLoading(true);
    setError(null);
    try {
      const weatherResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`
      );
      
      if (!weatherResponse.ok) {
        if (weatherResponse.status === 404) {
          throw new Error(`City "${cityName}" not found. Please check the spelling and try again.`);
        } else if (weatherResponse.status === 401) {
          throw new Error('Invalid API key. Please get a valid API key from OpenWeatherMap.');
        } else {
          throw new Error('Failed to fetch weather data. Please try again later.');
        }
      }
      
      const weatherData = await weatherResponse.json();
      setWeather(weatherData);
      setError(null);

      // Fetch 5-day forecast
      const forecastResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${API_KEY}&units=metric`
      );
      if (forecastResponse.ok) {
        const forecastData = await forecastResponse.json();
        setForecast(forecastData);
      }
    } catch (err) {
      if (err.message.includes('Failed to fetch')) {
        setError('Network error. Please check your internet connection.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchInput.trim()) {
      fetchWeather(searchInput);
      setSearchInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getWeatherIcon = (main) => {
    const iconMap = {
      Clear: Sun,
      Clouds: Cloud,
      Rain: CloudRain,
      Drizzle: CloudDrizzle,
      Snow: CloudSnow,
      Thunderstorm: CloudLightning
    };
    return iconMap[main] || Cloud;
  };

  const getBackgroundGradient = (main) => {
    const gradients = {
      Clear: 'from-blue-600 via-blue-500 to-blue-400',
      Clouds: 'from-blue-700 via-blue-600 to-blue-500',
      Rain: 'from-blue-800 via-blue-700 to-blue-600',
      Drizzle: 'from-blue-700 via-blue-600 to-blue-500',
      Snow: 'from-blue-600 via-blue-500 to-cyan-500',
      Thunderstorm: 'from-slate-700 via-blue-800 to-blue-700'
    };
    return gradients[main] || 'from-blue-600 via-blue-500 to-blue-400';
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getDailyForecast = () => {
    if (!forecast) return [];
    const dailyData = {};
    
    forecast.list.forEach(item => {
      const date = new Date(item.dt * 1000).toLocaleDateString();
      if (!dailyData[date]) {
        dailyData[date] = item;
      }
    });
    
    return Object.values(dailyData).slice(0, 5);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-blue-400 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading weather data...</p>
        </div>
      </div>
    );
  }

  if (!weather) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-blue-400 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Welcome Message */}
          <div className="bg-white/20 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-white/30 text-center mb-6">
            <Cloud className="w-24 h-24 text-white mx-auto mb-4 animate-pulse" />
            <h1 className="text-4xl font-bold text-white mb-2">Weather App</h1>
            <p className="text-white/80 text-lg">Search for any city to get started</p>
          </div>

          {/* Search Bar */}
          <div>
            {error && (
              <div className="mb-4 bg-red-500/90 backdrop-blur-md rounded-2xl p-4 border border-red-400/50 shadow-lg animate-pulse">
                <div className="flex items-start gap-3">
                  <div className="bg-white rounded-full p-1 mt-0.5">
                    <span className="text-red-500 text-lg font-bold">⚠</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-semibold text-lg mb-1">Error</h3>
                    <p className="text-white/90 text-sm leading-relaxed">{error}</p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="relative">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter city name"
                className="w-full px-6 py-4 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
              />
              <button
                onClick={handleSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-2 bg-white/30 hover:bg-white/40 rounded-xl text-white font-medium transition-all flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                Search
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const WeatherIcon = getWeatherIcon(weather.weather[0].main);
  const bgGradient = getBackgroundGradient(weather.weather[0].main);
  const dailyForecast = getDailyForecast();

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bgGradient} flex items-center justify-center p-4 transition-all duration-1000`}>
      <div className="w-full max-w-4xl">
        {/* Search Bar */}
        <div className="mb-6">
          {error && (
            <div className="mb-4 bg-red-500/90 backdrop-blur-md rounded-2xl p-4 border border-red-400/50 shadow-lg animate-pulse">
              <div className="flex items-start gap-3">
                <div className="bg-white rounded-full p-1 mt-0.5">
                  <span className="text-red-500 text-lg font-bold">⚠</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-semibold text-lg mb-1">Error</h3>
                  <p className="text-white/90 text-sm leading-relaxed">{error}</p>
                </div>
              </div>
            </div>
          )}
          
          <div className="relative">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Search for a city..."
              className="w-full px-6 py-4 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
            />
            <button
              onClick={handleSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-2 bg-white/30 hover:bg-white/40 rounded-xl text-white font-medium transition-all flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              Search
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Weather Card */}
          <div className="lg:col-span-2 bg-white/20 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-white/30 transition-all duration-500 hover:scale-105">
            {/* Location & Time */}
            <div className="text-center mb-6">
              <div className="flex items-center justify-center gap-2 mb-2">
                <MapPin className="w-5 h-5 text-white" />
                <h1 className="text-4xl font-bold text-white">
                  {weather.name}
                </h1>
              </div>
              <p className="text-white/80 text-lg">{weather.sys.country}</p>
              <p className="text-white/60 text-sm mt-2">
                {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
              <p className="text-white/60 text-sm">
                {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </p>
            </div>

            {/* Temperature & Icon */}
            <div className="flex items-center justify-center mb-8">
              <WeatherIcon className="w-32 h-32 text-white mr-8 animate-pulse" />
              <div>
                <div className="text-8xl font-bold text-white">
                  {Math.round(weather.main.temp)}°
                </div>
                <p className="text-white/90 text-2xl capitalize mt-2">
                  {weather.weather[0].description}
                </p>
              </div>
            </div>

            {/* Feels Like & High/Low */}
            <div className="flex items-center justify-center gap-8 mb-8">
              <div className="text-center">
                <p className="text-white/70 text-sm mb-1">Feels like</p>
                <p className="text-white text-2xl font-semibold">
                  {Math.round(weather.main.feels_like)}°
                </p>
              </div>
              <div className="h-12 w-px bg-white/30"></div>
              <div className="text-center">
                <p className="text-white/70 text-sm mb-1">High / Low</p>
                <p className="text-white text-2xl font-semibold">
                  {Math.round(weather.main.temp_max)}° / {Math.round(weather.main.temp_min)}°
                </p>
              </div>
            </div>

            {/* Weather Details Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all">
                <div className="flex items-center mb-2">
                  <Wind className="w-5 h-5 text-white/80 mr-2" />
                  <span className="text-white/70 text-xs">Wind Speed</span>
                </div>
                <p className="text-xl font-semibold text-white">
                  {weather.wind.speed} m/s
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all">
                <div className="flex items-center mb-2">
                  <Droplets className="w-5 h-5 text-white/80 mr-2" />
                  <span className="text-white/70 text-xs">Humidity</span>
                </div>
                <p className="text-xl font-semibold text-white">
                  {weather.main.humidity}%
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all">
                <div className="flex items-center mb-2">
                  <Eye className="w-5 h-5 text-white/80 mr-2" />
                  <span className="text-white/70 text-xs">Visibility</span>
                </div>
                <p className="text-xl font-semibold text-white">
                  {(weather.visibility / 1000).toFixed(1)} km
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all">
                <div className="flex items-center mb-2">
                  <Gauge className="w-5 h-5 text-white/80 mr-2" />
                  <span className="text-white/70 text-xs">Pressure</span>
                </div>
                <p className="text-xl font-semibold text-white">
                  {weather.main.pressure} hPa
                </p>
              </div>
            </div>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            {/* Sun Times Card */}
            <div className="bg-white/20 backdrop-blur-md rounded-3xl p-6 shadow-2xl border border-white/30">
              <h3 className="text-white font-semibold text-lg mb-4">Sun Times</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Sunrise className="w-6 h-6 text-yellow-300" />
                    <span className="text-white/80">Sunrise</span>
                  </div>
                  <span className="text-white font-semibold">
                    {formatTime(weather.sys.sunrise)}
                  </span>
                </div>
                <div className="h-px bg-white/20"></div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Sunset className="w-6 h-6 text-orange-300" />
                    <span className="text-white/80">Sunset</span>
                  </div>
                  <span className="text-white font-semibold">
                    {formatTime(weather.sys.sunset)}
                  </span>
                </div>
              </div>
            </div>

            {/* Additional Info Card */}
            <div className="bg-white/20 backdrop-blur-md rounded-3xl p-6 shadow-2xl border border-white/30">
              <h3 className="text-white font-semibold text-lg mb-4">More Details</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-white/80 text-sm">Cloudiness</span>
                  <span className="text-white font-semibold">{weather.clouds.all}%</span>
                </div>
                {weather.wind.deg && (
                  <div className="flex items-center justify-between">
                    <span className="text-white/80 text-sm">Wind Direction</span>
                    <span className="text-white font-semibold">{weather.wind.deg}°</span>
                  </div>
                )}
                {weather.rain && (
                  <div className="flex items-center justify-between">
                    <span className="text-white/80 text-sm">Rain (1h)</span>
                    <span className="text-white font-semibold">{weather.rain['1h']} mm</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 5-Day Forecast */}
        {dailyForecast.length > 0 && (
          <div className="mt-6 bg-white/20 backdrop-blur-md rounded-3xl p-6 shadow-2xl border border-white/30">
            <h3 className="text-white font-semibold text-xl mb-4">5-Day Forecast</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {dailyForecast.map((day, index) => {
                const DayIcon = getWeatherIcon(day.weather[0].main);
                const date = new Date(day.dt * 1000);
                return (
                  <div 
                    key={index}
                    className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all text-center"
                  >
                    <p className="text-white/80 text-sm mb-2">
                      {date.toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                    <DayIcon className="w-10 h-10 text-white mx-auto mb-2" />
                    <p className="text-white font-semibold text-lg">
                      {Math.round(day.main.temp)}°
                    </p>
                    <p className="text-white/70 text-xs capitalize mt-1">
                      {day.weather[0].description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Note */}
        <div className="text-center mt-6 text-white/60 text-sm">
          <p>Powered by OpenWeatherMap API</p>
        </div>
      </div>
    </div>
  );
};

export default WeatherApp;