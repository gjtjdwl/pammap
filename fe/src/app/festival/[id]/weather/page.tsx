'use client';

export default function weatherPage() {
  // mock 데이터
  const weatherData = {
    location: '경남 진주시 본성동',
    currentTemp: 0,
    condition: '맑음',
    highTemp: 5,
    lowTemp: -5,
  };

  const hourlyForecast = [
    { time: '지금', temp: 0, icon: '☀️', isActive: true },
    { time: '13시', temp: 2, icon: '☀️', isActive: false },
    { time: '14시', temp: 3, icon: '☀️', isActive: false },
    { time: '15시', temp: 3, icon: '🌤️', isActive: false },
    { time: '16시', temp: 2, icon: '🌤️', isActive: false },
    { time: '17시', temp: 1, icon: '🌤️', isActive: false },
    { time: '18시', temp: 1, icon: '🌤️', isActive: false },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-4">
      {/* 메인 영역 */}
      <div className="mb-2 rounded-2xl p-6">
        <div className="mb-4 flex items-center justify-between text-sm text-gray-600">
          <div>
            <span>{weatherData.location}</span>
          </div>
          <div>
            <span>2026. 02. 01. 11:00 기준</span>
          </div>
        </div>

        <div className="flex flex-col items-center py-6">
          <div className="mb-3 text-6xl">☀️</div>
          <div className="mb-3 text-5xl font-bold">{weatherData.currentTemp}°</div>
          <div className="text-sm text-gray-600">
            최고 {weatherData.highTemp}° · 최저 {weatherData.lowTemp}°
          </div>
        </div>
      </div>

      {/* 상세 정보 카드 */}
      <div className="mb-4 grid grid-cols-2 gap-4">
        {/* 체감온도 */}
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-600">
            <span>🌡️</span>
            <span className="font-medium">체감 온도</span>
          </div>
          <div className="mb-1 text-3xl font-bold">-2°</div>
        </div>

        {/* 미세먼지 */}
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-600">
            <span>🌫️</span>
            <span className="font-medium">미세먼지</span>
          </div>
          <div className="mb-1 text-3xl font-bold">좋음</div>
        </div>

        {/* 풍속 */}
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-600">
            <span>💨</span>
            <span className="font-medium">바람</span>
          </div>
          <div className="mb-1 text-3xl font-bold">4.5 m/s</div>
        </div>

        {/* 강수 확률 */}
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-600">
            <span>💧</span>
            <span className="font-medium">강수 확률</span>
          </div>
          <div className="mb-1 text-3xl font-bold">30%</div>
        </div>
      </div>

      {/* 시간대별 예보 */}
      <div className="rounded-xl p-4">
        <div className="mb-4 text-sm font-semibold text-gray-600">시간별 날씨</div>
        <div className="flex gap-2 overflow-x-auto">
          {hourlyForecast.map((hour, index) => (
            <div
              key={index}
              className={`flex min-w-[60px] flex-col items-center rounded-lg p-3 ${
                hour.isActive ? 'bg-blue-500 text-white' : 'bg-white text-gray-700'
              }`}
            >
              <div className="mb-2 text-xs font-medium">{hour.time}</div>
              <div className="mb-2 text-2xl">{hour.icon}</div>
              <div className="text-sm font-semibold">{hour.temp}°</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
