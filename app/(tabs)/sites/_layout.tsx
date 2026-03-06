import { Stack } from 'expo-router';
import { Colors } from '../../../constants/theme';

export default function SitesLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.backgroundDark } }} />;
}
