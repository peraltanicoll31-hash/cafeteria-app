import React, { useEffect } from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

export default function Cargando({ navigation }) {
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        let rol = "cliente";
        try {
          const docRef = doc(db, "usuarios", user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            rol = docSnap.data().rol;
          }
        } catch (error) {
          console.error("Error obteniendo rol:", error);
        }
        navigation.replace("inicio", { rol });
      } else {
        navigation.replace("logi");
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#6F4E37" />
      <Text style={styles.text}>☕ Café App cargando...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#FFF8F0" },
  text: { marginTop: 20, fontSize: 18, color: "#6F4E37" },
});
