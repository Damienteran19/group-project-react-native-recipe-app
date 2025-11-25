import React, {useState, useCallback, useEffect} from 'react'
import {
	View,
	Text,
	TextInput,
	StyleSheet,
	TouchableOpacity,
	FlatList,
	Alert,
    Keyboard,
    ScrollView
} from 'react-native'
import { useRouter, Stack } from 'expo-router'
import { useRecipeContext } from '../../../contexts/recipeContext'
import type { Ingredient } from '../../../data/recipeAppTypes'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useThemeContext} from '../../../contexts/themeContext'
import { Recipe} from '../../../data/recipeAppTypes';


export default function AddRecipe() {
	const router = useRouter()
	const { addRecipe } = useRecipeContext()
	const { theme } = useThemeContext()
    const styles = getStyles(theme);

    const [recipeName, setRecipeName] = useState<string>('')
    const [selectedCategory, setSelectedCategory] = useState<string>('Dinner')

	const [ingredientName, setIngredientName] = useState<string>('')
	const [ingredientQuantity, setIngredientQuantity] = useState<string>('')
	const [ingredientUnit, setIngredientUnit] = useState<string>('')

	const [instructionText, setInstructionText] = useState<string>('')

	const [ingredients, setIngredients] = useState<Ingredient[]>([])
	const [instructions, setInstructions] = useState<string[]>([])

    // Available categories
    const categories = ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Appetizer'];

	function addIngredient() {
		const name = ingredientName.trim()
		const qty = ingredientQuantity.trim()
		const uom = ingredientUnit.trim()

 		if (!name || !qty) {
			Alert.alert('','Please fill in ingredient name and quantity')
			return
		}   
        
		const parsed = Number(qty)
		if (Number.isNaN(parsed)) {
			Alert.alert('','Please enter a valid number for quantity')
		}        

		setIngredients(prev => [...prev, { name, quantity: qty, uom }])
		setIngredientName('')
		setIngredientQuantity('')
		setIngredientUnit('')
		Keyboard.dismiss()

	}

	function removeIngredient(index: number) {
        setIngredients(prev => prev.filter((_, i) => i !== index))
	}

	function addInstruction() {
		const text = instructionText.trim()
		if (!text) {
			Alert.alert('','Please enter an instruction step.')
			return
		}
		setInstructions(prev => [...prev, text])
		setInstructionText('')
		Keyboard.dismiss()
	}

	function removeInstruction(index: number) {
        setInstructions(prev => prev.filter((_, i) => i !== index))
	}

	async function saveRecipe() {
		if (!recipeName.trim()) {
			Alert.alert('','Please enter a recipe name.')
			return
		}
		if (ingredients.length === 0) {
			Alert.alert('','Please add at least one ingredient.')
			return
		}
		if (instructions.length === 0) {
			Alert.alert('','Please add at least one instruction.')
			return
		}

		try {
			await addRecipe({
				name: recipeName.trim(),
				category: selectedCategory,
				ingredients: JSON.stringify(ingredients),
				instructions: JSON.stringify(instructions),
				isFavorite: false,
			})

			router.back()
		} catch (err) {
			console.error('[AddRecipe] save failed', err)
			Alert.alert('','Failed to save recipe')
		}

	}

	const renderHeader = useCallback(() => (
		<View>
            <Text style={styles.sectionTitle}>Recipe Name</Text>
            <TextInput
                value={recipeName}
                onChangeText={setRecipeName}
                placeholder="e.g., Spicy Chicken Stir-fry"
                style={styles.input}
            />
            
            <Text style={styles.sectionTitle}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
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
            
            <Text style={styles.sectionTitle}>Ingredients</Text>
            <View style={styles.divider} />

            <View style={styles.inputRow}>
				<TextInput
					value={ingredientName}
					onChangeText={setIngredientName}
					placeholder="Ingredient Name"
					style={[styles.input, { flex: 2 }]}
				/>
				<TextInput
					value={ingredientQuantity}
					onChangeText={setIngredientQuantity}
					placeholder="Qty"
					keyboardType="numeric"
					style={[styles.input, { width: 50 }]}
				/>
				<TextInput
					value={ingredientUnit}
					onChangeText={setIngredientUnit}
					placeholder="Unit"
					style={[styles.input, { width: 80 }]}
				/>
				<TouchableOpacity onPress={addIngredient} style={styles.button}>
					<Text style={styles.buttonText}>＋</Text>
				</TouchableOpacity>
			</View>

			{ingredients.length === 0 ? (
				<Text style={styles.emptyList}>No ingredients added yet.</Text>
			) : (
				<FlatList
					data={ingredients}
					keyExtractor={(_, i) => String(i)}
					nestedScrollEnabled
					renderItem={({ item, index }) => (
						<View style={styles.card}>
							<Text>
								{item.quantity ? item.quantity : ''}{item.uom ? ` ${item.uom}` : ''} {item.name}
							</Text>
							<TouchableOpacity onPress={() => removeIngredient(index)}>
								<MaterialCommunityIcons name="delete" size={24} color={styles.delete.color}  />
							</TouchableOpacity>
						</View>
					)}
				/>
			)}
			<Text style={styles.sectionTitle}>Instructions</Text>
			<View style={styles.divider} />

			<View style={styles.inputRow}>
				<TextInput
					value={instructionText}
					onChangeText={setInstructionText}
					placeholder="Instruction Step"
					style={[styles.input, {flex: 1}]}
					multiline
				/>
				<TouchableOpacity onPress={addInstruction} style={styles.button}>
					<Text style={styles.buttonText}>＋</Text>
				</TouchableOpacity>
			</View>

			{instructions.length === 0 ? (
				<Text style={styles.emptyList}>No instructions added yet.</Text>
			) : (
				<FlatList
					data={instructions}
					keyExtractor={(_, i) => String(i)}
					nestedScrollEnabled
					renderItem={({ item, index }) => (
						<View style={styles.card}>
							<Text>{index + 1}. {item}</Text>
							<TouchableOpacity onPress={() => removeInstruction(index)}>
								<MaterialCommunityIcons name="delete" size={24} color={styles.delete.color} />
							</TouchableOpacity>
						</View>
					)}
				/>
			)}

            <TouchableOpacity onPress={saveRecipe} style={styles.button}>
                <Text style={styles.buttonText}>Save Recipe</Text>
            </TouchableOpacity>

		</View>
	), [
		recipeName,
		ingredientName,
		ingredientQuantity,
		ingredientUnit,
		ingredients,
		instructionText,
		instructions,
	])

	return (
        <>
        <Stack.Screen options={{ title: 'Add New Recipe' }} />
		<FlatList
			data={[0]}
			renderItem={() => null}
			ListHeaderComponent={renderHeader}
			contentContainerStyle={styles.container}
			nestedScrollEnabled
		/>
        </>
	)
}


