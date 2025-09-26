// ---- Replace with your API key ----
const API_KEY = 'd8ef37fe2f87472c937051d07a8f4fea'; // get from openweathermap.org

const elements = {
  cityInput: document.getElementById('city-input'),
  searchBtn: document.getElementById('search-btn'),
  locBtn: document.getElementById('loc-btn'),
  loader: document.getElementById('loader'),
  weather: document.getElementById('weather'),
  wicon: document.getElementById('wicon'),
  cityName: document.getElementById('city-name'),
  desc: document.getElementById('desc'),
  temp: document.getElementById('temp'),
  humidity: document.getElementById('humidity'),
  wind: document.getElementById('wind'),
  pressure: document.getElementById('pressure'),
  lastUpdated: document.getElementById('last-updated'),
  error: document.getElementById('error')
};

function showLoader(show=true){
  elements.loader.classList.toggle('hidden', !show);
  elements.weather.classList.add('hidden');
  elements.error.classList.add('hidden');
}

function showError(msg){
  elements.error.textContent = msg;
  elements.error.classList.remove('hidden');
  elements.loader.classList.add('hidden');
}

async function fetchWeatherByCity(city){
  if(!city) { showError('Please enter a city name.'); return; }
  showLoader(true);
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
  try{
    const res = await fetch(url);
    if(!res.ok){
      if(res.status === 404) showError('City not found. Check spelling.');
      else showError('Error fetching weather. Try again later.');
      return;
    }
    const data = await res.json();
    renderWeather(data);
  }catch(err){
    showError('Network error. Check your internet.');
    console.error(err);
  }
}

async function fetchWeatherByCoords(lat, lon){
  showLoader(true);
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
  try{
    const res = await fetch(url);
    if(!res.ok){ showError('Error fetching location weather.'); return; }
    const data = await res.json();
    renderWeather(data);
  }catch(err){
    showError('Network error. Check your internet.');
    console.error(err);
  }
}

function renderWeather(data){
  // Data structure: data.weather[0].icon, data.main.temp, data.name, etc.
  elements.cityName.textContent = `${data.name}, ${data.sys?.country || ''}`;
  elements.desc.textContent = data.weather?.[0]?.description || '';
  elements.temp.textContent = Math.round(data.main?.temp);
  elements.humidity.textContent = data.main?.humidity;
  elements.wind.textContent = data.wind?.speed;
  elements.pressure.textContent = data.main?.pressure;
  const icon = data.weather?.[0]?.icon;
  if(icon){
    elements.wicon.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
    elements.wicon.alt = data.weather?.[0]?.description || 'weather icon';
  } else {
    elements.wicon.src = '';
  }
  elements.lastUpdated.textContent = 'Updated: ' + new Date().toLocaleString();
  elements.weather.classList.remove('hidden');
  elements.loader.classList.add('hidden');
  elements.error.classList.add('hidden');
}

// Event handlers
elements.searchBtn.addEventListener('click', () => fetchWeatherByCity(elements.cityInput.value.trim()));
elements.cityInput.addEventListener('keydown', (e)=> { if(e.key === 'Enter') fetchWeatherByCity(elements.cityInput.value.trim()); });

elements.locBtn.addEventListener('click', () => {
  if(!navigator.geolocation){ showError('Geolocation not supported by this browser.'); return; }
  showLoader(true);
  navigator.geolocation.getCurrentPosition(pos => {
    fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
  }, err => {
    showError('Unable to get your location.');
  });
});

// Optional: show default city on load
window.addEventListener('load', () => {
  // Uncomment to auto-load a default city:
  // fetchWeatherByCity('Lagos');
});
