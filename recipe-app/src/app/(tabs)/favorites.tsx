import { StatusBar } from 'expo-status-bar';
import {useEffect} from 'react';
import { StyleSheet, Text, View } from 'react-native';
import RecipeList from '../../components/RecipeList';
import AddFab from '../../components/AddFab';
import { useSQLiteContext} from 'expo-sqlite';
import { Recipe} from '../../data/recipeAppTypes';
import { useRecipeContext } from '../../contexts/recipeContext';
import { Tabs } from 'expo-router';
import { useThemeContext } from '../../contexts/themeContext';


export default function FavoriteScreen() {

  const db = useSQLiteContext();
  const {recipes, setRecipes} = useRecipeContext();
  const {theme} = useThemeContext();
  const styles = getStyles(theme);




  return (
    <>
    <Tabs.Screen options={{title: 'Favorites'}} />
    <View style={styles.container}>
      <RecipeList recipes={recipes.filter(recipe => recipe.isFavorite == true)} />
      <StatusBar style="auto" />
    </View>
    </>
  );
}

const getStyles = (theme) => {
  
  return (
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.container.backgroundColor,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));}
