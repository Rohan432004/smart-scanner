// Fetches item info from multiple public APIs
// Tries Open Food Facts → Open Library → UPC Item DB → Open Beauty Facts → Datakick

async function fetchFromOpenFoodFacts(barcode) {
    try {
        const res = await fetch(
            `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`
        );
        const data = await res.json();
        if (data.status === 1 && data.product) {
            const p = data.product;
            return {
                barcode,
                name: p.product_name || p.product_name_en || '',
                brand: p.brands || '',
                description: p.ingredients_text || p.generic_name || '',
                image_url: p.image_front_url || p.image_url || '',
                category: p.categories || '',
                source: 'Open Food Facts',
                raw: p,
            };
        }
    } catch (e) {
        console.log('OpenFoodFacts error:', e.message);
    }
    return null;
}

async function fetchFromOpenLibrary(barcode) {
    try {
        const res = await fetch(
            `https://openlibrary.org/api/books?bibkeys=ISBN:${barcode}&format=json&jscmd=data`
        );
        const data = await res.json();
        const key = `ISBN:${barcode}`;
        if (data[key]) {
            const book = data[key];
            const authors = book.authors ? book.authors.map(a => a.name).join(', ') : '';
            const subjects = book.subjects ? book.subjects.slice(0, 3).map(s => s.name || s).join(', ') : '';
            const coverId = book.cover ? (book.cover.large || book.cover.medium || book.cover.small) : '';
            return {
                barcode,
                name: book.title || '',
                brand: authors,
                description: book.notes?.value || book.excerpts?.[0]?.text || '',
                image_url: coverId || `https://covers.openlibrary.org/b/isbn/${barcode}-L.jpg`,
                category: subjects || 'Book',
                source: 'Open Library',
                raw: book,
            };
        }
    } catch (e) {
        console.log('OpenLibrary error:', e.message);
    }
    return null;
}

async function fetchFromUPCItemDB(barcode) {
    try {
        const res = await fetch(`https://api.upcitemdb.com/prod/trial/lookup?upc=${barcode}`);
        const data = await res.json();
        if (data.code === 'OK' && data.items && data.items.length > 0) {
            const item = data.items[0];
            return {
                barcode,
                name: item.title || '',
                brand: item.brand || '',
                description: item.description || '',
                image_url: item.images?.[0] || '',
                category: item.category || '',
                source: 'UPC Item DB',
                raw: {
                    ...item,
                    _lowest_price: item.lowest_recorded_price,
                    _highest_price: item.highest_recorded_price,
                    _offers: (item.offers || []).slice(0, 3),
                },
            };
        }
    } catch (e) {
        console.log('UPCItemDB error:', e.message);
    }
    return null;
}

// ── Cosmetics ────────────────────────────────────────────────────────────────
// Open Beauty Facts: free, no API key, covers skincare / makeup / haircare
async function fetchFromOpenBeautyFacts(barcode) {
    try {
        const res = await fetch(
            `https://world.openbeautyfacts.org/api/v0/product/${barcode}.json`
        );
        const data = await res.json();
        if (data.status === 1 && data.product) {
            const p = data.product;
            return {
                barcode,
                name: p.product_name || p.product_name_en || '',
                brand: p.brands || '',
                description: p.ingredients_text || p.generic_name || '',
                image_url: p.image_front_url || p.image_url || '',
                category: p.categories || 'Cosmetics',
                source: 'Open Beauty Facts',
                raw: p,
            };
        }
    } catch (e) {
        console.log('OpenBeautyFacts error:', e.message);
    }
    return null;
}

// ── Electronics / General Products ──────────────────────────────────────────
// Datakick: free, no API key, strong on electronics and household products
async function fetchFromDatakick(barcode) {
    try {
        const res = await fetch(`https://www.datakick.org/api/items/${barcode}`);
        if (res.ok) {
            const item = await res.json();
            // Datakick returns an object directly (not wrapped in an array)
            if (item && item.name) {
                return {
                    barcode,
                    name: item.name || '',
                    brand: item.brand_name || '',
                    description: item.description || item.ingredients || '',
                    image_url: item.images?.[0]?.url || '',
                    category: item.category || 'Electronics',
                    source: 'Datakick',
                    raw: item,
                };
            }
        }
    } catch (e) {
        console.log('Datakick error:', e.message);
    }
    return null;
}

// ── Price lookup (runs for every item regardless of primary source) ──────────
async function fetchPriceFromUPCItemDB(barcode) {
    try {
        const res = await fetch(`https://api.upcitemdb.com/prod/trial/lookup?upc=${barcode}`);
        const data = await res.json();
        if (data.code === 'OK' && data.items && data.items.length > 0) {
            const item = data.items[0];
            const lowest = item.lowest_recorded_price;
            const highest = item.highest_recorded_price;
            const offers = (item.offers || []).slice(0, 3);
            if (lowest != null || offers.length > 0) {
                return { lowest, highest, offers };
            }
        }
    } catch (e) {
        console.log('Price lookup error:', e.message);
    }
    return null;
}

export async function fetchItemInfo(barcode) {
    // Try all sources in order, return first successful result
    const result =
        (await fetchFromOpenFoodFacts(barcode)) ||
        (await fetchFromOpenLibrary(barcode)) ||
        (await fetchFromUPCItemDB(barcode)) ||
        (await fetchFromOpenBeautyFacts(barcode)) ||
        (await fetchFromDatakick(barcode));

    if (result) {
        // Enrich with price data if not already from UPC Item DB
        if (result.source !== 'UPC Item DB') {
            const price = await fetchPriceFromUPCItemDB(barcode);
            if (price) {
                result.raw._lowest_price = price.lowest;
                result.raw._highest_price = price.highest;
                result.raw._offers = price.offers;
            }
        }
        return result;
    }

    // Return a stub if nothing found
    return {
        barcode,
        name: `Unknown Item (${barcode})`,
        brand: '',
        description: 'No information found for this item.',
        image_url: '',
        category: '',
        source: 'Not Found',
        raw: {},
    };
}
