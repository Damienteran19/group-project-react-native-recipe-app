import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import RecipeList from '../../components/RecipeList';
import AddFab from '../../components/AddFab';
import { useSQLiteContext } from 'expo-sqlite';
import { Recipe } from '../../data/recipeAppTypes';
import { useRecipeContext } from '../../contexts/recipeContext';
import { Tabs } from 'expo-router';
import { useThemeContext } from '../../contexts/themeContext';

export default function FavoriteScreen() {
  const db = useSQLiteContext();
  const { recipes } = useRecipeContext();
  const { theme } = useThemeContext();
  const styles = getStyles(theme);

  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([]);

  // Get only favorite recipes
  const favoriteRecipes = recipes.filter(recipe => recipe.isFavorite === true);
  
  // Get unique categories from favorite recipes
  const categories = ['All', ...Array.from(new Set(favoriteRecipes.map(recipe => recipe.category || 'Dinner')))];

  // Simple search function for favorites
  const filterRecipes = () => {
    let filtered = favoriteRecipes;

    // Filter by category
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(recipe => (recipe.category || 'Dinner') === selectedCategory);
    }

    // Filter by search text
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      filtered = filtered.filter(recipe => {
        // Search in recipe name
        const nameMatch = recipe.name.toLowerCase().includes(searchLower);
        
        // Search in ingredients
        const ingredients = JSON.parse(recipe.ingredients || '[]');
        const ingredientMatch = ingredients.some((ingredient: any) => 
          ingredient.name.toLowerCase().includes(searchLower)
        );
        
        return nameMatch || ingredientMatch;
      });
    }

    setFilteredRecipes(filtered);
  };

  useEffect(() => {
    filterRecipes();
  }, [recipes, searchText, selectedCategory]);

  return (
    <>
      <Tabs.Screen options={{ title: 'Favorites' }} />
      <View style={styles.container}>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search favorite recipes..."
            value={searchText}
            onChangeText={setSearchText}
            clearButtonMode="always"
          />
        </View>

        <View style={styles.categoryContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryButton,
                  selectedCategory === category && styles.selectedCategoryButton
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category && styles.selectedCategoryText
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <RecipeList recipes={filteredRecipes} />
        <StatusBar style="auto" />
      </View>
    </>
  );
}

const getStyles = (theme) => {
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
    categoryContainer: {
      paddingHorizontal: 16,
      paddingBottom: 8,
    },
    categoryScroll: {
      flexGrow: 0,
    },
    categoryButton: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      marginRight: 8,
      borderRadius: 20,
      backgroundColor: theme.card.backgroundColor,
      borderWidth: 1,
      borderColor: theme.card.borderColor,
    },
    selectedCategoryButton: {
      backgroundColor: theme.button.backgroundColor,
    },
    categoryText: {
      fontSize: 14,
      color: theme.text.color,
    },
    selectedCategoryText: {
      color: theme.button.textColor,
      fontWeight: '600',
    },
  });
};
