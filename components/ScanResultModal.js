import React from 'react';
import {
    View, Text, StyleSheet, Image, ScrollView,
    TouchableOpacity, Modal, ActivityIndicator, Dimensions,
} from 'react-native';
import StatusBadge from './StatusBadge';

const { height } = Dimensions.get('window');

export default function ScanResultModal({ visible, item, cached, loading, onClose, onViewDetail }) {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
            <View style={styles.sheet}>
                {loading ? (
                    <View style={styles.loadingWrap}>
                        <ActivityIndicator size="large" color="#a0b4ff" />
                        <Text style={styles.loadingText}>Looking up item…</Text>
                    </View>
                ) : item ? (
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <StatusBadge cached={cached} />

                        {!!item.image_url && (
                            <Image source={{ uri: item.image_url }} style={styles.image} />
                        )}

                        <Text style={styles.name}>{item.name || 'Unknown Item'}</Text>

                        {!!item.brand && (
                            <Text style={styles.brand}>{item.brand}</Text>
                        )}

                        {!!item.category && (
                            <View style={styles.chip}>
                                <Text style={styles.chipText}>{item.category}</Text>
                            </View>
                        )}

                        {!!item.description && (
                            <Text style={styles.description} numberOfLines={5}>
                                {item.description}
                            </Text>
                        )}

                        <Text style={styles.source}>Source: {item.source}</Text>
                        <Text style={styles.barcode}>Barcode: {item.barcode}</Text>

                        <TouchableOpacity style={styles.detailBtn} onPress={onViewDetail}>
                            <Text style={styles.detailBtnText}>View Full Details →</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                            <Text style={styles.closeBtnText}>Close</Text>
                        </TouchableOpacity>
                    </ScrollView>
                ) : (
                    <Text style={styles.errorText}>No result found.</Text>
                )}
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    sheet: {
        backgroundColor: '#0d0d1a',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        padding: 24,
        maxHeight: height * 0.75,
        borderTopWidth: 1,
        borderColor: '#2a2a5a',
    },
    loadingWrap: { alignItems: 'center', paddingVertical: 40 },
    loadingText: { color: '#8888cc', marginTop: 16, fontSize: 15 },
    image: {
        width: 140,
        height: 140,
        borderRadius: 16,
        resizeMode: 'contain',
        alignSelf: 'center',
        backgroundColor: '#16213e',
        marginBottom: 16,
    },
    name: {
        color: '#e0e0ff',
        fontSize: 20,
        fontWeight: '800',
        textAlign: 'center',
        marginBottom: 4,
    },
    brand: {
        color: '#8888aa',
        fontSize: 13,
        textAlign: 'center',
        marginBottom: 12,
    },
    chip: {
        alignSelf: 'center',
        backgroundColor: '#0f3460',
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 4,
        marginBottom: 12,
    },
    chipText: { color: '#a0b4ff', fontSize: 12 },
    description: {
        color: '#9090bb',
        fontSize: 13,
        lineHeight: 20,
        marginBottom: 12,
        textAlign: 'center',
    },
    source: { color: '#555577', fontSize: 11, textAlign: 'center', marginBottom: 2 },
    barcode: { color: '#444466', fontSize: 11, textAlign: 'center', marginBottom: 20 },
    detailBtn: {
        backgroundColor: '#0f3460',
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
        marginBottom: 10,
    },
    detailBtnText: { color: '#a0b4ff', fontWeight: '700', fontSize: 15 },
    closeBtn: {
        backgroundColor: '#1a1a2e',
        borderRadius: 14,
        paddingVertical: 12,
        alignItems: 'center',
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#2a2a4a',
    },
    closeBtnText: { color: '#6666aa', fontWeight: '600', fontSize: 14 },
    errorText: { color: '#ff6666', textAlign: 'center', paddingVertical: 40 },
});
