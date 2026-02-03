import ProgramsTab from '@/components/festival/programs/ProgramsTab';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ProgramPage({ params }: Props) {
  const { id } = await params;
  return <ProgramsTab festivalId={id} />;
}
