import {View, Text, StyleSheet, ScrollView, TouchableOpacity} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useRecipeContext } from '../../../contexts/recipeContext';
import { Ingredient } from '../../../data/recipeAppTypes';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useThemeContext } from '../../../contexts/themeContext';

// Template-literal usage: `${rightAlign(value, width)}`
function rightAlign(value: unknown, width: number, padChar = ' '): string {
  let result = String(value ?? '').padStart(width, padChar);
  return result;
}


export default function DetailsPage() {
  const { 'id': id } = useLocalSearchParams()
  const { theme, toggleMode } = useThemeContext()
	const styles = getStyles(theme);
  
  const router = useRouter()
  const { recipes, setRecipes, addRecipe, updateRecipe, deleteRecipe } = useRecipeContext() 
  
  const recipeId = Number(id ?? -1)
  const recipe = Number.isInteger(recipeId) 
                && recipeId > 0 
                && recipes.find(x => x.id === recipeId) 
                ? recipes.find(x => x.id === recipeId) : undefined

  if (!recipe) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Recipe not found</Text>
        <Text style={styles.link} onPress={() => router.back()}>
          Go back
        </Text>
      </View>
    )
  }        

   // parse packed ingredients string into array of Ingredient objects
  // '[{"name":"bread slices","quantity":2,"uom":"slices"},{"name":"cheddar cheese","quantity":2,"uom":"slices"},{"name":"butter","quantity":1,"uom":"tbsp"}]'
  let rawIngredients: any = (recipe as any).ingredients ?? '[]';
  let ingredients: Ingredient[] = []; 

  let parsedArray: any[] = [];
  parsedArray = JSON.parse(rawIngredients);

  ingredients = parsedArray.map((item) => {
        return {
          name: item.name,
          quantity: item?.quantity,
          uom: item?.uom,
        };
  });

  // parse instructions string into array of strings
  // '["Heat a skillet over medium heat.","Butter one side of each bread slice.","Place one slice, buttered side down, on the skillet.","Add cheddar cheese on top.","Cover with the second bread slice, buttered side up.","Cook until golden brown, then flip and cook the other side until cheese melts.","Serve hot."]'
  const rawInstructions = (recipe as any).instructions ?? '[]';

  let instructions: string[] = [];
  instructions = JSON.parse(rawInstructions);


        return (
          <ScrollView contentContainerStyle={styles.container}>
          <Stack.Screen
                options={{
                title: recipe.name,
                headerLeft: () => (
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton} accessibilityLabel="Back">
                        <MaterialCommunityIcons name="arrow-left" size={24} color="#FFFFFF" />
                </TouchableOpacity>
                ),

                headerRight: () => (
                <TouchableOpacity
                onPress={() => {
                        // create a new recipe object and call updateRecipe so state changes and UI re-renders
                        const updated = { ...recipe, isFavorite: !recipe.isFavorite };

                        updateRecipe(recipeId, updated);
                }}
                style={styles.favoriteButton}
                >
                <MaterialCommunityIcons
                        name="heart"
                        style={recipe.isFavorite ? styles.favorite : styles.notFavorite}
                />
                </TouchableOpacity>
          ),  

                }}
          />                        

      <Text style={styles.heading}>Ingredients</Text>
      {ingredients?.map((ing, i) => {
        // combine quantity and uom, then right-align that column
        const qtyUom = `${ing.quantity ?? ''} ${ing.uom ?? ''}`.trim();
        const COLUMN_WIDTH = 20; // adjust width to taste
        const alignedQtyUom = rightAlign(qtyUom, COLUMN_WIDTH, ' ');
        return (
          <Text key={i} style={styles.item}>
            {`${alignedQtyUom}  ${ing.name ?? ''}`}
          </Text>
        );
      })}

      <Text style={styles.heading}>Instructions</Text>
      {instructions?.map((step, i) => (
        <Text key={i} style={styles.item}>{i + 1}. {step}</Text>
      ))}

        </ScrollView>
        );
}

const getStyles = (theme: any) => {
  
  return (
  StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: theme.container.backgroundColor,
    flexGrow: 1
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  notFound: {
    fontSize: 18,
    color: theme.text.color,
    marginBottom: 12,
  },
  link: {
    color: '#007AFF',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 12,
  },
  heading: {
    marginTop: 12,
    fontSize: 22,
    fontWeight: '600',
    color: theme.label.color,
    marginBottom: 6,
  },
  item: {
    fontSize: 16,
    color: theme.text.color,
    marginBottom: 4,
    lineHeight: 30,
  },
  topBar: {
    width: '100%',
    paddingBottom: 8,
  },
  backButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  favoriteButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    alignSelf: 'flex-end',
  },
  favorite:{
    color: 'red',
    fontSize: 24,
  },
  notFavorite:{
    color: '#FFFFFF',
    fontSize: 24,
  }
}));
}
