import React, { useEffect, useState } from 'react';
import {
    View, Text, Image, StyleSheet, ScrollView,
    SafeAreaView, TouchableOpacity, StatusBar, Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getItemByBarcode, deleteItem } from '../../lib/db';
import StatusBadge from '../../components/StatusBadge';

function categoryIcon(item) {
    const cat = (item?.category || '').toLowerCase();
    const src = (item?.source || '').toLowerCase();
    if (src.includes('beauty') || cat.includes('cosmetic') || cat.includes('beauty') ||
        cat.includes('skincare') || cat.includes('makeup') || cat.includes('haircare')) return '💄';
    if (src.includes('datakick') || cat.includes('electronic') || cat.includes('computer') ||
        cat.includes('phone') || cat.includes('gadget') || cat.includes('appliance')) return '💻';
    if (src.includes('food') || cat.includes('food') || cat.includes('beverage') ||
        cat.includes('snack') || cat.includes('drink')) return '🍎';
    if (src.includes('library') || cat.includes('book')) return '📖';
    return '📦';
}

export default function ItemDetailScreen() {
    const { barcode } = useLocalSearchParams();
    const [item, setItem] = useState(null);
    const router = useRouter();

    useEffect(() => {
        if (barcode) {
            const found = getItemByBarcode(barcode);
            setItem(found);
        }
    }, [barcode]);

    function handleDelete() {
        Alert.alert(
            'Delete Item',
            'Remove this item from your library?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        deleteItem(barcode);
                        router.back();
                    },
                },
            ]
        );
    }

    if (!item) {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.notFound}>Item not found.</Text>
            </SafeAreaView>
        );
    }

    let rawData = {};
    try { rawData = JSON.parse(item.raw_json || '{}'); } catch (_) { }
    const rawEntries = Object.entries(rawData).slice(0, 12);

    // Food-specific data (Open Food Facts)
    const isFood = item.source === 'Open Food Facts';
    const n = rawData.nutriments || {};
    const nutrients = [
        { label: 'Energy', value: n['energy-kcal_100g'] != null ? `${Math.round(n['energy-kcal_100g'])} kcal` : n['energy_100g'] != null ? `${Math.round(n['energy_100g'])} kJ` : null },
        { label: 'Fat', value: n['fat_100g'] != null ? `${n['fat_100g']} g` : null },
        { label: '  Saturated', value: n['saturated-fat_100g'] != null ? `${n['saturated-fat_100g']} g` : null },
        { label: 'Carbohydrates', value: n['carbohydrates_100g'] != null ? `${n['carbohydrates_100g']} g` : null },
        { label: '  Sugars', value: n['sugars_100g'] != null ? `${n['sugars_100g']} g` : null },
        { label: 'Fibre', value: n['fiber_100g'] != null ? `${n['fiber_100g']} g` : null },
        { label: 'Protein', value: n['proteins_100g'] != null ? `${n['proteins_100g']} g` : null },
        { label: 'Salt', value: n['salt_100g'] != null ? `${n['salt_100g']} g` : null },
    ].filter(r => r.value != null);
    const ingredients = rawData.ingredients_text || rawData.ingredients_text_en || '';
    const allergens = rawData.allergens_tags?.map(a => a.replace('en:', '')).join(', ') || '';

    // Book-specific data (Open Library)
    const isBook = item.source === 'Open Library';
    const bookAuthors = rawData.authors || [];
    const bookPublisher = rawData.publishers?.map(p => p.name || p).join(', ') || '';
    const bookDate = rawData.publish_date || '';
    const bookPages = rawData.number_of_pages || null;
    const bookSubjects = rawData.subjects?.slice(0, 6).map(s => s.name || s) || [];
    const bookEditionOf = rawData.title_record_count > 1 ? rawData.title : '';

    // Price data (UPC Item DB and Datakick)
    const lowestPrice = rawData._lowest_price ?? rawData.lowest_recorded_price ?? null;
    const highestPrice = rawData._highest_price ?? rawData.highest_recorded_price ?? null;
    const offers = rawData._offers ?? [];
    const datakickPrice = rawData.price ?? null;
    const hasPrice = lowestPrice != null || datakickPrice != null;
    const currency = offers?.[0]?.currency || 'USD';
    const fmt = (p) => p != null ? `${currency === 'USD' ? '$' : currency + ' '}${Number(p).toFixed(2)}` : null;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Header */}
            <View style={styles.topBar}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
                    <Text style={styles.deleteText}>🗑️</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Image */}
                <View style={styles.imageWrap}>
                    {item.image_url ? (
                        <Image source={{ uri: item.image_url }} style={styles.image} />
                    ) : (
                        <View style={styles.imagePlaceholder}>
                            <Text style={styles.placeholderIcon}>{categoryIcon(item)}</Text>
                        </View>
                    )}
                </View>

                {/* Name & Brand */}
                <Text style={styles.name}>{item.name || 'Unknown Item'}</Text>
                {!!item.brand && <Text style={styles.brand}>{item.brand}</Text>}

                {/* Source badge */}
                <StatusBadge cached={true} />

                {/* Chips row */}
                <View style={styles.chips}>
                    {!!item.category && (
                        <View style={styles.chip}>
                            <Text style={styles.chipText}>{item.category}</Text>
                        </View>
                    )}
                    <View style={[styles.chip, styles.chipBlue]}>
                        <Text style={styles.chipText}>🔍 Scanned {item.scan_count}×</Text>
                    </View>
                </View>

                {/* Price Card */}
                {hasPrice && (
                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>💰 Price</Text>

                        {/* Price range */}
                        {lowestPrice != null && (
                            <View style={styles.priceRangeRow}>
                                <View style={styles.priceBox}>
                                    <Text style={styles.priceBoxLabel}>Lowest</Text>
                                    <Text style={styles.priceBoxValue}>{fmt(lowestPrice)}</Text>
                                </View>
                                {highestPrice != null && highestPrice !== lowestPrice && (
                                    <View style={styles.priceBox}>
                                        <Text style={styles.priceBoxLabel}>Highest</Text>
                                        <Text style={styles.priceBoxValue}>{fmt(highestPrice)}</Text>
                                    </View>
                                )}
                            </View>
                        )}

                        {/* Datakick single price */}
                        {datakickPrice != null && lowestPrice == null && (
                            <Text style={styles.singlePrice}>{fmt(datakickPrice)}</Text>
                        )}

                        {/* Merchant offers */}
                        {offers.length > 0 && (
                            <View style={{ marginTop: 10 }}>
                                <Text style={styles.bookSectionTitle}>Merchants</Text>
                                {offers.map((o, i) => (
                                    <View key={i} style={styles.nutriRow}>
                                        <Text style={styles.nutriLabel} numberOfLines={1}>{o.merchant || o.domain}</Text>
                                        <Text style={styles.nutriValue}>
                                            {o.price ? fmt(o.price) : o.list_price ? fmt(o.list_price) : '—'}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                )}

                {/* Book Details */}
                {isBook && (
                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>📖 Book Details</Text>

                        {/* Authors */}
                        {bookAuthors.length > 0 && (
                            <View style={styles.bookSection}>
                                <Text style={styles.bookSectionTitle}>Author{bookAuthors.length > 1 ? 's' : ''}</Text>
                                {bookAuthors.map((a, i) => (
                                    <View key={i} style={styles.authorRow}>
                                        <Text style={styles.authorIcon}>✍️</Text>
                                        <Text style={styles.authorName}>{a.name}</Text>
                                    </View>
                                ))}
                            </View>
                        )}

                        {/* Publication info */}
                        {(!!bookPublisher || !!bookDate || !!bookPages) && (
                            <View style={styles.bookSection}>
                                <Text style={styles.bookSectionTitle}>Publication</Text>
                                {!!bookPublisher && (
                                    <View style={styles.nutriRow}>
                                        <Text style={styles.nutriLabel}>Publisher</Text>
                                        <Text style={styles.nutriValue}>{bookPublisher}</Text>
                                    </View>
                                )}
                                {!!bookDate && (
                                    <View style={styles.nutriRow}>
                                        <Text style={styles.nutriLabel}>Published</Text>
                                        <Text style={styles.nutriValue}>{bookDate}</Text>
                                    </View>
                                )}
                                {!!bookPages && (
                                    <View style={styles.nutriRow}>
                                        <Text style={styles.nutriLabel}>Pages</Text>
                                        <Text style={styles.nutriValue}>{bookPages}</Text>
                                    </View>
                                )}
                            </View>
                        )}

                        {/* Subjects / Genres */}
                        {bookSubjects.length > 0 && (
                            <View style={styles.bookSection}>
                                <Text style={styles.bookSectionTitle}>Subjects</Text>
                                <View style={styles.subjectWrap}>
                                    {bookSubjects.map((s, i) => (
                                        <View key={i} style={styles.subjectChip}>
                                            <Text style={styles.subjectText}>{s}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        )}
                    </View>
                )}

                {isFood && !!ingredients && (
                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>🧪 Ingredients</Text>
                        <Text style={styles.cardValue}>{ingredients}</Text>
                        {!!allergens && (
                            <View style={styles.allergenWrap}>
                                <Text style={styles.allergenLabel}>⚠️ Allergens: </Text>
                                <Text style={styles.allergenValue}>{allergens}</Text>
                            </View>
                        )}
                    </View>
                )}

                {/* Nutrition table */}
                {isFood && nutrients.length > 0 && (
                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>🥗 Nutrition (per 100g)</Text>
                        {nutrients.map(({ label, value }) => (
                            <View key={label} style={styles.nutriRow}>
                                <Text style={[
                                    styles.nutriLabel,
                                    label.startsWith('  ') && styles.nutriSubLabel,
                                ]}>{label.trim()}</Text>
                                <Text style={styles.nutriValue}>{value}</Text>
                            </View>
                        ))}
                    </View>
                )}

                {/* Info cards */}
                {!isFood && !!item.description && (
                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>Description</Text>
                        <Text style={styles.cardValue}>{item.description}</Text>
                    </View>
                )}

                <View style={styles.card}>
                    <Text style={styles.cardLabel}>Barcode</Text>
                    <Text style={styles.cardValue}>{item.barcode}</Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardLabel}>Data Source</Text>
                    <Text style={styles.cardValue}>{item.source}</Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardLabel}>First Scanned</Text>
                    <Text style={styles.cardValue}>
                        {new Date(item.first_scanned_at).toLocaleString()}
                    </Text>
                </View>

                {/* Raw data collapsible */}
                {rawEntries.length > 0 && (
                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>Raw Data</Text>
                        {rawEntries.map(([k, v]) => (
                            <View key={k} style={styles.rawRow}>
                                <Text style={styles.rawKey}>{k}: </Text>
                                <Text style={styles.rawVal} numberOfLines={2}>
                                    {typeof v === 'object' ? JSON.stringify(v).slice(0, 80) : String(v).slice(0, 80)}
                                </Text>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#080818' },
    notFound: { color: '#ff6666', textAlign: 'center', padding: 40, fontSize: 16 },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 4,
    },
    backBtn: { padding: 8 },
    backText: { color: '#a0b4ff', fontSize: 15, fontWeight: '600' },
    deleteBtn: { padding: 8 },
    deleteText: { fontSize: 20 },
    content: { padding: 20, paddingBottom: 48 },
    imageWrap: {
        alignSelf: 'center',
        width: 160,
        height: 160,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: '#16213e',
        marginBottom: 20,
    },
    image: { width: '100%', height: '100%', resizeMode: 'contain' },
    imagePlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    placeholderIcon: { fontSize: 56 },
    name: {
        color: '#e0e0ff',
        fontSize: 22,
        fontWeight: '800',
        textAlign: 'center',
        marginBottom: 4,
    },
    brand: {
        color: '#8888aa',
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 12,
    },
    chips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 20,
    },
    chip: {
        backgroundColor: '#1a1a3a',
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 5,
        borderWidth: 1,
        borderColor: '#2a2a5a',
    },
    chipBlue: { backgroundColor: '#0f3460', borderColor: '#3a5a9a' },
    chipText: { color: '#a0b4ff', fontSize: 12 },
    card: {
        backgroundColor: '#1a1a2e',
        borderRadius: 14,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#2a2a4a',
    },
    cardLabel: { color: '#5566aa', fontSize: 11, fontWeight: '700', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 },
    cardValue: { color: '#c0c0e0', fontSize: 14, lineHeight: 22 },
    rawRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 4 },
    rawKey: { color: '#5566aa', fontSize: 12, fontWeight: '600' },
    rawVal: { color: '#8888aa', fontSize: 12, flex: 1 },
    nutriRow: {
        flexDirection: 'row', justifyContent: 'space-between',
        paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#1e1e3a',
    },
    nutriLabel: { color: '#c0c0e0', fontSize: 13 },
    nutriSubLabel: { color: '#8888aa', fontSize: 12, paddingLeft: 10 },
    nutriValue: { color: '#a0b4ff', fontSize: 13, fontWeight: '600' },
    allergenWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
    allergenLabel: { color: '#ffaa55', fontSize: 12, fontWeight: '700' },
    allergenValue: { color: '#cc8844', fontSize: 12, flex: 1 },
    bookSection: { marginTop: 12 },
    bookSectionTitle: { color: '#5566aa', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 6 },
    authorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
    authorIcon: { fontSize: 14, marginRight: 8 },
    authorName: { color: '#e0e0ff', fontSize: 14, fontWeight: '600', flex: 1 },
    subjectWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    subjectChip: {
        backgroundColor: '#0f2040', borderRadius: 12,
        paddingHorizontal: 10, paddingVertical: 4,
        borderWidth: 1, borderColor: '#1a3a6a',
    },
    subjectText: { color: '#6699cc', fontSize: 11 },
    priceRangeRow: { flexDirection: 'row', gap: 12, marginTop: 4, marginBottom: 4 },
    priceBox: {
        flex: 1, backgroundColor: '#0a1a10', borderRadius: 12,
        padding: 12, alignItems: 'center',
        borderWidth: 1, borderColor: '#1a3a1a',
    },
    priceBoxLabel: { color: '#4a8a4a', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
    priceBoxValue: { color: '#44dd88', fontSize: 20, fontWeight: '800' },
    singlePrice: { color: '#44dd88', fontSize: 24, fontWeight: '800', textAlign: 'center', marginVertical: 8 },

});
