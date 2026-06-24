import { useLocalSearchParams } from 'expo-router';

import { AssignmentForm } from '@/components/AssignmentForm';

export default function EditAssignmentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AssignmentForm assignmentId={id} />;
}
