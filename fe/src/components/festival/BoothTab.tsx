export default function BoothTab() {
  const booths = [
    { id: 1, name: '먹거리 부스 A', category: '음식', location: 'A구역' },
    { id: 2, name: '체험 부스 B', category: '체험', location: 'B구역' },
    { id: 3, name: '기념품 부스 C', category: '판매', location: 'C구역' },
    { id: 4, name: '포토존 D', category: '포토존', location: 'D구역' },
    { id: 5, name: '먹거리 부스 E', category: '음식', location: 'E구역' },
  ];

  return (
    <div className="p-6">
      <h3 className="text-xl font-bold mb-4">부스 안내</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {booths.map((booth) => (
          <div
            key={booth.id}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-semibold text-lg">{booth.name}</h4>
              <span className="text-2xl">
                {booth.category === '음식'
                  ? '🍴'
                  : booth.category === '체험'
                    ? '🎨'
                    : booth.category === '판매'
                      ? '🛍️'
                      : '📸'}
              </span>
            </div>
            <div className="flex gap-2 text-sm">
              <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">{booth.category}</span>
              <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">{booth.location}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
