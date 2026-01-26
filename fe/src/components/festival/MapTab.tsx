export default function MapTab() {
  return (
    <div className="p-6">
      <h3 className="text-xl font-bold mb-4">축제 지도</h3>
      <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-2">🗺️</p>
          <p className="text-gray-600">축제장 지도가 표시됩니다</p>
          <p className="text-sm text-gray-500 mt-2">Google Maps 또는 카카오맵 API 연동 예정</p>
        </div>
      </div>
      <div className="mt-6 space-y-3">
        <div className="flex items-start gap-3">
          <span className="text-2xl">📍</span>
          <div>
            <h4 className="font-semibold">주소</h4>
            <p className="text-gray-600 text-sm">강원특별자치도 화천군 화천읍</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="text-2xl">🚗</span>
          <div>
            <h4 className="font-semibold">주차 안내</h4>
            <p className="text-gray-600 text-sm">축제장 인근 무료 주차장 이용 가능</p>
          </div>
        </div>
      </div>
    </div>
  );
}
