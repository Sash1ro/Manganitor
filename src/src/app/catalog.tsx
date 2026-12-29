import { FlatList, StyleSheet, View } from "react-native";
import Card from "@/components/card";
import CardHeader from "@/components/cardHeader";
import CatalogItem from "@/components/catalogItem";
import EmptyState from "@/components/emptyState";
import ScreenHeader from "@/components/screenHeader";
import SearchBar from "@/components/searchBar";
import { useCatalog } from "@/hooks/useCatalog";
import { useThemeColors } from "@/hooks/useThemeColors";
import { spacing } from "@/theme/tokens";

export default function CatalogScreen() {
  const colors = useThemeColors();
  const {
    isLoaded,
    results,
    seriesCount,
    volumeCount,
    query,
    setQuery,
    openVolume,
  } = useCatalog();

  return (
    <View style={[styles.root, { backgroundColor: colors.bg2 }]}>
      <ScreenHeader title="Catalog" />
      <View style={styles.container}>
        <Card style={styles.card}>
          <CardHeader
            title={
              isLoaded ? `${seriesCount} series, ${volumeCount} volumes` : ""
            }
            icon="library-outline"
          >
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder="Search a series"
            />
          </CardHeader>

          <FlatList
            data={results}
            keyExtractor={(s) => s.name}
            renderItem={({ item }) => (
              <CatalogItem series={item} onOpen={openVolume} />
            )}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            ListEmptyComponent={
              isLoaded ? (
                <EmptyState
                  text={
                    query.trim()
                      ? `No results for "${query.trim()}"`
                      : "The catalog is empty"
                  }
                />
              ) : null
            }
          />
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1, alignItems: "center", paddingVertical: spacing.xxl },
  card: { flex: 1 },
  list: { flex: 1, width: "100%" },
  listContent: { gap: spacing.md, paddingBottom: spacing.xl },
});