const getStyles = (theme) => {
    return(
        StyleSheet.create({
            container: {
                padding: 16,
                backgroundColor: theme.container.backgroundColor,
                flexGrow: 1,
            },
            input: {
                borderWidth: 1,
                borderColor: theme.input.borderColor,
                borderRadius: 6,
                paddingHorizontal: 12,
                paddingVertical: 10,
                backgroundColor: theme.input.backgroundColor,
                color: theme.input.color,
            },
            sectionTitle: {
                fontSize: 18,
                fontWeight: '700',
                marginTop: 8,
                marginBottom: 8,
                color: theme.label.color,
            },
            divider: {
                height: 1,
                backgroundColor: theme.divider.backgroundColor,
                marginBottom: 8,
            },
            inputRow: {
                flexDirection: 'row',
                gap: 8,
                marginBottom: 8,
                alignItems: 'flex-start',
            },
            card: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: 10,
                borderRadius: 6,
                borderColor: theme.card.borderColor,
                borderWidth: 1,
                marginBottom: 8,
                backgroundColor: theme.card.backgroundColor,
                color: theme.card.color,
            },
            delete: {
                color: theme.delete.color,
                marginLeft: 12,
            },
            emptyList: {
                color: theme.emptyList.color,
                marginBottom: 12,
            },
            button: {
                backgroundColor: theme.button.backgroundColor,
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 8,
                alignSelf: 'center',
            },
            buttonText: {
                color: '#fff',
                fontSize: 16,
                fontWeight: '600',
            },
            categoryScroll: {
                flexGrow: 0,
                marginBottom: 16,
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
        })
    );
}
