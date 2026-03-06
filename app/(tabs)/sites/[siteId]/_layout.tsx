import { Stack } from 'expo-router';
import { Colors } from '../../../../constants/theme';

export default function SiteDetailLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.backgroundDark } }} />;
}
