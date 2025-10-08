import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

import { Feather } from "@expo/vector-icons";

type WebShareModalProps = {
  visible: boolean;
  uri: string;
  title?: string;
  onClose: () => void;
};

const WebShareModal = ({ visible, uri, title = "공유", onClose }: WebShareModalProps) => (
  <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.grabber} />
        <Text style={styles.title}>{title}</Text>
        <Pressable style={styles.closeButton} onPress={onClose} hitSlop={12}>
          <Feather name="x" size={22} color="#1f2937" />
        </Pressable>
      </View>
      <WebView source={{ uri }} startInLoadingState />
    </SafeAreaView>
  </Modal>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e5e7eb",
  },
  grabber: {
    position: "absolute",
    top: 6,
    alignSelf: "center",
    width: 60,
    height: 6,
    borderRadius: 999,
    backgroundColor: "#d1d5db",
  },
  title: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
  },
  closeButton: {
    padding: 4,
  },
});

export default WebShareModal;
