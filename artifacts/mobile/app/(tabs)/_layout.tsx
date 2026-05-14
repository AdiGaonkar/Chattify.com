import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Platform, Dimensions } from "react-native";
import { Tabs, useRouter, usePathname } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const TABS = [
  { name: "index", icon: "home" as const, label: "Home" },
  { name: "chats", icon: "send" as const, label: "Chats" },
  { name: "create", icon: "plus" as const, label: "Create" },
  { name: "search", icon: "search" as const, label: "Search" },
  { name: "profile", icon: "user" as const, label: "Profile" },
];

function FloatingTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.tabBarWrapper,
        {
          bottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 12,
        },
      ]}
    >
      <BlurView intensity={60} tint="dark" style={styles.blurBg} />
      <View style={styles.tabBar}>
        {TABS.map((tab, index) => {
          const isActive = state.index === index;
          const isCreate = tab.name === "create";

          return (
            <TouchableOpacity
              key={tab.name}
              style={styles.tabItem}
              onPress={() => {
                const event = navigation.emit({
                  type: "tabPress",
                  target: state.routes[index].key,
                  canPreventDefault: true,
                });
                if (!isActive && !event.defaultPrevented) {
                  navigation.navigate(state.routes[index].name);
                }
              }}
              activeOpacity={0.7}
            >
              {isCreate ? (
                <LinearGradient
                  colors={["#9B6EF3", "#F06292"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.createBtn}
                >
                  <Feather name="plus" size={22} color="#fff" />
                </LinearGradient>
              ) : (
                <View style={styles.tabIconWrap}>
                  <Feather
                    name={tab.icon}
                    size={22}
                    color={isActive ? "#fff" : "#5A5A78"}
                  />
                  {isActive && (
                    <View style={styles.activeDot} />
                  )}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="chats" />
      <Tabs.Screen name="create" />
      <Tabs.Screen name="search" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: "absolute",
    left: 20,
    right: 20,
    borderRadius: 28,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 20,
  },
  blurBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15,15,20,0.6)",
  },
  tabBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    paddingVertical: 4,
  },
  tabIconWrap: {
    alignItems: "center",
    gap: 4,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#9B6EF3",
  },
  createBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});
