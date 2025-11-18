import React, { Suspense } from "react";
import {Tabs} from "expo-router"
import {StyleSheet, Text} from "react-native"
import { StatusBar } from "expo-status-bar";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { SQLiteProvider } from "expo-sqlite";
import updateSchema from "../../data/schemaMigration"
import { RecipeProvider, useRecipeContext } from "../../contexts/recipeContext";
import { ThemeProvider, useThemeContext} from "../../contexts/themeContext";
import { GroceryProvider } from "../../contexts/groceryContext";

const styles = StyleSheet.create({
  headerRight:{
    marginRight: 20,
    fontSize: 24,
    color: '#fff',    
  }
});

export default function RootLayout() {

    return (
      
      <Suspense fallback={<Text>Loading...</Text>}>
    <SQLiteProvider databaseName="recipes.db" onInit={updateDbIfNeeded} useSuspense={true}>
      <ThemeProvider>
      <GroceryProvider>
      <RecipeProvider>
      <StatusBar style="auto" />
      <Tabs
        screenOptions={{
          headerStyle: {
            backgroundColor: '#846052'
          },
          headerTitleStyle: {
            fontWeight: 'bold',
            color: '#ffffff',
          },
          headerTitleAlign: 'center',
          tabBarLabelPosition: 'below-icon',
          tabBarActiveTintColor: '#846052',
          tabBarInactiveTintColor: '#808080',
          headerRight: () => (
               <MaterialCommunityIcons 
                name="airplane" 
                size={24} 
                color="black"
                style={styles.headerRight} />           
          )
        }}
      >
        <Tabs.Screen
          name="(home)"
          options={{
            title: "Home",
            tabBarLabel: "Home",
            tabBarIcon: ({color,size}) => (
              <MaterialCommunityIcons 
                name="home" 
                size={size} 
                color={color} />
            )
          }}
        />
        <Tabs.Screen
          name="favorites"
          options={{
            title: "Favorites",
            tabBarLabel: "Favorites",
            tabBarIcon: ({color,size}) => (
              <MaterialCommunityIcons 
                name="heart" 
                size={size} 
                color={color} />
            )
          }}
        />
        <Tabs.Screen
          name="grocery"
          options={{
            title: "Grocery List",
            tabBarLabel: "Grocery",
            tabBarIcon: ({color,size}) => (
              <MaterialCommunityIcons 
                name="cart" 
                size={size} 
                color={color} />
            )
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: "Settings",
            tabBarLabel: "Settings",
            tabBarIcon: ({color,size}) => (
              <MaterialCommunityIcons 
                name="cog" 
                size={size} 
                color={color} />
            )
          }}
        />

      </Tabs>
      </RecipeProvider>
      </GroceryProvider>
      </ThemeProvider>
    </SQLiteProvider>
    </Suspense>
    
    );
}

async function updateDbIfNeeded(db: any) {

  try{
    const row: any = await db.getFirstAsync('PRAGMA user_version');
    const currentDbVersion = (row && typeof row.user_version === 'number') ? row.user_version : 0;

    const DATABASE_VERSION = 5;

    if (currentDbVersion >= DATABASE_VERSION){
      return;
    } 

    await updateSchema({currentDbVersion, db});

  }catch(err){

  }finally{

  }

}