export default function ScheduleTab() {
  return (
    <div className="p-6">
      <div className="space-y-6">
        {/* 09:00-09:30 */}
        <div className="flex gap-6">
          <div className="w-32 flex-shrink-0">
            <span className="text-gray-600 font-medium">09:00~09:30</span>
            <div className="mt-2">
              <span className="inline-block w-3 h-3 bg-blue-500 rounded-full"></span>
            </div>
          </div>
          <div className="flex-1 border-l-2 border-gray-200 pl-6 pb-6">
            <div className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full inline-block text-sm font-semibold mb-2">
              이벤트
            </div>
            <h4 className="text-lg font-bold mb-1">특별 게스트</h4>
            <p className="text-gray-600 text-sm">금의 쇼쇼</p>
          </div>
        </div>

        {/* 09:30-12:00 */}
        <div className="flex gap-6">
          <div className="w-32 flex-shrink-0">
            <span className="text-gray-600 font-medium">09:30~12:00</span>
            <div className="mt-2">
              <span className="inline-block w-3 h-3 bg-blue-500 rounded-full"></span>
            </div>
          </div>
          <div className="flex-1 border-l-2 border-gray-200 pl-6 pb-6">
            <div className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full inline-block text-sm font-semibold mb-2">
              이벤트
            </div>
            <h4 className="text-lg font-bold mb-1">빵빵 터지는 무대 1</h4>
            <p className="text-gray-600 text-sm">매인 무대 공연</p>
          </div>
        </div>

        {/* 13:00-16:00 */}
        <div className="flex gap-6">
          <div className="w-32 flex-shrink-0">
            <span className="text-gray-600 font-medium">13:00~16:00</span>
            <div className="mt-2">
              <span className="inline-block w-3 h-3 bg-blue-500 rounded-full"></span>
            </div>
          </div>
          <div className="flex-1 border-l-2 border-gray-200 pl-6">
            <div className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full inline-block text-sm font-semibold mb-2">
              이벤트
            </div>
            <h4 className="text-lg font-bold mb-1">빵빵 터지는 무대 2</h4>
            <p className="text-gray-600 text-sm">오후 특별 공연</p>
          </div>
        </div>
      </div>
    </div>
  );
}
