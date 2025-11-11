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
        const records : Recipe[] = await db.getAllAsync<Recipe>('SELECT id, name, ingredients, instructions, isFavorite FROM recipes');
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
      const result: any = await db.runAsync(
        'INSERT INTO recipes (name, ingredients, instructions, isFavorite) VALUES (?, ?, ?, ?)',
        recipe.name,
        recipe.ingredients ?? '[]',
        recipe.instructions ?? '[]',
        (0)
      );
      const newRecipe: Recipe = { id: result?.insertId ?? undefined, ...recipe };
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
      console.log(`merged:${merged.isFavorite}`);
      await db.runAsync(
        'UPDATE recipes SET name = ?, ingredients = ?, instructions = ?, isFavorite = ? WHERE id = ?',
        merged.name,
        merged.ingredients ?? '[]',
        merged.instructions ?? '[]',
        merged.isFavorite ?? 0,
        id
      );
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