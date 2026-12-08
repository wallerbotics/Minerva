import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { ChatProvider } from './context/ChatContext';
import { navRef } from './lib/navRef';
import ChatBubble from './components/ChatBubble';
import ChatsScreen from './screens/ChatsScreen';
import SalaScreen from './screens/SalaScreen';
import NuevoChatScreen from './screens/NuevoChatScreen';
import { useChats } from './context/ChatContext';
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
import ProfileScreen from './screens/ProfileScreen';
import { colors, fonts } from './theme';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const ICONOS = { Inicio: 'home', Biblioteca: 'library', Club: 'chatbubbles', Perfil: 'person-circle' };

const tema = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: colors.violet, background: colors.bg } };

function Principal() {
  const { totalNoLeidas } = useChats();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerTitle: route.name === 'Club' ? 'Chats' : 'MINERVA',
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
      <Tabs.Screen name="Club" component={ChatsScreen} options={{ tabBarLabel: 'Chats', tabBarBadge: totalNoLeidas || undefined, tabBarBadgeStyle: { backgroundColor: colors.danger } }} />
      <Tabs.Screen name="Perfil" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

const cabecera = { headerStyle: { backgroundColor: colors.violetDark }, headerTintColor: '#fff', headerTitleStyle: { fontFamily: fonts.bold, fontSize: 16 } };

export default function Navigation() {
  const { user } = useAuth();
  const [ruta, setRuta] = React.useState('');
  if (user === undefined) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.violetDark }}><ActivityIndicator color="#fff" size="large" /></View>;
  }
  return (
    <NavigationContainer ref={navRef} theme={tema} onReady={() => setRuta(navRef.getCurrentRoute() ? navRef.getCurrentRoute().name : '')} onStateChange={() => setRuta(navRef.getCurrentRoute() ? navRef.getCurrentRoute().name : '')} documentTitle={{ formatter: (o, r) => (r ? `${r.name === 'Club' ? 'Chats' : r.name} · Minerva` : 'Minerva') }}>
      {user ? (
        <UsersProvider>
          <ChatProvider>
            <View style={{ flex: 1 }}>
              <Stack.Navigator>
                <Stack.Screen name="Principal" component={Principal} options={{ headerShown: false }} />
                <Stack.Screen name="Lector" component={ReaderScreen} options={({ route }) => ({ ...cabecera, title: route.params.nombre })} />
                <Stack.Screen name="Sala" component={SalaScreen} options={cabecera} />
                <Stack.Screen name="Nuevo" component={NuevoChatScreen} options={({ route }) => ({ ...cabecera, title: route.params && route.params.modo === 'grupo' ? 'Nuevo grupo' : 'Chat privado' })} />
              </Stack.Navigator>
              <ChatBubble rutaActual={ruta} />
            </View>
          </ChatProvider>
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
