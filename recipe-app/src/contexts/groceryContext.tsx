import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { GroceryItem, Recipe, Ingredient } from '../data/recipeAppTypes';
import { useSQLiteContext } from 'expo-sqlite';

type GroceryContextValue = {
  groceryItems: GroceryItem[];
  setGroceryItems: React.Dispatch<React.SetStateAction<GroceryItem[]>>;
  addRecipeToGroceryList: (recipe: Recipe) => Promise<void>;
  removeRecipeFromGroceryList: (recipeId: number) => Promise<void>;
  toggleGroceryItemChecked: (itemId: number) => Promise<void>;
  isRecipeInGroceryList: (recipeId: number) => boolean;
};

const GroceryContext = createContext<GroceryContextValue | undefined>(undefined);

interface Props {
  children: React.ReactNode;
}

export const GroceryProvider = ({ children }: Props): React.ReactElement => {
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([]);
  const db = useSQLiteContext();

  useEffect(() => {
    let mounted = true;

    async function fetchGroceryItems() {
      if (!db) {
        return;
      }
      try {
        // Check if grocery_items table exists
        const tables = await db.getAllAsync<{ name: string }>(
          "SELECT name FROM sqlite_master WHERE type='table' AND name='grocery_items'"
        );
        
        if (tables.length === 0) {
          console.log('grocery_items table does not exist yet');
          return;
        }

        const records: GroceryItem[] = await db.getAllAsync<GroceryItem>(
          'SELECT id, recipeId, recipeName, ingredientName, quantity, uom, isChecked FROM grocery_items'
        );
        if (mounted) {
          setGroceryItems(records);
        }
      } catch (err) {
        console.error('Failed to load grocery items', err);
      }
    }
    fetchGroceryItems();
    return () => { mounted = false; };
  }, [db]);

  const addRecipeToGroceryList = async (recipe: Recipe) => {
    if (!db || !recipe.id) return;
    try {
      // Check if grocery_items table exists
      const tables = await db.getAllAsync<{ name: string }>(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='grocery_items'"
      );
      
      if (tables.length === 0) {
        console.log('grocery_items table does not exist yet');
        return;
      }

      // Parse ingredients from recipe
      const ingredients: Ingredient[] = JSON.parse(recipe.ingredients ?? '[]');
      
      for (const ingredient of ingredients) {
        await db.runAsync(
          'INSERT INTO grocery_items (recipeId, recipeName, ingredientName, quantity, uom, isChecked) VALUES (?, ?, ?, ?, ?, ?)',
          recipe.id,
          recipe.name,
          ingredient.name,
          ingredient.quantity ?? '',
          ingredient.uom ?? '',
          0
        );
      }
      
      // Refresh grocery items
      const updatedItems: GroceryItem[] = await db.getAllAsync<GroceryItem>(
        'SELECT id, recipeId, recipeName, ingredientName, quantity, uom, isChecked FROM grocery_items'
      );
      setGroceryItems(updatedItems);
    } catch (err) {
      console.error('[GroceryProvider] addRecipeToGroceryList failed', err);
      throw err;
    }
  };

  const removeRecipeFromGroceryList = async (recipeId: number) => {
    if (!db) return;
    try {
      // Check if grocery_items table exists
      const tables = await db.getAllAsync<{ name: string }>(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='grocery_items'"
      );
      
      if (tables.length === 0) {
        console.log('grocery_items table does not exist yet');
        return;
      }
      await db.runAsync('DELETE FROM grocery_items WHERE recipeId = ?', recipeId);
      setGroceryItems(prev => prev.filter(item => item.recipeId !== recipeId));
    } catch (err) {
      console.error('[GroceryProvider] removeRecipeFromGroceryList failed', err);
      throw err;
    }
  };

  const toggleGroceryItemChecked = async (itemId: number) => {
    if (!db) return;
    try {
      // Check if grocery_items table exists
      const tables = await db.getAllAsync<{ name: string }>(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='grocery_items'"
      );
      
      if (tables.length === 0) {
        console.log('grocery_items table does not exist yet');
        return;
      }
      const item = groceryItems.find(x => x.id === itemId);
      if (!item) return;
      
      const newCheckedState = !item.isChecked;
      await db.runAsync(
        'UPDATE grocery_items SET isChecked = ? WHERE id = ?',
        newCheckedState ? 1 : 0,
        itemId
      );
      
      setGroceryItems(prev => prev.map(groceryItem => 
        groceryItem.id === itemId 
          ? { ...groceryItem, isChecked: newCheckedState }
          : groceryItem
      ));
    } catch (err) {
      console.error('[GroceryProvider] toggleGroceryItemChecked failed', err);
      throw err;
    }
  };

  const isRecipeInGroceryList = (recipeId: number): boolean => {
    return groceryItems.some(item => item.recipeId === recipeId);
  };

  const value = useMemo(() => ({
    groceryItems,
    setGroceryItems,
    addRecipeToGroceryList,
    removeRecipeFromGroceryList,
    toggleGroceryItemChecked,
    isRecipeInGroceryList
  }), [groceryItems]);

  return (
    <GroceryContext.Provider value={value}>
      {children}
    </GroceryContext.Provider>
  );
};

export const useGroceryContext = () => {
  const context = useContext(GroceryContext);
  if (!context) {
    throw new Error('useGroceryContext must be used within a GroceryProvider');
  }
  return context;
};