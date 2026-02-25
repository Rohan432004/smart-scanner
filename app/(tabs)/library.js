import React, { useState, useCallback } from 'react';
import {
    View, Text, StyleSheet, FlatList,
    SafeAreaView, StatusBar, TouchableOpacity, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getAllItems } from '../../lib/db';
import ItemCard from '../../components/ItemCard';

export default function LibraryScreen() {
    const [items, setItems] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadItems = useCallback(() => {
        const all = getAllItems();
        setItems(all);
    }, []);

    // Reload every time this tab is focused
    useFocusEffect(
        useCallback(() => {
            loadItems();
        }, [loadItems])
    );

    function onRefresh() {
        setRefreshing(true);
        loadItems();
        setRefreshing(false);
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Items</Text>
                <Text style={styles.headerSub}>{items.length} item{items.length !== 1 ? 's' : ''} stored</Text>
            </View>

            {items.length === 0 ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyIcon}>📭</Text>
                    <Text style={styles.emptyTitle}>No items yet</Text>
                    <Text style={styles.emptySub}>Scan a barcode on the Scanner tab to get started</Text>
                </View>
            ) : (
                <FlatList
                    data={items}
                    keyExtractor={(item) => item.barcode}
                    renderItem={({ item }) => <ItemCard item={item} />}
                    contentContainerStyle={{ paddingTop: 8, paddingBottom: 32 }}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor="#a0b4ff"
                        />
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#080818' },
    header: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 16 },
    headerTitle: { color: '#e0e0ff', fontSize: 26, fontWeight: '800', letterSpacing: 1 },
    headerSub: { color: '#5566aa', fontSize: 13, marginTop: 2 },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
    emptyIcon: { fontSize: 64, marginBottom: 16 },
    emptyTitle: { color: '#e0e0ff', fontSize: 20, fontWeight: '700', marginBottom: 8 },
    emptySub: { color: '#5566aa', fontSize: 14, textAlign: 'center', lineHeight: 22 },
});
