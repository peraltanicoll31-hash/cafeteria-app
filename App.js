import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import Cargando from "./screens/cargando";
import Logi from "./screens/logi";
import Registro from "./screens/registro";
import Inicio from "./screens/inicio";
import ProductoForm from "./screens/productoform";
import Perfil from "./screens/perfil";
import Carrito from "./screens/carrito";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="cargando">
        <Stack.Screen name="cargando" component={Cargando} options={{ headerShown: false }} />
        <Stack.Screen name="logi" component={Logi} options={{ headerShown: false }} />
        <Stack.Screen name="registro" component={Registro} options={{ headerShown: false }} />
        <Stack.Screen name="inicio" component={Inicio} options={{ headerShown: false }} />
        <Stack.Screen name="productoform" component={ProductoForm} options={{ headerShown: false }} />
        <Stack.Screen name="perfil" component={Perfil} options={{ headerShown: false }} />
        <Stack.Screen name="carrito" component={Carrito} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
