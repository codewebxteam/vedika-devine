import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  MapPin,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Phone,
  User,
  X,
} from "lucide-react-native";
import { useAuth, Address } from "../context/AuthContext";
import { colors, spacing, borderRadius } from "../theme/colors";
import { LuxuryHeader } from "../components/LuxuryHeader";
import { GoldButton } from "../components/GoldButton";
import { useStrictBottomInset } from "../components/SafeBottomBoundary";
import { RootStackParamList } from "../navigation/types";

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const ADDRESS_LABELS = ["Home", "Temple", "Work", "Other"] as const;

export const SavedAddressesScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const bottomSafe = useStrictBottomInset();
  const {
    user,
    profile,
    addOrUpdateAddress,
    removeAddress,
    makeAddressDefault,
  } = useAuth();

  const addresses = profile?.addresses || [];

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [label, setLabel] = useState<string>("Home");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("Uttar Pradesh");
  const [pincode, setPincode] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);

  const openAddModal = () => {
    setEditingId(undefined);
    setLabel("Home");
    setFullName(profile?.displayName || "");
    setPhone(profile?.phoneNumber || "");
    setStreet("");
    setCity("");
    setStateName("Uttar Pradesh");
    setPincode("");
    setIsDefault(addresses.length === 0);
    setModalVisible(true);
  };

  const openEditModal = (addr: Address) => {
    setEditingId(addr.id);
    setLabel(addr.label || "Home");
    setFullName(addr.fullName || profile?.displayName || "");
    setPhone(addr.phone || profile?.phoneNumber || "");
    setStreet(addr.street || "");
    setCity(addr.city || "");
    setStateName(addr.state || "Uttar Pradesh");
    setPincode(addr.pincode || "");
    setIsDefault(Boolean(addr.isDefault));
    setModalVisible(true);
  };

  const handleSave = async () => {
    const cleanPhone = phone.replace(/[^0-9]/g, "");
    const cleanPincode = pincode.replace(/[^0-9]/g, "");

    if (!fullName.trim()) {
      Alert.alert("Missing Name", "Please enter recipient full name.");
      return;
    }
    if (cleanPhone.length < 10) {
      Alert.alert("Invalid Phone", "Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!street.trim() || street.trim().length < 4) {
      Alert.alert("Missing Street Address", "Please enter house no., street, and landmark.");
      return;
    }
    if (!city.trim()) {
      Alert.alert("Missing City", "Please enter your city or town.");
      return;
    }
    if (cleanPincode.length !== 6) {
      Alert.alert("Invalid Pincode", "Please enter a valid 6-digit pincode.");
      return;
    }

    setSaving(true);
    try {
      await addOrUpdateAddress({
        id: editingId,
        label,
        fullName: fullName.trim(),
        phone: cleanPhone.slice(-10),
        street: street.trim(),
        city: city.trim(),
        state: stateName.trim() || "Uttar Pradesh",
        pincode: cleanPincode,
        isDefault: isDefault || addresses.length === 0,
      });
      setModalVisible(false);
    } catch (err: any) {
      Alert.alert(
        "Could Not Save",
        err?.message || "Failed to save delivery address. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (addr: Address) => {
    if (!addr.id) return;
    Alert.alert(
      "Delete Address",
      `Remove delivery address for ${addr.fullName} (${addr.city})?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await removeAddress(addr.id!);
            } catch (err: any) {
              Alert.alert("Error", err?.message || "Could not remove address.");
            }
          },
        },
      ]
    );
  };

  const handleSetDefault = async (addr: Address) => {
    if (!addr.id || addr.isDefault) return;
    try {
      await makeAddressDefault(addr.id);
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Could not update default address.");
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <LuxuryHeader
          title="Saved Addresses"
          subtitle="Account Delivery Book"
          showBack={true}
          onBackPress={() => navigation.goBack()}
        />
        <View style={styles.emptyBox}>
          <View style={styles.emptyIconCircle}>
            <User size={30} color={colors.gold.primary} />
          </View>
          <Text style={styles.emptyTitle}>Sign In Required</Text>
          <Text style={styles.emptySub}>
            Sign in to save your delivery addresses on your account for 1-tap checkout.
          </Text>
          <GoldButton
            title="Sign In / Register"
            onPress={() => navigation.navigate("Login", { redirectTo: "MainTabs" })}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LuxuryHeader
        title="Saved Addresses"
        subtitle="1-Tap Checkout Delivery Book"
        showBack={true}
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.topActionRow}>
          <Text style={styles.countText}>
            {addresses.length === 0
              ? "No saved delivery addresses yet"
              : `${addresses.length} saved address${addresses.length > 1 ? "es" : ""} on account`}
          </Text>
          <TouchableOpacity style={styles.addChipBtn} onPress={openAddModal} activeOpacity={0.8}>
            <Plus size={14} color="#FFFFFF" />
            <Text style={styles.addChipBtnText}>Add New</Text>
          </TouchableOpacity>
        </View>

        {addresses.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <MapPin size={28} color={colors.gold.primary} />
            </View>
            <Text style={styles.emptyTitle}>Save Your Delivery Address Once</Text>
            <Text style={styles.emptySub}>
              Add your home, office, or temple address here — or it will automatically save on your next order so you never need to re-type it.
            </Text>
            <GoldButton
              title="Add Delivery Address"
              icon={<Plus size={16} color="#FFFFFF" />}
              onPress={openAddModal}
            />
          </View>
        ) : (
          addresses.map((addr, idx) => (
            <View
              key={addr.id || idx}
              style={[
                styles.addrCard,
                addr.isDefault && styles.addrCardDefault,
              ]}
            >
              <View style={styles.addrTopRow}>
                <View style={styles.addrTagRow}>
                  <View style={styles.labelPill}>
                    <MapPin size={12} color={colors.gold.dark} />
                    <Text style={styles.labelPillText}>
                      {addr.label || `Address ${idx + 1}`}
                    </Text>
                  </View>
                  {addr.isDefault && (
                    <View style={styles.defaultPill}>
                      <CheckCircle2 size={11} color="#FFFFFF" />
                      <Text style={styles.defaultPillText}>DEFAULT</Text>
                    </View>
                  )}
                </View>

                {!addr.isDefault && addr.id && (
                  <TouchableOpacity
                    onPress={() => handleSetDefault(addr)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text style={styles.setDefaultLink}>Make Default</Text>
                  </TouchableOpacity>
                )}
              </View>

              <Text style={styles.addrName}>{addr.fullName}</Text>
              <Text style={styles.addrStreet}>
                {addr.street}
                {addr.apartment ? `, ${addr.apartment}` : ""}
              </Text>
              <Text style={styles.addrCity}>
                {addr.city}, {addr.state} - {addr.pincode}
              </Text>

              <View style={styles.addrPhoneRow}>
                <Phone size={12} color={colors.text.muted} />
                <Text style={styles.addrPhone}>+91 {addr.phone}</Text>
              </View>

              <View style={styles.addrActions}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => openEditModal(addr)}
                >
                  <Edit2 size={14} color={colors.gold.dark} />
                  <Text style={styles.actionEditText}>Edit</Text>
                </TouchableOpacity>

                <View style={styles.actionDivider} />

                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => handleDelete(addr)}
                >
                  <Trash2 size={14} color={colors.status.error} />
                  <Text style={styles.actionDeleteText}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Add / Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalSheet, { paddingBottom: bottomSafe }]}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingId ? "Edit Delivery Address" : "Add Delivery Address"}
                </Text>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={styles.closeBtn}
                >
                  <X size={20} color={colors.text.secondary} />
                </TouchableOpacity>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.modalBody}
                keyboardShouldPersistTaps="handled"
              >
                <Text style={styles.label}>Address Tag</Text>
                <View style={styles.tagChipsRow}>
                  {ADDRESS_LABELS.map((tag) => {
                    const active = label === tag;
                    return (
                      <TouchableOpacity
                        key={tag}
                        style={[styles.tagChip, active && styles.tagChipActive]}
                        onPress={() => setLabel(tag)}
                      >
                        <Text
                          style={[
                            styles.tagChipText,
                            active && styles.tagChipTextActive,
                          ]}
                        >
                          {tag}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Recipient Name *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    placeholderTextColor={colors.text.muted}
                    value={fullName}
                    onChangeText={setFullName}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Mobile Number *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="10-digit mobile number"
                    placeholderTextColor={colors.text.muted}
                    keyboardType="phone-pad"
                    maxLength={10}
                    value={phone}
                    onChangeText={(t) => setPhone(t.replace(/[^0-9]/g, ""))}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>House / Flat / Street Address *</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Complete address with landmark"
                    placeholderTextColor={colors.text.muted}
                    multiline
                    numberOfLines={2}
                    value={street}
                    onChangeText={setStreet}
                  />
                </View>

                <View style={styles.row}>
                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <Text style={styles.label}>City *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="City"
                      placeholderTextColor={colors.text.muted}
                      value={city}
                      onChangeText={setCity}
                    />
                  </View>
                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <Text style={styles.label}>Pincode *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="6-digit PIN"
                      placeholderTextColor={colors.text.muted}
                      keyboardType="numeric"
                      maxLength={6}
                      value={pincode}
                      onChangeText={(t) => setPincode(t.replace(/[^0-9]/g, ""))}
                    />
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>State</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="State"
                    placeholderTextColor={colors.text.muted}
                    value={stateName}
                    onChangeText={setStateName}
                  />
                </View>

                <TouchableOpacity
                  style={styles.defaultToggleRow}
                  onPress={() => setIsDefault((v) => !v)}
                  activeOpacity={0.75}
                >
                  <View style={[styles.checkbox, isDefault && styles.checkboxChecked]}>
                    {isDefault && <CheckCircle2 size={14} color="#FFFFFF" />}
                  </View>
                  <Text style={styles.defaultToggleText}>
                    Set as my primary default delivery address
                  </Text>
                </TouchableOpacity>

                <GoldButton
                  title={saving ? "Saving..." : "Save Address to Account"}
                  loading={saving}
                  onPress={handleSave}
                  style={{ marginTop: spacing.xs }}
                />
              </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  topActionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  countText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text.secondary,
  },
  addChipBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#1C1917",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
  },
  addChipBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  emptyBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  emptyCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: spacing.xl,
    alignItems: "center",
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.gold.surface,
    borderWidth: 1,
    borderColor: colors.border.gold,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text.primary,
    marginBottom: 6,
    textAlign: "center",
  },
  emptySub: {
    fontSize: 12,
    color: colors.text.secondary,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  addrCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  addrCardDefault: {
    borderColor: colors.gold.primary,
    backgroundColor: "#FFFBEB",
  },
  addrTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xs,
  },
  addrTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  labelPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.gold.surface,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border.gold,
  },
  labelPillText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.gold.dark,
  },
  defaultPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: colors.gold.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
  },
  defaultPillText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.4,
  },
  setDefaultLink: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.gold.dark,
  },
  addrName: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text.primary,
    marginBottom: 3,
  },
  addrStreet: {
    fontSize: 13,
    color: colors.text.secondary,
    lineHeight: 19,
  },
  addrCity: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text.primary,
    marginTop: 2,
  },
  addrPhoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },
  addrPhone: {
    fontSize: 12,
    color: colors.text.muted,
    fontWeight: "600",
  },
  addrActions: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 4,
  },
  actionDivider: {
    width: 1,
    height: 16,
    backgroundColor: colors.border.subtle,
  },
  actionEditText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.gold.dark,
  },
  actionDeleteText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.status.error,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: colors.background.card,
    borderTopLeftRadius: borderRadius.lg,
    borderTopRightRadius: borderRadius.lg,
    maxHeight: "90%",
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.subtle,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text.primary,
  },
  closeBtn: {
    padding: 4,
  },
  modalBody: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  tagChipsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: spacing.md,
  },
  tagChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.background.secondary,
  },
  tagChipActive: {
    borderColor: colors.gold.primary,
    backgroundColor: colors.gold.surface,
  },
  tagChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text.secondary,
  },
  tagChipTextActive: {
    color: colors.gold.dark,
  },
  formGroup: {
    marginBottom: spacing.sm,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text.secondary,
    marginBottom: 4,
  },
  input: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    height: 44,
    color: colors.text.primary,
    fontSize: 14,
  },
  textArea: {
    height: 64,
    textAlignVertical: "top",
    paddingTop: 8,
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  defaultToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginVertical: spacing.sm,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.gold.primary,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  checkboxChecked: {
    backgroundColor: colors.gold.primary,
  },
  defaultToggleText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text.primary,
    flex: 1,
  },
});
