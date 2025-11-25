import { DbMigrationProps } from "./recipeAppTypes";

export default async function updateSchema({currentDbVersion, db}: DbMigrationProps){


    if (currentDbVersion === 0) {

      await db.execAsync(`
        PRAGMA journal_mode = 'wal';
        CREATE TABLE IF NOT EXISTS recipes (
          id INTEGER PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          ingredients TEXT NOT NULL,
          instructions TEXT NOT NULL
        );
      `);       

      currentDbVersion = 1
    }

    if (currentDbVersion === 1) {
      await db.runAsync(
        'INSERT OR IGNORE INTO recipes (name, ingredients, instructions) VALUES (?, ?, ?)', 'Spaghetti Bolognese',
        '[{"name":"spaghetti","quantity":2,"uom":"bundle"},{"name":"ground beef","quantity":500,"uom":"g"},{"name":"tomato sauce","quantity":2,"uom":"cups"},{"name":"onion","quantity":1,"uom":"medium"},{"name":"garlic","quantity":2,"uom":"cloves"},{"name":"olive oil","quantity":2,"uom":"tbsp"},{"name":"salt","quantity":1,"uom":"tsp"},{"name":"pepper","quantity":0.5,"uom":"tsp"}]',
        '["Cook spaghetti according to package instructions.","In a pan, heat olive oil and sauté chopped onions and garlic until translucent.","Add ground beef and cook until browned.","Pour in tomato sauce and let it simmer for 15-20 minutes.","Season with salt and pepper to taste.","Serve sauce over spaghetti."]'
      );

      await db.runAsync(
        'INSERT OR IGNORE INTO recipes (name, ingredients, instructions) VALUES (?, ?, ?)',
        'Garden Salad',
        '[{"name":"lettuce","quantity":1,"uom":"head"},{"name":"tomatoes","quantity":2,"uom":"pcs"},{"name":"cucumber","quantity":1,"uom":"pc"},{"name":"olive oil","quantity":2,"uom":"tbsp"},{"name":"lemon juice","quantity":1,"uom":"tbsp"},{"name":"salt","quantity":1,"uom":"tsp"},{"name":"pepper","quantity":0.5,"uom":"tsp"}]',
        '["Wash and chop all vegetables.","In a bowl, combine vegetables.","Drizzle with olive oil and lemon juice.","Season with salt and pepper to taste.","Toss and serve fresh."]'  
      );

      await db.runAsync(
        'INSERT OR IGNORE INTO recipes (name, ingredients, instructions) VALUES (?, ?, ?)',
        'Chicken Stir Fry',
        '[{"name":"chicken breast","quantity":500,"uom":"g"},{"name":"mixed vegetables","quantity":3,"uom":"cups"},{"name":"soy sauce","quantity":2,"uom":"tbsp"},{"name":"garlic","quantity":2,"uom":"cloves"},{"name":"ginger","quantity":1,"uom":"tbsp"},{"name":"vegetable oil","quantity":2,"uom":"tbsp"},{"name":"salt","quantity":1,"uom":"tsp"},{"name":"pepper","quantity":0.5,"uom":"tsp"}]',
        '["Cut chicken breast into thin strips.","Heat vegetable oil in a wok or large pan.","Add minced garlic and ginger, sauté for 1 minute.","Add chicken strips and cook until no longer pink.","Add mixed vegetables and stir-fry for 5-7 minutes.","Pour in soy sauce and cook for another 2 minutes.","Season with salt and pepper to taste.","Serve hot over rice or noodles."]'
      );

      await db.runAsync(
        'INSERT INTO recipes (name, ingredients, instructions) VALUES (?, ?, ?)',
        'Pancakes',
        '[{"name":"flour","quantity":2,"uom":"cups"},{"name":"milk","quantity":1.5,"uom":"cups"},{"name":"egg","quantity":1,"uom":"unit"},{"name":"baking powder","quantity":2,"uom":"tsp"},{"name":"sugar","quantity":2,"uom":"tbsp"},{"name":"salt","quantity":0.5,"uom":"tsp"},{"name":"butter","quantity":2,"uom":"tbsp"}]',
        '["In a bowl, mix flour, baking powder, sugar, and salt.","In another bowl, whisk milk and egg together.","Combine wet and dry ingredients until just mixed.","Heat a skillet and melt some butter.","Pour batter onto skillet to form pancakes.","Cook until bubbles form, then flip and cook until golden.","Serve with syrup or toppings of choice."]'
      );

      await db.runAsync(
        'INSERT OR IGNORE INTO recipes (name, ingredients, instructions) VALUES (?, ?, ?)',
        'Tomato Soup',
        '[{"name":"tomatoes","quantity":6,"uom":"pcs"},{"name":"onion","quantity":1,"uom":"medium"},{"name":"garlic","quantity":2,"uom":"cloves"},{"name":"vegetable broth","quantity":4,"uom":"cups"},{"name":"olive oil","quantity":1,"uom":"tbsp"},{"name":"salt","quantity":1,"uom":"tsp"},{"name":"pepper","quantity":0.5,"uom":"tsp"},{"name":"basil","quantity":1,"uom":"tbsp"}]',
        '["Chop tomatoes, onion, and garlic.","In a pot, heat olive oil and sauté onions and garlic until translucent.","Add chopped tomatoes and cook for 5 minutes.","Pour in vegetable broth and bring to a boil.","Reduce heat and let it simmer for 20 minutes.","Blend the soup until smooth.","Season with salt, pepper, and basil to taste.","Serve hot with bread or croutons."]'
      );

      await db.runAsync(
        'INSERT OR IGNORE INTO recipes (name, ingredients, instructions) VALUES (?, ?, ?)',
        'Grilled Cheese Sandwich',
        '[{"name":"bread slices","quantity":2,"uom":"slices"},{"name":"cheddar cheese","quantity":2,"uom":"slices"},{"name":"butter","quantity":1,"uom":"tbsp"}]',
        '["Heat a skillet over medium heat.","Butter one side of each bread slice.","Place one slice, buttered side down, on the skillet.","Add cheddar cheese on top.","Cover with the second bread slice, buttered side up.","Cook until golden brown, then flip and cook the other side until cheese melts.","Serve hot."]'
      );
        currentDbVersion = 2
    }

    if (currentDbVersion === 2) {
      // Update existing recipes with categories
      await db.runAsync('UPDATE recipes SET category = ? WHERE name = ?', 'Breakfast', 'Pancakes');
      await db.runAsync('UPDATE recipes SET category = ? WHERE name = ?', 'Lunch', 'Grilled Cheese Sandwich');
      await db.runAsync('UPDATE recipes SET category = ? WHERE name = ?', 'Lunch', 'Garden Salad');
      await db.runAsync('UPDATE recipes SET category = ? WHERE name = ?', 'Appetizer', 'Tomato Soup');
      currentDbVersion = 3
    }    
 
    // add isFavorite column to recipes table
    if (currentDbVersion === 3) {
      try {
        // inspect table columns to avoid attempting to add the column twice
        const cols: { name: string }[] = await db.getAllAsync("PRAGMA table_info('recipes')");
        const hasIsFavorite = cols.some(c => c.name === 'isFavorite');

        if (!hasIsFavorite) {
          await db.execAsync(`ALTER TABLE recipes ADD COLUMN isFavorite INTEGER NOT NULL DEFAULT 0;`);
        }
      } catch (err) {
        throw err;
      }
      currentDbVersion = 4;

    }

    if (currentDbVersion === 4) {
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
      currentDbVersion = 5;
    }

    if (currentDbVersion === 5) {
      try {
        // Add category column to recipes table
        const cols: { name: string }[] = await db.getAllAsync("PRAGMA table_info('recipes')");
        const hasCategory = cols.some(c => c.name === 'category');

        if (!hasCategory) {
          await db.execAsync(`ALTER TABLE recipes ADD COLUMN category TEXT DEFAULT 'Dinner';`);
          
          // Update existing sample recipes with proper categories
          await db.runAsync(`UPDATE recipes SET category = 'Breakfast' WHERE name = 'Pancakes'`);
          await db.runAsync(`UPDATE recipes SET category = 'Lunch' WHERE name = 'Garden Salad'`);
          await db.runAsync(`UPDATE recipes SET category = 'Lunch' WHERE name = 'Grilled Cheese Sandwich'`);
          await db.runAsync(`UPDATE recipes SET category = 'Soup' WHERE name = 'Tomato Soup'`);
          await db.runAsync(`UPDATE recipes SET category = 'Dinner' WHERE name = 'Spaghetti Bolognese'`);
          await db.runAsync(`UPDATE recipes SET category = 'Dinner' WHERE name = 'Chicken Stir Fry'`);
        }
      } catch (err) {
        throw err;
      }
      currentDbVersion = 6;
    }

    if (currentDbVersion === 6) {
        // Update sample recipes with proper categories and add more sample recipes
        try {
          await db.runAsync(`UPDATE recipes SET category = 'Breakfast' WHERE name = 'Pancakes'`);
          await db.runAsync(`UPDATE recipes SET category = 'Lunch' WHERE name = 'Garden Salad'`);
          await db.runAsync(`UPDATE recipes SET category = 'Lunch' WHERE name = 'Grilled Cheese Sandwich'`);
          await db.runAsync(`UPDATE recipes SET category = 'Soup' WHERE name = 'Tomato Soup'`);
          await db.runAsync(`UPDATE recipes SET category = 'Dinner' WHERE name = 'Spaghetti Bolognese'`);
          await db.runAsync(`UPDATE recipes SET category = 'Dinner' WHERE name = 'Chicken Stir Fry'`);

          // Add more diverse sample recipes
          await db.runAsync(
            'INSERT OR IGNORE INTO recipes (name, ingredients, instructions, category) VALUES (?, ?, ?, ?)',
            'Chocolate Chip Cookies',
            '[{"name":"flour","quantity":2,"uom":"cups"},{"name":"butter","quantity":0.5,"uom":"cup"},{"name":"brown sugar","quantity":0.5,"uom":"cup"},{"name":"white sugar","quantity":0.25,"uom":"cup"},{"name":"egg","quantity":1,"uom":"unit"},{"name":"vanilla extract","quantity":1,"uom":"tsp"},{"name":"chocolate chips","quantity":1,"uom":"cup"},{"name":"baking soda","quantity":1,"uom":"tsp"},{"name":"salt","quantity":0.5,"uom":"tsp"}]',
            '["Preheat oven to 375°F (190°C).","In a bowl, cream together butter and sugars.","Beat in egg and vanilla extract.","In another bowl, mix flour, baking soda, and salt.","Gradually add dry ingredients to wet ingredients.","Stir in chocolate chips.","Drop rounded spoonfuls onto ungreased baking sheet.","Bake for 9-11 minutes until golden brown.","Cool on baking sheet for 2 minutes before transferring."]',
            'Dessert'
          );

          await db.runAsync(
            'INSERT OR IGNORE INTO recipes (name, ingredients, instructions, category) VALUES (?, ?, ?, ?)',
            'French Toast',
            '[{"name":"bread slices","quantity":4,"uom":"slices"},{"name":"eggs","quantity":2,"uom":"units"},{"name":"milk","quantity":0.25,"uom":"cup"},{"name":"vanilla extract","quantity":1,"uom":"tsp"},{"name":"cinnamon","quantity":0.5,"uom":"tsp"},{"name":"butter","quantity":2,"uom":"tbsp"},{"name":"maple syrup","quantity":0.25,"uom":"cup"}]',
            '["In a bowl, whisk together eggs, milk, vanilla, and cinnamon.","Heat butter in a large skillet over medium heat.","Dip each bread slice into egg mixture, coating both sides.","Cook bread slices in skillet until golden brown on both sides.","Serve hot with maple syrup."]',
            'Breakfast'
          );

          await db.runAsync(
            'INSERT OR IGNORE INTO recipes (name, ingredients, instructions, category) VALUES (?, ?, ?, ?)',
            'Vegetable Stir Fry',
            '[{"name":"broccoli","quantity":2,"uom":"cups"},{"name":"bell peppers","quantity":2,"uom":"units"},{"name":"carrots","quantity":2,"uom":"units"},{"name":"snap peas","quantity":1,"uom":"cup"},{"name":"garlic","quantity":3,"uom":"cloves"},{"name":"ginger","quantity":1,"uom":"tbsp"},{"name":"soy sauce","quantity":2,"uom":"tbsp"},{"name":"sesame oil","quantity":1,"uom":"tbsp"},{"name":"vegetable oil","quantity":2,"uom":"tbsp"}]',
            '["Cut all vegetables into bite-sized pieces.","Heat vegetable oil in a wok or large skillet.","Add garlic and ginger, stir-fry for 30 seconds.","Add harder vegetables (carrots, broccoli) first, stir-fry for 2-3 minutes.","Add bell peppers and snap peas, continue stir-frying.","Add soy sauce and sesame oil, toss everything together.","Cook for another 2 minutes until vegetables are crisp-tender.","Serve immediately over rice or noodles."]',
            'Vegetarian'
          );

        } catch (err) {
          console.log('Categories already updated or recipes not found');
        }
        currentDbVersion = 7;
    }

    if (currentDbVersion === 7) {
        // Ensure grocery_items table exists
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
        currentDbVersion = 8;
    }

    if (currentDbVersion === 8) {
        // future migration steps here

    }   

    await db.execAsync(`PRAGMA user_version = ${currentDbVersion}`);

}