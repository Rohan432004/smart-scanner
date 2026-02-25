import React, { useState, useRef, useEffect } from 'react';
import {
    View, Text, StyleSheet, TextInput, TouchableOpacity,
    SafeAreaView, StatusBar, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { getItemByBarcode, saveItem, incrementScanCount } from '../../lib/db';
import { fetchItemInfo } from '../../lib/fetcher';
import ScanResultModal from '../../components/ScanResultModal';

export default function ScannerScreen() {
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [item, setItem] = useState(null);
    const [cached, setCached] = useState(false);
    const [loading, setLoading] = useState(false);
    const [manualInput, setManualInput] = useState('');
    const [torchOn, setTorchOn] = useState(false);
    const router = useRouter();

    async function handleBarcode(barcode) {
        if (scanned) return;
        setScanned(true);
        setLoading(true);
        setModalVisible(true);
        setItem(null);

        // Check local cache first
        const cached = getItemByBarcode(barcode);
        if (cached) {
            incrementScanCount(barcode);
            setItem(cached);
            setCached(true);
            setLoading(false);
            return;
        }

        // Fetch from internet
        try {
            const result = await fetchItemInfo(barcode);
            saveItem(result);
            setItem(result);
            setCached(false);
        } catch (e) {
            Alert.alert('Error', 'Failed to fetch item info.');
        }
        setLoading(false);
    }

    function onBarcodeScanned({ data }) {
        handleBarcode(data);
    }

    function onManualSubmit() {
        const code = manualInput.trim();
        if (!code) return;
        setManualInput('');
        handleBarcode(code);
    }

    function onClose() {
        setModalVisible(false);
        setItem(null);
        setTimeout(() => setScanned(false), 800);
    }

    function onViewDetail() {
        if (item?.barcode) {
            setModalVisible(false);
            router.push(`/item/${item.barcode}`);
            setTimeout(() => setScanned(false), 800);
        }
    }

    if (!permission) {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.message}>Requesting camera permission…</Text>
            </SafeAreaView>
        );
    }

    if (!permission.granted) {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.message}>Camera access is required to scan barcodes.</Text>
                <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
                    <Text style={styles.permBtnText}>Grant Permission</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Scanner</Text>
                <TouchableOpacity onPress={() => setTorchOn(t => !t)} style={styles.torchBtn}>
                    <Text style={styles.torchIcon}>{torchOn ? '🔦' : '💡'}</Text>
                </TouchableOpacity>
            </View>

            {/* Camera */}
            <View style={styles.cameraWrap}>
                <CameraView
                    style={StyleSheet.absoluteFillObject}
                    onBarcodeScanned={scanned ? undefined : onBarcodeScanned}
                    barcodeScannerSettings={{
                        barcodeTypes: [
                            'ean13', 'ean8', 'upc_a', 'upc_e',
                            'code128', 'code39', 'qr',
                        ],
                    }}
                    enableTorch={torchOn}
                />
                {/* Scan frame overlay */}
                <View style={styles.overlay}>
                    <View style={styles.frame}>
                        <View style={[styles.corner, styles.tl]} />
                        <View style={[styles.corner, styles.tr]} />
                        <View style={[styles.corner, styles.bl]} />
                        <View style={[styles.corner, styles.br]} />
                    </View>
                    <Text style={styles.hint}>Point at any barcode or QR code</Text>
                </View>
            </View>

            {/* Manual input */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.manualWrap}
            >
                <Text style={styles.manualLabel}>Or enter barcode manually</Text>
                <View style={styles.manualRow}>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. 737628064502"
                        placeholderTextColor="#444466"
                        value={manualInput}
                        onChangeText={setManualInput}
                        keyboardType="default"
                        returnKeyType="search"
                        onSubmitEditing={onManualSubmit}
                    />
                    <TouchableOpacity style={styles.searchBtn} onPress={onManualSubmit}>
                        <Text style={styles.searchBtnText}>🔍</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>

            {/* Result modal */}
            <ScanResultModal
                visible={modalVisible}
                item={item}
                cached={cached}
                loading={loading}
                onClose={onClose}
                onViewDetail={onViewDetail}
            />
        </SafeAreaView>
    );
}

const FRAME = 240;
const CORNER = 26;
const THICK = 4;
const COLOR = '#a0b4ff';

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#080818' },
    message: { color: '#e0e0ff', textAlign: 'center', padding: 32, fontSize: 15 },
    permBtn: {
        alignSelf: 'center', backgroundColor: '#0f3460',
        borderRadius: 14, paddingHorizontal: 28, paddingVertical: 12,
    },
    permBtnText: { color: '#a0b4ff', fontWeight: '700', fontSize: 15 },
    header: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24, paddingTop: 12, paddingBottom: 8,
    },
    headerTitle: { color: '#e0e0ff', fontSize: 26, fontWeight: '800', letterSpacing: 1 },
    torchBtn: { padding: 6 },
    torchIcon: { fontSize: 22 },
    cameraWrap: { flex: 1, overflow: 'hidden', position: 'relative' },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
    },
    frame: {
        width: FRAME, height: FRAME,
        position: 'relative',
    },
    corner: {
        position: 'absolute',
        width: CORNER, height: CORNER,
        borderColor: COLOR,
    },
    tl: { top: 0, left: 0, borderTopWidth: THICK, borderLeftWidth: THICK, borderTopLeftRadius: 6 },
    tr: { top: 0, right: 0, borderTopWidth: THICK, borderRightWidth: THICK, borderTopRightRadius: 6 },
    bl: { bottom: 0, left: 0, borderBottomWidth: THICK, borderLeftWidth: THICK, borderBottomLeftRadius: 6 },
    br: { bottom: 0, right: 0, borderBottomWidth: THICK, borderRightWidth: THICK, borderBottomRightRadius: 6 },
    hint: {
        color: '#a0b4ff', fontSize: 13, marginTop: 20,
        backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 14,
        paddingVertical: 6, borderRadius: 20,
    },
    manualWrap: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
    manualLabel: { color: '#5566aa', fontSize: 12, marginBottom: 8, fontWeight: '600' },
    manualRow: { flexDirection: 'row', gap: 10 },
    input: {
        flex: 1, backgroundColor: '#1a1a2e', borderRadius: 12,
        paddingHorizontal: 16, paddingVertical: 12,
        color: '#e0e0ff', fontSize: 14,
        borderWidth: 1, borderColor: '#2a2a4a',
    },
    searchBtn: {
        backgroundColor: '#0f3460', borderRadius: 12,
        paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center',
    },
    searchBtnText: { fontSize: 20 },
});
