import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import UploadScreen from '../screens/upload/UploadScreen';
import AnalyticsScreen from '../screens/analytics/AnalyticsScreen';
import SearchScreen from '../screens/search/SearchScreen';
import ResourceDetailScreen from '../screens/resource/ResourceDetailScreen';
import ReviewScreen from '../screens/resource/ReviewScreen';

const Stack = createNativeStackNavigator();

export default function MainNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#4F46E5' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'NoteSync' }}
      />
      <Stack.Screen name="Upload" component={UploadScreen} options={{ title: 'Upload' }} />
      <Stack.Screen name="Analytics" component={AnalyticsScreen} options={{ title: 'Analytics' }} />
      <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Search' }} />
      <Stack.Screen
        name="ResourceDetail"
        component={ResourceDetailScreen}
        options={{ title: 'Resource' }}
      />
      <Stack.Screen
        name="Review"
        component={ReviewScreen}
        options={{ title: 'Review' }}
      />
    </Stack.Navigator>
  );
}
