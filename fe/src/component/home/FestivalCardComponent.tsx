export default function FestivalCard() {
  const programs = ['산천어 얼음낚시', '눈썰매', '얼음축구', '겨울 레포츠'];

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-8 pb-6">
          <p className="text-sm text-gray-600 mb-2">얼지않은 인정, 녹지않는 추억</p>
          <h1 className="text-4xl font-bold text-gray-900 mb-6">얼음나라화천 산천어축제</h1>

          <div className="flex gap-3 mb-4">
            <span className="bg-pink-500 text-white px-6 py-2 rounded-full text-sm font-medium">
              홍천
            </span>
            <span className="border-2 border-gray-300 px-4 py-2 rounded-full text-sm flex items-center gap-2">
              <span className="text-gray-700">-19° | -6°</span>
            </span>
          </div>

          <p className="text-gray-700 font-medium">2026.01.10 ~ 2026.02.01</p>
        </div>

        {/* Image */}
        <div className="relative h-64 bg-gradient-to-br from-blue-200 to-blue-300">
          <img
            src="/sanchuneo.jpg"
            alt="Ice Fishing Festival"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Programs */}
        <div className="p-8">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-lg font-bold text-gray-900">주요 프로그램</h2>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            {programs.map((program, index) => (
              <button
                key={index}
                className="px-4 py-3 border-2 border-gray-200 rounded-lg text-gray-700 hover:border-pink-500 hover:text-pink-500 transition-colors text-left"
              >
                {program}
              </button>
            ))}
          </div>

          {/* CTA Button */}
          <button className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 rounded-lg transition-colors">
            축제 상세 정보 이동
          </button>
        </div>
      </div>
    </div>
  );
}
