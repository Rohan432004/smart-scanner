import { Tabs } from 'expo-router';
import { View, Text } from 'react-native';

function TabIcon({ emoji, label, focused }) {
    return (
        <View style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 4 }}>
            <Text style={{ fontSize: 22 }}>{emoji}</Text>
            <Text style={{ fontSize: 10, color: focused ? '#a0b4ff' : '#444466', marginTop: 2, fontWeight: focused ? '700' : '400' }}>
                {label}
            </Text>
        </View>
    );
}

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: '#0d0d1a',
                    borderTopColor: '#2a2a4a',
                    borderTopWidth: 1,
                    height: 70,
                },
                tabBarShowLabel: false,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Scanner',
                    tabBarIcon: ({ focused }) => (
                        <TabIcon emoji="📷" label="Scanner" focused={focused} />
                    ),
                }}
            />
            <Tabs.Screen
                name="library"
                options={{
                    title: 'Library',
                    tabBarIcon: ({ focused }) => (
                        <TabIcon emoji="📚" label="Library" focused={focused} />
                    ),
                }}
            />
        </Tabs>
    );
}
