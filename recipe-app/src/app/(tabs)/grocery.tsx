import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, Alert, TextInput } from 'react-native';
import { useGroceryContext } from '../../contexts/groceryContext';
import { GroceryItem } from '../../data/recipeAppTypes';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useThemeContext } from '../../contexts/themeContext';
import { Tabs } from 'expo-router';

export default function GroceryScreen() {
  const { groceryItems, toggleGroceryItemChecked, removeRecipeFromGroceryList } = useGroceryContext();
  const { theme } = useThemeContext();
  const styles = getStyles(theme);
  
  const [searchText, setSearchText] = useState('');
  const [filteredItems, setFilteredItems] = useState<GroceryItem[]>([]);

  // Filter grocery items based on search text
  const filterItems = () => {
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      const filtered = groceryItems.filter(item => {
        const ingredientMatch = item.ingredientName.toLowerCase().includes(searchLower);
        const recipeMatch = item.recipeName.toLowerCase().includes(searchLower);
        return ingredientMatch || recipeMatch;
      });
      setFilteredItems(filtered);
    } else {
      setFilteredItems(groceryItems);
    }
  };

  useEffect(() => {
    filterItems();
  }, [groceryItems, searchText]);

  // Group grocery items by recipe
  const groupedItems = filteredItems.reduce((acc, item) => {
    if (!acc[item.recipeId]) {
      acc[item.recipeId] = {
        recipeName: item.recipeName,
        items: []
      };
    }
    acc[item.recipeId].items.push(item);
    return acc;
  }, {} as Record<number, { recipeName: string; items: GroceryItem[] }>);

  const handleRemoveRecipe = (recipeId: number, recipeName: string) => {
    Alert.alert(
      'Remove Recipe',
      `Remove all ingredients from "${recipeName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => removeRecipeFromGroceryList(recipeId) }
      ]
    );
  };

  const renderGroceryItem = ({ item }: { item: GroceryItem }) => (
    <TouchableOpacity
      style={styles.itemRow}
      onPress={() => toggleGroceryItemChecked(item.id!)}
    >
      <MaterialCommunityIcons
        name={item.isChecked ? 'checkbox-marked' : 'checkbox-blank-outline'}
        size={24}
        color={item.isChecked ? '#4CAF50' : theme.icon.mutedColor}
      />
      <Text style={[styles.itemText, item.isChecked && styles.checkedText]}>
        {item.quantity && item.uom ? `${item.quantity} ${item.uom} ` : ''}{item.ingredientName}
      </Text>
    </TouchableOpacity>
  );

  const renderRecipeSection = (recipeId: string) => {
    const recipe = groupedItems[parseInt(recipeId)];
    return (
      <View key={recipeId} style={styles.recipeSection}>
        <View style={styles.recipeHeader}>
          <Text style={styles.recipeName}>{recipe.recipeName}</Text>
          <TouchableOpacity
            onPress={() => handleRemoveRecipe(parseInt(recipeId), recipe.recipeName)}
          >
            <MaterialCommunityIcons name="delete" size={24} color={styles.delete.color} />
          </TouchableOpacity>
        </View>
        <FlatList
          data={recipe.items}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderGroceryItem}
          nestedScrollEnabled
        />
      </View>
    );
  };

  return (
    <>
      <Tabs.Screen options={{ title: 'Grocery List' }} />
      <View style={styles.container}>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search grocery items or recipes..."
            value={searchText}
            onChangeText={setSearchText}
            clearButtonMode="always"
          />
        </View>
        
        {Object.keys(groupedItems).length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="cart-outline" size={64} color={theme.icon.mutedColor} />
            <Text style={styles.emptyText}>
              {searchText.trim() ? 'No items found' : 'No items in grocery list'}
            </Text>
            <Text style={styles.emptySubText}>
              {searchText.trim() ? 'Try a different search term' : 'Add recipes to see their ingredients here'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={Object.keys(groupedItems)}
            keyExtractor={(item) => item}
            renderItem={({ item }) => renderRecipeSection(item)}
            contentContainerStyle={styles.listContent}
          />
        )}
        <StatusBar style="auto" />
      </View>
    </>
  );
}

const getStyles = (theme: any) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.container.backgroundColor,
    },
    searchContainer: {
      padding: 16,
      paddingBottom: 8,
    },
    searchInput: {
      height: 40,
      borderColor: theme.input.borderColor,
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 12,
      backgroundColor: theme.input.backgroundColor,
      color: theme.input.color,
    },
    listContent: {
      padding: 16,
    },
    emptyContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
    },
    emptyText: {
      fontSize: 20,
      fontWeight: '600',
      color: theme.text.color,
      marginTop: 16,
      marginBottom: 8,
    },
    emptySubText: {
      fontSize: 16,
      color: theme.subTitle.color,
      textAlign: 'center',
    },
    recipeSection: {
      marginBottom: 24,
    },
    recipeHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingBottom: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.divider.backgroundColor,
      marginBottom: 12,
    },
    recipeName: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.label.color,
    },
    delete: {
      color: theme.delete.color,
    },
    itemRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 4,
    },
    itemText: {
      fontSize: 16,
      color: theme.text.color,
      marginLeft: 12,
      flex: 1,
    },
    checkedText: {
      textDecorationLine: 'line-through',
      color: theme.subTitle.color,
    },
  });
};