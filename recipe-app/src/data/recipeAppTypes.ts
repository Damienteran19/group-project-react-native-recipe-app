import { SQLiteDatabase } from "expo-sqlite";

export interface DbMigrationProps {
  currentDbVersion: number;
  db: SQLiteDatabase;
}

export interface Recipe {
  id?: number
  name: string
  category?: string                 // 'Breakfast', 'Lunch', 'Dinner', 'Dessert', etc.
  ingredients?: string              // '[{"name":"bread slices","quantity":2,"uom":"slices"},{"name":"cheddar cheese","quantity":2,"uom":"slices"},{"name":"butter","quantity":1,"uom":"tbsp"}]'
  instructions?: string             // '["Heat a skillet over medium heat.","Butter one side of each bread slice.","Place one slice, buttered side down, on the skillet.","Add cheddar cheese on top.","Cover with the second bread slice, buttered side up.","Cook until golden brown, then flip and cook the other side until cheese melts.","Serve hot."]'
  isFavorite?: boolean
  isInGroceryList?: boolean
}

export interface Ingredient {
  name: string
  quantity?: string
  uom?: string
}

export interface GroceryItem {
  id?: number
  recipeId: number
  recipeName: string
  ingredientName: string
  quantity?: string
  uom?: string
  isChecked?: boolean
}