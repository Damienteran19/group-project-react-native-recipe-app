import React from 'react'
import {View, Text, StyleSheet, ViewStyle, Pressable, TouchableOpacity} from 'react-native'
import { Recipe } from '../data/recipeAppTypes'
import { useThemeContext } from '../contexts/themeContext'
import { useGroceryContext } from '../contexts/groceryContext'
import { MaterialCommunityIcons } from '@expo/vector-icons'

type Props = {
    recipe: Recipe
    onPress?: () => void
    style?: ViewStyle
}

export default function RecipeCard({recipe, onPress, style}:Props) {
    const {theme} = useThemeContext()
    const { addRecipeToGroceryList, removeRecipeFromGroceryList, isRecipeInGroceryList } = useGroceryContext()
    const styles = getStyles(theme);

    const ingredients: string[] = JSON.parse((recipe as any).ingredients ?? '[]');
    const ingredientCount = ingredients.length
    const inGroceryList = isRecipeInGroceryList(recipe.id!)

    const handleGroceryToggle = async () => {
        if (inGroceryList) {
            await removeRecipeFromGroceryList(recipe.id!)
        } else {
            await addRecipeToGroceryList(recipe)
        }
    }

    return(
        <View style={[styles.card, style]}>
            <Pressable 
                onPress={onPress}
                style={({pressed}) => [styles.pressable, pressed && styles.pressed]}
            >
            <View style={styles.content}>
                <View style={styles.textBlock}>
                    <Text style={styles.title}>
                        {recipe.name}
                    </Text>
                    <Text style={styles.subtitle}>
                        {ingredientCount + ' ingredients'}
                    </Text>
                </View>
                <TouchableOpacity onPress={handleGroceryToggle} style={styles.groceryButton}>
                    <MaterialCommunityIcons
                        name={inGroceryList ? 'cart-check' : 'cart-plus'}
                        size={24}
                        color={inGroceryList ? '#4CAF50' : theme.icon.mutedColor}
                    />
                </TouchableOpacity>
                <Text style={styles.icon}>
                    {'>'}
                </Text>
            </View>
            </Pressable>
        </View>
    )

}


const getStyles = (theme) => {
  
  return (
  StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: 8,
    backgroundColor: theme.card.backgroundColor,
    // Android elevation
    elevation: 2,
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 1.5,
  },
  pressable: {
    borderRadius: 8,
  },
  pressed: {
    opacity: 1,
  },
  content: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  textBlock: {
    flex: 1,
    flexDirection: 'column',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.label.color,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: theme.subTitle.color,
  },
  icon: {
    marginLeft: 12,
    color: theme.mutedColor,
    fontSize: 20,
  },
  groceryButton: {
    padding: 8,
    marginLeft: 8,
  },
}));
}