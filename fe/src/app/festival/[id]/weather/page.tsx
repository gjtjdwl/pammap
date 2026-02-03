import WeatherTab from '@/components/festival/weather/WeatherTab';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function WeatherPage({ params }: Props) {
  const { id } = await params;
  return <WeatherTab festivalId={id} />;
}
