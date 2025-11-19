import { StatusBar } from 'expo-status-bar';
import {useEffect, useState} from 'react';
import { StyleSheet, Text, View } from 'react-native';
import RecipeList from '../../../components/RecipeList';
import AddFab from '../../../components/AddFab';
import { useSQLiteContext} from 'expo-sqlite';
import { Recipe} from '../../../data/recipeAppTypes';
import { useRecipeContext } from '../../../contexts/recipeContext';
import { Tabs } from 'expo-router';
import { useThemeContext } from '../../../contexts/themeContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const {recipes, setRecipes} = useRecipeContext();
  const {theme} = useThemeContext();
  const styles = getStyles(theme);
  const [sortState, setSortState] = useState('original');
  const [originalOrder, setOriginalOrder] = useState<Recipe[]>([]);

  useEffect(() => {
    if (recipes.length > 0 && originalOrder.length === 0) {
      setOriginalOrder([...recipes]);
    }
  }, [recipes]);

  const sortRecipes = () => {
    if (sortState === 'original') {
      const sorted = [...recipes].sort((a, b) => a.name.localeCompare(b.name));
      setRecipes(sorted);
      setSortState('ascending');
    } else if (sortState === 'ascending') {
      const sorted = [...recipes].sort((a, b) => b.name.localeCompare(a.name));
      setRecipes(sorted);
      setSortState('descending');
    } else {
      setRecipes([...originalOrder]);
      setSortState('original');
    }
  };

  const getIconName = () => {
    if (sortState === 'original') return 'sort-alpha-down';
    if (sortState === 'ascending') return 'sort-alpha-up';
    return 'sort';
  };
  const getIconStyle = () => {
    if (sortState === 'descending') {
      return { marginRight: 15, transform: [{ scaleY: -1 }] };  // Flip vertically
    }
    return { marginRight: 15 };
  };

  return (
    <>
      <Tabs.Screen 
        options={{
          title: 'Home',
          headerRight: () => (
            <FontAwesome5 
              name={getIconName()}
              size={24}
              color="#fff"
              onPress={sortRecipes}
              style={{marginRight: 15}}
            />
          )
        }} 
      />
      <View style={styles.container}>
        <RecipeList recipes={recipes} />
        <StatusBar style="auto" />
        <AddFab />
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
