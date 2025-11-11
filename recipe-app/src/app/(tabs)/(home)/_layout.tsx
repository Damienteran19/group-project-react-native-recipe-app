import {Stack, Tabs} from 'expo-router';

export default function homeLayout() {

        return (
    <>
      <Tabs.Screen options={{headerShown: false}} />
      <Stack screenOptions={{ headerShown: true,
          headerStyle: {
            backgroundColor: '#846052',
          },
          headerTitleStyle: {
            color: '#ffffff',
            fontWeight: 'bold'
          },
          headerTitleAlign: 'center', }} />
    </>
        );

}