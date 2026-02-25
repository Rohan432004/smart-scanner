import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';

function categoryIcon(item) {
    const cat = (item.category || '').toLowerCase();
    const src = (item.source || '').toLowerCase();
    if (src.includes('beauty') || cat.includes('cosmetic') || cat.includes('beauty') ||
        cat.includes('skincare') || cat.includes('makeup') || cat.includes('haircare')) return '💄';
    if (src.includes('datakick') || cat.includes('electronic') || cat.includes('computer') ||
        cat.includes('phone') || cat.includes('gadget') || cat.includes('appliance')) return '💻';
    if (src.includes('food') || cat.includes('food') || cat.includes('beverage') ||
        cat.includes('snack') || cat.includes('drink')) return '🍎';
    if (src.includes('library') || cat.includes('book')) return '📖';
    return '📦';
}

export default function ItemCard({ item }) {
    const router = useRouter();

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => router.push(`/item/${item.barcode}`)}
        >
            <View style={styles.imageWrap}>
                {item.image_url ? (
                    <Image source={{ uri: item.image_url }} style={styles.image} />
                ) : (
                    <View style={styles.imagePlaceholder}>
                        <Text style={styles.placeholderIcon}>{categoryIcon(item)}</Text>
                    </View>
                )}
            </View>
            <View style={styles.info}>
                <Text style={styles.name} numberOfLines={2}>{item.name || 'Unknown Item'}</Text>
                {!!item.brand && (
                    <Text style={styles.brand} numberOfLines={1}>{item.brand}</Text>
                )}
                <View style={styles.row}>
                    <Text style={styles.category} numberOfLines={1}>{item.category || item.source || ''}</Text>
                    <View style={styles.scanBadge}>
                        <Text style={styles.scanText}>🔍 {item.scan_count}x</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#1a1a2e',
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 16,
        marginBottom: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#2a2a4a',
        shadowColor: '#0f3460',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    imageWrap: {
        width: 64,
        height: 64,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: '#0f3460',
        marginRight: 12,
    },
    image: { width: '100%', height: '100%', resizeMode: 'contain' },
    imagePlaceholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#16213e',
    },
    placeholderIcon: { fontSize: 28 },
    info: { flex: 1 },
    name: {
        color: '#e0e0ff',
        fontSize: 15,
        fontWeight: '700',
        marginBottom: 2,
    },
    brand: { color: '#8888aa', fontSize: 12, marginBottom: 6 },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    category: { color: '#5566aa', fontSize: 11, flex: 1, marginRight: 8 },
    scanBadge: {
        backgroundColor: '#0f3460',
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 2,
    },
    scanText: { color: '#a0b4ff', fontSize: 11, fontWeight: '600' },
});
