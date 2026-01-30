import FestivalCard from './FestivalCard';

export default function FestivalList() {
  return (
    <section className="flex flex-col gap-4">
      <FestivalCard />
      <FestivalCard />
      <FestivalCard />
    </section>
  );
}
