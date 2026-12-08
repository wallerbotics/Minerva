import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './context/AuthContext';
import { UsersProvider } from './context/UsersContext';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import LibraryScreen from './screens/LibraryScreen';
import ReaderScreen from './screens/ReaderScreen';
import ChatScreen from './screens/ChatScreen';
import ProfileScreen from './screens/ProfileScreen';
import { colors, fonts } from './theme';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const ICONOS = { Inicio: 'home', Biblioteca: 'library', Club: 'chatbubbles', Perfil: 'person-circle' };

const tema = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: colors.violet, background: colors.bg } };

function Principal() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerTitle: route.name === 'Club' ? 'Club de lectura' : 'MINERVA',
        headerTitleAlign: 'center',
        headerStyle: { backgroundColor: colors.violetDark },
        headerTintColor: '#fff',
        headerTitleStyle: { fontFamily: route.name === 'Club' ? fonts.bold : fonts.brand, fontSize: route.name === 'Club' ? 18 : 26, letterSpacing: route.name === 'Club' ? 0 : 3 },
        tabBarActiveTintColor: colors.violet,
        tabBarInactiveTintColor: '#9a90ad',
        tabBarStyle: { height: 62, paddingBottom: 8, paddingTop: 6, borderTopColor: colors.line },
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 11 },
        tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? ICONOS[route.name] : `${ICONOS[route.name]}-outline`} size={size} color={color} />,
      })}
    >
      <Tabs.Screen name="Inicio" component={HomeScreen} />
      <Tabs.Screen name="Biblioteca" component={LibraryScreen} />
      <Tabs.Screen name="Club" component={ChatScreen} />
      <Tabs.Screen name="Perfil" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export default function Navigation() {
  const { user } = useAuth();
  if (user === undefined) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.violetDark }}><ActivityIndicator color="#fff" size="large" /></View>;
  }
  return (
    <NavigationContainer theme={tema} documentTitle={{ formatter: (o, r) => (r ? `${r.name} · Minerva` : 'Minerva') }}>
      {user ? (
        <UsersProvider>
          <Stack.Navigator>
            <Stack.Screen name="Principal" component={Principal} options={{ headerShown: false }} />
            <Stack.Screen name="Lector" component={ReaderScreen} options={({ route }) => ({ title: route.params.nombre, headerStyle: { backgroundColor: colors.violetDark }, headerTintColor: '#fff', headerTitleStyle: { fontFamily: fonts.bold, fontSize: 16 } })} />
          </Stack.Navigator>
        </UsersProvider>
      ) : (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Registro" component={RegisterScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
