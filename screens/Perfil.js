import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import { auth, db } from "../firebaseConfig";
import {
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
} from "firebase/firestore";
import { signOut } from "firebase/auth";

export default function Perfil({ route, navigation }) {
  const { rol } = route.params || {};
  const [compras, setCompras] = useState([]);
  const [loading, setLoading] = useState(true);

  // mapa email → rol actual (admin/cliente)
  const [rolesPorEmail, setRolesPorEmail] = useState({});

  // --- cargas --------------------------------------------------------------

  const cargarHistorialCliente = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;
      const snap = await getDocs(collection(db, `usuarios/${user.uid}/miscompras`));
      setCompras(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) {
      console.error("Error cargando historial:", e);
    } finally {
      setLoading(false);
    }
  };

  const cargarComprasAdmin = async () => {
    try {
      const snap = await getDocs(collection(db, "compras"));
      const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setCompras(lista);

      // emails únicos de la lista para traer su rol actual
      const emails = [...new Set(lista.map((i) => i.emailCliente).filter(Boolean))];
      await cargarRolesPorEmail(emails);
    } catch (e) {
      console.error("Error cargando compras:", e);
    } finally {
      setLoading(false);
    }
  };

  // trae roles desde colección usuarios buscando por email
  const cargarRolesPorEmail = async (emails) => {
    const mapa = {};
    await Promise.all(
      emails.map(async (email) => {
        try {
          const q = query(collection(db, "usuarios"), where("email", "==", email));
          const snap = await getDocs(q);
          if (!snap.empty) {
            const d = snap.docs[0].data();
            mapa[email] = d.rol || "cliente";
          }
        } catch (e) {
          console.error("Error trayendo rol para", email, e);
        }
      })
    );
    setRolesPorEmail(mapa);
  };

  useEffect(() => {
    if (rol === "admin") cargarComprasAdmin();
    else cargarHistorialCliente();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- acciones ------------------------------------------------------------

  const cambiarRol = async (email, nuevoRol) => {
    try {
      // buscar documento del usuario por email
      const q = query(collection(db, "usuarios"), where("email", "==", email));
      const snap = await getDocs(q);
      if (snap.empty) {
        Alert.alert("No encontrado", "Ese usuario no existe en la colección usuarios.");
        return;
      }
      const ref = doc(db, "usuarios", snap.docs[0].id);
      await updateDoc(ref, { rol: nuevoRol });

      // reflejar en UI
      setRolesPorEmail((prev) => ({ ...prev, [email]: nuevoRol }));
      Alert.alert("Listo", `Rol cambiado a ${nuevoRol}`);
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "No se pudo cambiar el rol.");
    }
  };

  // --- UI ------------------------------------------------------------------

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#6F4E37" />
        <Text>Cargando...</Text>
      </View>
    );
  }

  const Titulo = () => (
    <Text style={styles.title}>
      {rol === "admin" ? "📊 Todas las Compras" : "Mi Historial"}
    </Text>
  );

  return (
    <View style={styles.container}>
      <Titulo />

      {compras.length === 0 ? (
        <Text style={styles.empty}>No hay registros</Text>
      ) : (
        <FlatList
          data={compras}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const email = item.emailCliente;
            const rolActual = rolesPorEmail[email];

            return (
              <View style={styles.card}>
                {rol === "admin" && (
                  <>
                    <Text style={styles.email}>👤 {email}</Text>
                    <Text style={styles.text}>Total: ${item.total}</Text>
                    {item.mesa ? (
                      <Text style={styles.text}>Mesa: {item.mesa}</Text>
                    ) : null}

                    {/* Bloque para cambiar rol (solo admin) */}
                    <View style={styles.roleRow}>
                      <Text style={styles.roleLabel}>
                        Rol: <Text style={{ fontWeight: "bold" }}>{rolActual || "..."}</Text>
                      </Text>

                      <View style={styles.roleBtns}>
                        <TouchableOpacity
                          onPress={() => cambiarRol(email, "admin")}
                          style={[
                            styles.roleBtn,
                            rolActual === "admin" && styles.roleBtnActive,
                          ]}
                        >
                          <Text style={styles.roleBtnText}>Admin</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => cambiarRol(email, "cliente")}
                          style={[
                            styles.roleBtn,
                            rolActual === "cliente" && styles.roleBtnActive,
                          ]}
                        >
                          <Text style={styles.roleBtnText}>Cliente</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </>
                )}

                {/* lista de items comprados */}
                <Text style={styles.subtext}>
                  {item.items ? item.items.map((p) => p.nombre).join(", ") : ""}
                </Text>
              </View>
            );
          }}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}

      {/* Botón cerrar sesión (lo que ya tenías) */}
      <TouchableOpacity
        style={styles.logout}
        onPress={async () => {
          await signOut(auth);
          navigation.replace("logi");
        }}
      >
        <Text style={styles.logoutText}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

// --- estilos -----------------------------------------------------------------

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8F0", padding: 20 },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "left",
    color: "#6F4E37",
    borderBottomWidth: 1,
    borderBottomColor: "#DEC9A3",
    paddingBottom: 8,
  },
  empty: { textAlign: "center", marginTop: 20, fontSize: 16, color: "#333" },
  card: {
    backgroundColor: "#F5F5DC",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#A67B5B",
  },
  email: { fontSize: 17, fontWeight: "bold", color: "#6F4E37", marginBottom: 4 },
  text: { fontSize: 16, color: "#6F4E37", marginBottom: 2 },
  subtext: { fontSize: 14, color: "#555", marginTop: 8 },

  roleRow: {
    marginTop: 8,
    marginBottom: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  roleLabel: { fontSize: 15, color: "#6F4E37" },
  roleBtns: { flexDirection: "row", gap: 8 },
  roleBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: "#C7A98A",
    borderRadius: 8,
  },
  roleBtnActive: { backgroundColor: "#8D6E63" },
  roleBtnText: { color: "white", fontWeight: "bold", fontSize: 13 },

  logout: {
    backgroundColor: "#B71C1C",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 8,
  },
  logoutText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
