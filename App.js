import React, { useState, useEffect } from "react";
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Animated,Platform, } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("notes.db");

export default function Index() {
  useEffect(() => {
    //cria a tabela caso não exista
    db.transaction((tx) => {
      tx.executeSql(
        "create table if not exists notes (id integer primary key autoincremnet, title text not null, note text, data text);"
      );
    });
  }, []);
}

const ANOTACOES_KEY = "anotacoes_do_app";

export default function AnoteAqui() {
  const [anotacao, setAnotacao] = useState("");
  const [listaAnotacoes, setListaAnotacoes] = useState([]);
  const [editandoId, setEditandoId] = useState(null);
  const [status, setStatus] = useState("");
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    carregarAnotacoes();
  }, []);

  const animarStatus = () => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }, 1500);
    });
  };

  const salvarAnotacao = async () => {
    if (!anotacao.trim()) return;

    let novasAnotacoes = [...listaAnotacoes];

    if (editandoId !== null) {
      novasAnotacoes = novasAnotacoes.map((item) =>
        item.id === editandoId ? { ...item, texto: anotacao } : item
      );
      setEditandoId(null);
    } else {
      novasAnotacoes.push({
        id: Date.now().toString(),
        texto: anotacao,
        data: new Date().toLocaleDateString(),
      });
    }

    await AsyncStorage.setItem(ANOTACOES_KEY, JSON.stringify(novasAnotacoes));
    setListaAnotacoes(novasAnotacoes);
    setAnotacao("");
    setStatus("Anotação salva!");
    animarStatus();
  };

  const carregarAnotacoes = async () => {
    try {
      const data = await AsyncStorage.getItem(ANOTACOES_KEY);
      if (data) setListaAnotacoes(JSON.parse(data));
      setStatus("Anotações recarregadas!");
      animarStatus();
    } catch (e) {
      console.error(e);
    }
  };

  const excluirAnotacao = async (id) => {
    const novasAnotacoes = listaAnotacoes.filter((item) => item.id !== id);
    await AsyncStorage.setItem(ANOTACOES_KEY, JSON.stringify(novasAnotacoes));
    setListaAnotacoes(novasAnotacoes);
    setStatus("Anotação excluída!");
    animarStatus();
  };

  const editarAnotacao = (item) => {
    setAnotacao(item.texto);
    setEditandoId(item.id);
  };

  const renderItem = ({ item }) => (
    <Animated.View style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemData}>{item.data}</Text>
        <Text style={styles.texto}>{item.texto}</Text>
      </View>
      <View style={styles.acoes}>
        <TouchableOpacity style={styles.botaoEditar} onPress={() => editarAnotacao(item)}>
          <Text style={styles.botaoTexto}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botaoExcluir} onPress={() => excluirAnotacao(item.id)}>
          <Text style={styles.botaoTexto}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>📜 Meu App de Anotações 📜</Text>
      <Text style={styles.contador}>Total: {listaAnotacoes.length}</Text>

      <TextInput
        style={styles.input}
        placeholder="Digite sua anotação..."
        placeholderTextColor="#7b5e57"
        value={anotacao}
        onChangeText={setAnotacao}
        multiline
      />

      <View style={styles.botoesLinha}>
        <TouchableOpacity style={styles.botaoSalvar} onPress={salvarAnotacao}>
          <Text style={styles.botaoTexto}>
            {editandoId !== null ? "Salvar Alteração" : "Salvar Anotação"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botaoCarregar} onPress={carregarAnotacoes}>
          <Text style={styles.botaoTexto}>Carregar Anotações</Text>
        </TouchableOpacity>
      </View>

      <Animated.Text style={[styles.status, { opacity: fadeAnim }]}>{status}</Animated.Text>

      <FlatList
        data={listaAnotacoes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        style={styles.lista}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: Platform.OS === "web" ? 30 : 50,
    backgroundColor: "#f2e6d9",
  },
  titulo: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    color: "#5b4636",
    marginBottom: 10,
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
  },
  contador: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 15,
    color: "#5b4636",
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#fff8f0",
    borderRadius: 15,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
    color: "#5b4636",
    borderWidth: 1,
    borderColor: "#d1b89c",
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
  },
  botoesLinha: { flexDirection: "row", marginBottom: 15, justifyContent: "space-between" },
  botaoSalvar: {
    flex: 1,
    backgroundColor: "#a67c52",
    padding: 15,
    borderRadius: 20,
    marginRight: 10,
    alignItems: "center",
  },
  botaoCarregar: {
    flex: 1,
    backgroundColor: "#c79f7a",
    padding: 15,
    borderRadius: 20,
    marginLeft: 10,
    alignItems: "center",
  },
  botaoTexto: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  status: { textAlign: "center", fontStyle: "italic", color: "#7b5e57", marginBottom: 10 },
  lista: { marginTop: 5 },
  card: {
    backgroundColor: "#fff4e6",
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 2,
  },
  itemData: { fontSize: 12, color: "#8b6e5c", marginBottom: 5 },
  texto: { fontSize: 16, color: "#5b4636" },
  acoes: { flexDirection: "row" },
  botaoEditar: { backgroundColor: "#d1b89c", padding: 12, borderRadius: 15, marginRight: 10 },
  botaoExcluir: { backgroundColor: "#a67c52", padding: 12, borderRadius: 15 },
});
