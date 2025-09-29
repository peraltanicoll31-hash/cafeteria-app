import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

export default function Registro({ navigation }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  const registrar = async () => {
    try {
      // 1️⃣ Crear usuario en Authentication
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      const user = userCredential.user;

      // 2️⃣ Guardar en Firestore con UID como ID
      await setDoc(doc(db, "usuarios", user.uid), {
        email: user.email,
        rol: "cliente"  // todos entran como cliente por defecto
      });

      Alert.alert("Registro exitoso", "Ya puedes iniciar sesión");
      navigation.replace("logi");

    } catch (error) {
      console.error(error);
      Alert.alert("Error al registrar", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Crear cuenta</Text>
      <TextInput
        placeholder="Email"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        placeholder="Contraseña"
        style={styles.input}
        value={pass}
        secureTextEntry
        onChangeText={setPass}
      />
      <TouchableOpacity style={styles.button} onPress={registrar}>
        <Text style={styles.buttonText}>Registrar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#FFF8F0" },
  title: { fontSize: 22, textAlign: "center", marginBottom: 20, fontWeight: "bold", color: "#6F4E37" },
  input: { borderWidth: 1, borderColor: "#A67B5B", borderRadius: 10, padding: 12, marginBottom: 15 },
  button: { backgroundColor: "#6F4E37", padding: 15, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "bold" }
});
