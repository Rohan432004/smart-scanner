import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function StatusBadge({ cached }) {
    return (
        <View style={[styles.badge, cached ? styles.cached : styles.fetched]}>
            <Text style={styles.text}>
                {cached ? '⚡ Served from cache' : '🌐 Fetched from internet'}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
        alignSelf: 'center',
        marginBottom: 12,
    },
    cached: { backgroundColor: '#1a3a1a', borderWidth: 1, borderColor: '#2a6a2a' },
    fetched: { backgroundColor: '#1a1a3a', borderWidth: 1, borderColor: '#2a2a8a' },
    text: { color: '#ccddff', fontSize: 12, fontWeight: '700' },
});
