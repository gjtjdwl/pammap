import FestivalList from '@/components/main/FestivalList';
import FilterButton from '@/components/common/FilterButton';
import SearchBar from '@/components/common/SearchBar';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50 px-6 py-6">
      <SearchBar />

      <div className="mb-6 flex gap-2">
        <FilterButton label="지역" />
        <FilterButton label="월별" />
      </div>

      <FestivalList />
    </main>
  );
}
