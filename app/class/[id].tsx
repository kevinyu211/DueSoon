import { useLocalSearchParams } from 'expo-router';

import { ClassForm } from '@/components/ClassForm';

export default function EditClassScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ClassForm classId={id} />;
}
