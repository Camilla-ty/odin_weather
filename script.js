const apiKey = 'CPFGPQJJDEREENRXG49KRP42Y';
let currentUnit = 'C';
let lastForecastData = null;

// 날씨 아이콘 매핑
const weatherIcons = {
  'clear-day': '☀️',
  'clear-night': '🌙',
  'cloudy': '☁️',
  'fog': '🌫️',
  'partly-cloudy-day': '⛅',
  'partly-cloudy-night': '☁️',
  'rain': '🌧️',
  'sleet': '🌨️',
  'snow': '❄️',
  'wind': '💨',
  'thunder-rain': '⛈️',
  'thunder-showers-day': '⛈️',
  'thunder-showers-night': '⛈️',
  'showers-day': '🌦️',
  'showers-night': '🌧️',
  'rain-snow-showers-day': '🌨️',
  'rain-snow-showers-night': '🌨️',
  'rain-snow': '🌨️',
  'snow-showers-day': '🌨️',
  'snow-showers-night': '🌨️'
};

async function getWeatherForecast(location) {
  const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}/next14days?unitGroup=metric&key=${apiKey}&contentType=json`;
  
  try {
    // 로딩 표시
    showLoading();
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const data = await response.json();
    
    lastForecastData = data;
    displayForecast(data);
    return data;
    
  } catch (error) {
    console.error('Error fetching weather data:', error);
    showError('Error fetching weather data. Please try again.');
    return null;
  }
}

function showLoading() {
  const container = document.getElementById('forecast-container');
  if (container) {
    container.innerHTML = '<div class="loading">Loading weather forecast...</div>';
  } else {
    console.error('Forecast container not found');
  }
}

function showError(message) {
  const container = document.getElementById('forecast-container');
  if (container) {
    container.innerHTML = `<div class="error">${message}</div>`;
  } else {
    console.error('Forecast container not found');
  }
}

function displayForecast(data) {
  console.log('Displaying forecast data:', data);
  console.log('Number of days:', data.days ? data.days.length : 0);
  
  // 컨테이너들을 다시 찾기
  const week1Container = document.getElementById('week1');
  const week2Container = document.getElementById('week2');
  
  console.log('Week1 container:', week1Container);
  console.log('Week2 container:', week2Container);
  
  if (!week1Container || !week2Container) {
    console.error('Week containers not found, creating them...');
    
    // 컨테이너가 없으면 생성
    const forecastContainer = document.getElementById('forecast-container');
    if (forecastContainer) {
      forecastContainer.innerHTML = `
        <div class="week-row" id="week1"></div>
        <div class="week-row" id="week2"></div>
      `;
      
      // 다시 컨테이너들을 찾기
      const newWeek1 = document.getElementById('week1');
      const newWeek2 = document.getElementById('week2');
      
      if (newWeek1 && newWeek2) {
        displayForecastToContainers(data, newWeek1, newWeek2);
      } else {
        console.error('Failed to create week containers');
        showError('Failed to create forecast layout');
      }
    }
    return;
  }
  
  displayForecastToContainers(data, week1Container, week2Container);
}

function displayForecastToContainers(data, week1Container, week2Container) {
  // 기존 내용 초기화
  week1Container.innerHTML = '';
  week2Container.innerHTML = '';
  
  // 14일 데이터 처리
  const days = data.days.slice(0, 14); // 최대 14일만
  console.log('Processing days:', days.length);
  
  days.forEach((day, index) => {
    const card = createWeatherCard(day, index);
    console.log(`Creating card ${index + 1} for ${day.datetime}`);
    
    // 첫 번째 주 (0-6) 또는 두 번째 주 (7-13)에 배치
    if (index < 7) {
      week1Container.appendChild(card);
      console.log(`Added card ${index + 1} to week1`);
    } else {
      week2Container.appendChild(card);
      console.log(`Added card ${index + 1} to week2`);
    }
  });
  
  console.log('Week1 children count:', week1Container.children.length);
  console.log('Week2 children count:', week2Container.children.length);
}

function createWeatherCard(dayData, index) {
  const card = document.createElement('div');
  card.className = 'weather-card';
  
  // 날짜 포맷팅
  const date = new Date(dayData.datetime);
  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
  const monthDay = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  
  // 온도 변환
  let temp;
  if (currentUnit === 'C') {
    temp = Math.round(dayData.temp);
  } else {
    temp = Math.round(dayData.temp * 9/5 + 32);
  }
  
  // 날씨 아이콘
  const icon = weatherIcons[dayData.icon] || '🌤️';
  
  // 비올 확률
  const precipProb = Math.round(dayData.precipprob);
  
  card.innerHTML = `
    <div class="weather-icon">${icon}</div>
    <div class="date">${dayName}<br>${monthDay}</div>
    <div class="temperature">${temp}°${currentUnit}</div>
    <div class="precipitation">💧 ${precipProb}%</div>
    <div class="condition">${dayData.conditions}</div>
  `;
  
  return card;
}

// 이벤트 리스너들
document.addEventListener('DOMContentLoaded', function() {
  console.log('DOM loaded, setting up event listeners');
  
  const weatherForm = document.getElementById('weather-form');
  const toggleUnit = document.getElementById('toggle-unit');
  const week1 = document.getElementById('week1');
  const week2 = document.getElementById('week2');
  
  console.log('Found elements:', {
    weatherForm: !!weatherForm,
    toggleUnit: !!toggleUnit,
    week1: !!week1,
    week2: !!week2
  });
  
  if (weatherForm) {
    weatherForm.addEventListener('submit', async function(event) {
      event.preventDefault();
      
      const location = document.getElementById('location-input').value.trim();
      if (location) {
        await getWeatherForecast(location);
      }
    });
  }
  
  if (toggleUnit) {
    toggleUnit.addEventListener('click', function() {
      if (!lastForecastData) return;
      
      currentUnit = currentUnit === 'C' ? 'F' : 'C';
      this.textContent = currentUnit === 'C' ? 'Switch to °F' : 'Switch to °C';
      displayForecast(lastForecastData);
    });
  }
});
