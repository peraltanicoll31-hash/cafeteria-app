// screens/productoform.js
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { db } from "../firebaseConfig";
import { doc, setDoc } from "firebase/firestore";

export default function ProductoForm({ navigation, route }) {
  const { prod } = route.params || {};
  const [nombre, setNombre] = useState(prod ? prod.nombre : "");
  const [precio, setPrecio] = useState(prod ? String(prod.precio) : "");
  const [imagen, setImagen] = useState(prod ? prod.imagen || "" : "");

  const guardar = async () => {
    if (!nombre || !precio) {
      Alert.alert("Error", "Completa todos los campos");
      return;
    }

    try {
      const id = prod ? prod.id : Date.now().toString();

      await setDoc(doc(db, "productos", id), {
        nombre,
        precio: parseFloat(precio),
        imagen: imagen || null,
      });

      Alert.alert("Éxito", prod ? "Producto actualizado" : "Producto agregado");
      navigation.goBack();
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "No se pudo guardar el producto");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{prod ? "Editar Producto" : "➕ Nuevo Producto"}</Text>

      <TextInput
        placeholder="Nombre"
        style={styles.input}
        value={nombre}
        onChangeText={setNombre}
      />
      <TextInput
        placeholder="Precio"
        keyboardType="numeric"
        style={styles.input}
        value={precio}
        onChangeText={setPrecio}
      />
      

      <TouchableOpacity style={styles.button} onPress={guardar}>
        <Text style={styles.buttonText}>Guardar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#FFF8F0" },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 20, color: "#6F4E37" },
  input: { borderWidth: 1, borderColor: "#A67B5B", borderRadius: 10, padding: 12, marginBottom: 15, backgroundColor: "#fff" },
  button: { backgroundColor: "#6F4E37", padding: 15, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "bold" },
});
