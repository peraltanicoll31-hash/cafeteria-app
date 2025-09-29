import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
} from "react-native";
import { auth, db } from "../firebaseConfig";
import {
  doc,
  getDoc,
  collection,
  deleteDoc,
  setDoc,
  onSnapshot,
} from "firebase/firestore";

export default function Inicio({ navigation }) {
  const [productos, setProductos] = useState([]);
  const [rol, setRol] = useState(null);
  const [carrito, setCarrito] = useState([]);

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      if (user.email === "admin@cafe.com") {
        setRol("admin");
      } else {
        const fetchRol = async () => {
          try {
            const docRef = doc(db, "usuarios", user.uid);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
              setRol(docSnap.data().rol);
            } else {
              setRol("cliente");
            }
          } catch {
            setRol("cliente");
          }
        };
        fetchRol();
      }
    } else {
      setRol("cliente");
    }
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "productos"), (snap) => {
      const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setProductos(lista);
    });
    return () => unsub();
  }, []);

  const eliminarProducto = async (id) => {
    try {
      await deleteDoc(doc(db, "productos", id));
    } catch (e) {
      console.error("Error eliminando producto:", e);
    }
  };

  const agregarAlCarrito = (producto) => {
    setCarrito([...carrito, { ...producto, key: Date.now().toString() }]);
  };

  if (!rol) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#6F4E37" />
        <Text>Cargando productos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER MODERNO */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>☕ Productos</Text>
        <View style={styles.topButtons}>
          {rol === "cliente" && (
            <TouchableOpacity
              style={styles.carritoButton}
              onPress={() => navigation.navigate("carrito", { carrito })}
            >
              <Text style={styles.buttonText}>🛒 Carrito ({carrito.length})</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.perfilButton}
            onPress={() => navigation.navigate("perfil", { rol })}
          >
            <Text style={styles.buttonText}>👤 Perfil</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* SOLO ADMIN */}
      {rol === "admin" && (
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate("productoform")}
        >
          <Text style={styles.buttonText}>➕ Agregar Producto</Text>
        </TouchableOpacity>
      )}

      {/* LISTA DE PRODUCTOS */}
      <FlatList
        data={productos}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image
              source={require("../assets/cafe.jpeg")}
              style={styles.productImage}
              resizeMode="contain"
            />
            <Text style={styles.nombre}>{item.nombre}</Text>
            <Text style={styles.precio}>${item.precio}</Text>

            {rol === "admin" ? (
              <View style={styles.row}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() =>
                    navigation.navigate("productoform", { prod: item })
                  }
                >
                  <Text style={styles.buttonText}>Editar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => eliminarProducto(item.id)}
                >
                  <Text style={styles.buttonText}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.addCarrito}
                onPress={() => agregarAlCarrito(item)}
              >
                <Text style={styles.buttonText}>Agregar</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F0",
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // NUEVO HEADER
  header: {
    backgroundColor: "#F3E5AB",
    paddingTop: 30,
    paddingBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#6F4E37",
    marginBottom: 10,
  },
  topButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "90%",
  },
  carritoButton: {
    flex: 1,
    backgroundColor: "#6F4E37",
    padding: 10,
    borderRadius: 10,
    marginRight: 8,
    alignItems: "center",
  },
  perfilButton: {
    flex: 1,
    backgroundColor: "#8D6E63",
    padding: 10,
    borderRadius: 10,
    marginLeft: 8,
    alignItems: "center",
  },

  // PRODUCTOS
  card: {
    flex: 1,
    backgroundColor: "#F5F5DC",
    borderRadius: 10,
    padding: 10,
    margin: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#A67B5B",
  },
  productImage: {
    width: 80,
    height: 80,
    marginBottom: 10,
  },
  nombre: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#6F4E37",
  },
  precio: {
    fontSize: 16,
    color: "#A67B5B",
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  editButton: {
    backgroundColor: "#6F4E37",
    padding: 8,
    borderRadius: 8,
    alignItems: "center",
    marginRight: 5,
  },
  deleteButton: {
    backgroundColor: "#A67B5B",
    padding: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  addCarrito: {
    backgroundColor: "#4CAF50",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    width: "100%",
  },
  addButton: {
    backgroundColor: "#4E342E",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    margin: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
