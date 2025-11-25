import { DbMigrationProps } from "./recipeAppTypes";

export default async function updateSchema({currentDbVersion, db}: DbMigrationProps){

    console.log('Starting migration from version', currentDbVersion);

    if (currentDbVersion === 0) {
      console.log('Creating recipes table...');
      await db.execAsync(`
        PRAGMA journal_mode = 'wal';
        CREATE TABLE IF NOT EXISTS recipes (
          id INTEGER PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          ingredients TEXT NOT NULL,
          instructions TEXT NOT NULL,
          isFavorite INTEGER NOT NULL DEFAULT 0,
          category TEXT DEFAULT 'Dinner'
        );
      `);       

      console.log('Creating grocery_items table...');
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS grocery_items (
          id INTEGER PRIMARY KEY NOT NULL,
          recipeId INTEGER NOT NULL,
          recipeName TEXT NOT NULL,
          ingredientName TEXT NOT NULL,
          quantity TEXT,
          uom TEXT,
          isChecked INTEGER NOT NULL DEFAULT 0,
          FOREIGN KEY (recipeId) REFERENCES recipes (id)
        );
      `);

      console.log('Adding sample recipes...');
      await db.runAsync(
        'INSERT OR IGNORE INTO recipes (name, ingredients, instructions, category) VALUES (?, ?, ?, ?)', 
        'Spaghetti Bolognese',
        '[{"name":"spaghetti","quantity":"2","uom":"bundle"},{"name":"ground beef","quantity":"500","uom":"g"},{"name":"tomato sauce","quantity":"2","uom":"cups"},{"name":"onion","quantity":"1","uom":"medium"},{"name":"garlic","quantity":"2","uom":"cloves"},{"name":"olive oil","quantity":"2","uom":"tbsp"},{"name":"salt","quantity":"1","uom":"tsp"},{"name":"pepper","quantity":"0.5","uom":"tsp"}]',
        '["Cook spaghetti according to package instructions.","In a pan, heat olive oil and sauté chopped onions and garlic until translucent.","Add ground beef and cook until browned.","Pour in tomato sauce and let it simmer for 15-20 minutes.","Season with salt and pepper to taste.","Serve sauce over spaghetti."]',
        'Dinner'
      );

      await db.runAsync(
        'INSERT OR IGNORE INTO recipes (name, ingredients, instructions, category) VALUES (?, ?, ?, ?)',
        'Garden Salad',
        '[{"name":"lettuce","quantity":"1","uom":"head"},{"name":"tomatoes","quantity":"2","uom":"pcs"},{"name":"cucumber","quantity":"1","uom":"pc"},{"name":"olive oil","quantity":"2","uom":"tbsp"},{"name":"lemon juice","quantity":"1","uom":"tbsp"},{"name":"salt","quantity":"1","uom":"tsp"},{"name":"pepper","quantity":"0.5","uom":"tsp"}]',
        '["Wash and chop all vegetables.","In a bowl, combine vegetables.","Drizzle with olive oil and lemon juice.","Season with salt and pepper to taste.","Toss and serve fresh."]',
        'Lunch'
      );

      await db.runAsync(
        'INSERT OR IGNORE INTO recipes (name, ingredients, instructions, category) VALUES (?, ?, ?, ?)',
        'Pancakes',
        '[{"name":"flour","quantity":"2","uom":"cups"},{"name":"milk","quantity":"1.5","uom":"cups"},{"name":"egg","quantity":"1","uom":"unit"},{"name":"baking powder","quantity":"2","uom":"tsp"},{"name":"sugar","quantity":"2","uom":"tbsp"},{"name":"salt","quantity":"0.5","uom":"tsp"},{"name":"butter","quantity":"2","uom":"tbsp"}]',
        '["In a bowl, mix flour, baking powder, sugar, and salt.","In another bowl, whisk milk and egg together.","Combine wet and dry ingredients until just mixed.","Heat a skillet and melt some butter.","Pour batter onto skillet to form pancakes.","Cook until bubbles form, then flip and cook until golden.","Serve with syrup or toppings of choice."]',
        'Breakfast'
      );

      await db.runAsync(
        'INSERT OR IGNORE INTO recipes (name, ingredients, instructions, category) VALUES (?, ?, ?, ?)',
        'Chicken Stir Fry',
        '[{"name":"chicken breast","quantity":"500","uom":"g"},{"name":"mixed vegetables","quantity":"3","uom":"cups"},{"name":"soy sauce","quantity":"2","uom":"tbsp"},{"name":"garlic","quantity":"2","uom":"cloves"},{"name":"ginger","quantity":"1","uom":"tbsp"},{"name":"vegetable oil","quantity":"2","uom":"tbsp"},{"name":"salt","quantity":"1","uom":"tsp"},{"name":"pepper","quantity":"0.5","uom":"tsp"}]',
        '["Cut chicken breast into thin strips.","Heat vegetable oil in a wok or large pan.","Add minced garlic and ginger, sauté for 1 minute.","Add chicken strips and cook until no longer pink.","Add mixed vegetables and stir-fry for 5-7 minutes.","Pour in soy sauce and cook for another 2 minutes.","Season with salt and pepper to taste.","Serve hot over rice or noodles."]',
        'Dinner'
      );

      await db.runAsync(
        'INSERT OR IGNORE INTO recipes (name, ingredients, instructions, category) VALUES (?, ?, ?, ?)',
        'Chocolate Chip Cookies',
        '[{"name":"flour","quantity":"2","uom":"cups"},{"name":"butter","quantity":"0.5","uom":"cup"},{"name":"brown sugar","quantity":"0.5","uom":"cup"},{"name":"white sugar","quantity":"0.25","uom":"cup"},{"name":"egg","quantity":"1","uom":"unit"},{"name":"vanilla extract","quantity":"1","uom":"tsp"},{"name":"chocolate chips","quantity":"1","uom":"cup"},{"name":"baking soda","quantity":"1","uom":"tsp"},{"name":"salt","quantity":"0.5","uom":"tsp"}]',
        '["Preheat oven to 375°F (190°C).","In a bowl, cream together butter and sugars.","Beat in egg and vanilla extract.","In another bowl, mix flour, baking soda, and salt.","Gradually add dry ingredients to wet ingredients.","Stir in chocolate chips.","Drop rounded spoonfuls onto ungreased baking sheet.","Bake for 9-11 minutes until golden brown.","Cool on baking sheet for 2 minutes before transferring."]',
        'Dessert'
      );

      currentDbVersion = 1;
    }

    console.log('Migration completed. Final version:', currentDbVersion);
    await db.execAsync(`PRAGMA user_version = ${currentDbVersion}`);

}