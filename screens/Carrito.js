// screens/carrito.js
import React, { useState } from "react";
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert 
} from "react-native";
import { auth, db } from "../firebaseConfig";
import { doc, setDoc, collection, addDoc } from "firebase/firestore";

export default function Carrito({ route, navigation }) {
  const { carrito: carritoParam = [] } = route.params || {};
  const [carrito, setCarrito] = useState(carritoParam);
  const [mesa, setMesa] = useState("");

  const total = carrito.reduce((sum, p) => sum + p.precio, 0);

  // Guardar compra en Firestore
  const confirmarCompra = async () => {
    if (carrito.length === 0) {
      Alert.alert("Error", "El carrito está vacío");
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert("Error", "No hay usuario logueado");
        return;
      }

      const compra = {
        items: carrito,
        total,
        mesa: mesa || "Sin asignar",
        emailCliente: user.email,
        fecha: new Date().toISOString(),
      };

      // Cliente → historial
      await addDoc(collection(db, `usuarios/${user.uid}/miscompras`), compra);

      // Admin → lista global
      await addDoc(collection(db, "compras"), compra);

      Alert.alert("Éxito", "Compra registrada correctamente");
      setCarrito([]); // Vaciar
      navigation.goBack();
    } catch (e) {
      console.error("Error registrando compra:", e);
      Alert.alert("Error", "No se pudo registrar la compra");
    }
  };

  const vaciarCarrito = () => {
    setCarrito([]);
    Alert.alert("Aviso", "Carrito vaciado");
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>🛒 Carrito</Text>

        {carrito.map((prod) => (
          <View key={prod.key || prod.id} style={styles.item}>
            <Text style={styles.text}>{prod.nombre} - ${prod.precio}</Text>
          </View>
        ))}

        <Text style={styles.total}>Total: ${total}</Text>

        <TextInput
          placeholder="Número de mesa"
          style={styles.input}
          value={mesa}
          onChangeText={setMesa}
        />

        <TouchableOpacity style={styles.confirmar} onPress={confirmarCompra}>
          <Text style={styles.btnText}>✅ Confirmar Compra</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.vaciar} onPress={vaciarCarrito}>
          <Text style={styles.btnText}>🗑 Vaciar Carrito</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#FFF8F0" },
  title: { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 20, color: "#6F4E37" },
  item: { backgroundColor: "#F5F5DC", padding: 12, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: "#A67B5B" },
  text: { fontSize: 16, color: "#6F4E37" },
  total: { fontSize: 20, fontWeight: "bold", marginTop: 20, textAlign: "center", color: "#6F4E37" },
  input: { borderWidth: 1, borderColor: "#A67B5B", borderRadius: 10, padding: 12, marginTop: 20, backgroundColor: "#fff" },
  confirmar: { backgroundColor: "#6F4E37", padding: 15, borderRadius: 10, marginTop: 15, alignItems: "center" },
  vaciar: { backgroundColor: "#B71C1C", padding: 15, borderRadius: 10, marginTop: 10, alignItems: "center" },
  btnText: { color: "white", fontWeight: "bold" },
});
