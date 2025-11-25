import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { Recipe } from '../data/recipeAppTypes';
import { useSQLiteContext } from 'expo-sqlite';

type RecipeContextValue = {
  recipes: Recipe[];
  setRecipes: React.Dispatch<React.SetStateAction<Recipe[]>>;
  addRecipe: (recipe: Omit<Recipe, 'id'>) => Promise<Recipe | undefined>;
  updateRecipe: (id: number, recipeUpdate: Partial<Recipe>) => Promise<void>;
  deleteRecipe: (id: number) => Promise<void>;
};

const RecipeContext = createContext<RecipeContextValue | undefined>(undefined);

interface  Props { 
  children: React.ReactNode 
};

export const RecipeProvider = ({ children }: Props): React.ReactElement => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const db = useSQLiteContext();

  useEffect(() => {
    let mounted = true;

    async function fetchRecipes() {
      if(!db) {
        return;
      }
      try{
        // First check if isFavorite column exists
        const cols: { name: string }[] = await db.getAllAsync("PRAGMA table_info('recipes')");
        const hasIsFavorite = cols.some(c => c.name === 'isFavorite');
        const hasCategory = cols.some(c => c.name === 'category');
        
        let query = 'SELECT id, name, ingredients, instructions';
        if (hasIsFavorite) {
          query += ', isFavorite';
        }
        if (hasCategory) {
          query += ', category';
        }
        query += ' FROM recipes';
        
        const records : Recipe[] = await db.getAllAsync<Recipe>(query);
        if(mounted){
          setRecipes(records);
        }      
      }catch(err){
        console.error('Failed to load recipes', err);
      }
    }
    fetchRecipes();
    return () => {mounted = false;};
  }, [db]);

    // CRUD helpers
  const addRecipe = async (recipe: Omit<Recipe, 'id'>) => {
    if (!db) return;
    try {
      console.log('Adding recipe:', recipe.name);
      
      // Check if isFavorite column exists
      const cols: { name: string }[] = await db.getAllAsync("PRAGMA table_info('recipes')");
      const hasIsFavorite = cols.some(c => c.name === 'isFavorite');
      const hasCategory = cols.some(c => c.name === 'category');
      
      let query: string;
      let params: any[];
      
      if (hasIsFavorite && hasCategory) {
        query = 'INSERT INTO recipes (name, ingredients, instructions, isFavorite, category) VALUES (?, ?, ?, ?, ?)';
        params = [recipe.name, recipe.ingredients ?? '[]', recipe.instructions ?? '[]', 0, recipe.category ?? 'Dinner'];
      } else if (hasIsFavorite) {
        query = 'INSERT INTO recipes (name, ingredients, instructions, isFavorite) VALUES (?, ?, ?, ?)';
        params = [recipe.name, recipe.ingredients ?? '[]', recipe.instructions ?? '[]', 0];
      } else if (hasCategory) {
        query = 'INSERT INTO recipes (name, ingredients, instructions, category) VALUES (?, ?, ?, ?)';
        params = [recipe.name, recipe.ingredients ?? '[]', recipe.instructions ?? '[]', recipe.category ?? 'Dinner'];
      } else {
        query = 'INSERT INTO recipes (name, ingredients, instructions) VALUES (?, ?, ?)';
        params = [recipe.name, recipe.ingredients ?? '[]', recipe.instructions ?? '[]'];
      }
      
      console.log('Query:', query);
      console.log('Params:', params);
      
      const result: any = await db.runAsync(query, ...params);
      console.log('Insert result:', result);
      
      const newRecipe: Recipe = { id: result?.lastInsertRowId ?? undefined, ...recipe };
      console.log('New recipe with ID:', newRecipe);
      
      setRecipes(prev => [...prev, newRecipe]);
      return newRecipe;
    } catch (err) {
      console.error('[RecipeProvider] addRecipe failed', err);
      throw err;
    }
  };

    const updateRecipe = async (id: number, recipeUpdate: Partial<Recipe>) => {
    if (!db) return;
    try {
      // read existing to merge
      const existing = recipes.find(x => x.id === id);
      if (!existing) return;
      const merged: Recipe = { ...existing, ...recipeUpdate };
      
      // Check if isFavorite column exists
      const cols: { name: string }[] = await db.getAllAsync("PRAGMA table_info('recipes')");
      const hasIsFavorite = cols.some(c => c.name === 'isFavorite');
      const hasCategory = cols.some(c => c.name === 'category');
      
      let query: string;
      let params: any[];
      
      if (hasIsFavorite && hasCategory) {
        query = 'UPDATE recipes SET name = ?, ingredients = ?, instructions = ?, isFavorite = ?, category = ? WHERE id = ?';
        params = [merged.name, merged.ingredients ?? '[]', merged.instructions ?? '[]', merged.isFavorite ?? 0, merged.category ?? 'Dinner', id];
      } else if (hasIsFavorite) {
        query = 'UPDATE recipes SET name = ?, ingredients = ?, instructions = ?, isFavorite = ? WHERE id = ?';
        params = [merged.name, merged.ingredients ?? '[]', merged.instructions ?? '[]', merged.isFavorite ?? 0, id];
      } else if (hasCategory) {
        query = 'UPDATE recipes SET name = ?, ingredients = ?, instructions = ?, category = ? WHERE id = ?';
        params = [merged.name, merged.ingredients ?? '[]', merged.instructions ?? '[]', merged.category ?? 'Dinner', id];
      } else {
        query = 'UPDATE recipes SET name = ?, ingredients = ?, instructions = ? WHERE id = ?';
        params = [merged.name, merged.ingredients ?? '[]', merged.instructions ?? '[]', id];
      }
      
      await db.runAsync(query, ...params);
      setRecipes(prev => prev.map(recipe => (recipe.id === id ? merged : recipe)));
    } catch (err) {
      console.error('[RecipeProvider] updateRecipe failed', err);
      throw err;
    }
  };

   const deleteRecipe = async (id: number) => {
    if (!db) return;
    try {
      await db.runAsync('DELETE FROM recipes WHERE id = ?', id);
      setRecipes(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      console.error('[RecipeProvider] deleteRecipe failed', err);
      throw err;
    }
  };

    const value = useMemo(() => ({ recipes, setRecipes, addRecipe, updateRecipe, deleteRecipe }), [recipes]);

    return (
        <RecipeContext.Provider value={value}>
            {children}
        </RecipeContext.Provider>
    );
}

export const useRecipeContext = () => {
    const context = useContext(RecipeContext);
    if(!context) {
        throw new Error('useRecipeContext must be used within a RecipeProvider');
    }
    return context;
}