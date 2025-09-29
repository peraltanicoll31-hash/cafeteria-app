import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

export default function Logi({ navigation }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  const login = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), pass);
      const user = userCredential.user;

      const userRef = doc(db, "usuarios", user.uid);
      const userDoc = await getDoc(userRef);

      if (userDoc.exists()) {
        // ✅ Ya tenía documento → usamos su rol
        const { rol } = userDoc.data();
        navigation.replace("inicio", { rol });
      } else {
        // ⚡ No tenía documento → lo creamos según el email
        const rolDefault = user.email === "admin@cafe.com" ? "admin" : "cliente";

        await setDoc(userRef, {
          email: user.email,
          rol: rolDefault,
        });

        Alert.alert("Aviso", `Tu cuenta no tenía rol en Firestore. Se creó como ${rolDefault.toUpperCase()}.`);
        navigation.replace("inicio", { rol: rolDefault });
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error al iniciar sesión", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>☕ Café App</Text>

      <TextInput
        placeholder="Email"
        placeholderTextColor="#A67B5B"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        placeholder="Contraseña"
        placeholderTextColor="#A67B5B"
        secureTextEntry
        style={styles.input}
        value={pass}
        onChangeText={setPass}
      />

      <TouchableOpacity style={styles.button} onPress={login}>
        <Text style={styles.buttonText}>Ingresar</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("registro")}>
        <Text style={styles.link}>¿No tienes cuenta? Crear una</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8F0", justifyContent: "center", padding: 20 },
  title: { fontSize: 28, fontWeight: "bold", textAlign: "center", marginBottom: 30, color: "#6F4E37" },
  input: { borderWidth: 1, borderColor: "#A67B5B", borderRadius: 10, padding: 12, marginBottom: 15, backgroundColor: "#F5F5DC" },
  button: { backgroundColor: "#6F4E37", padding: 15, borderRadius: 10, alignItems: "center", marginBottom: 15 },
  buttonText: { color: "white", fontWeight: "bold", fontSize: 16 },
  link: { color: "#A67B5B", textAlign: "center", fontSize: 14 },
});
