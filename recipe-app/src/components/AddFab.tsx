import React from 'react';
import { Pressable, View, StyleSheet} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router'; 


export default function AddFab() {

  const router = useRouter();

  return (
    <Pressable
      onPress={()=>{ router.push({pathname: 'addRecipe'}) }}
      style={({ pressed }) => [
        styles.wrapper,
        { opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <View style={styles.button}>
        <MaterialCommunityIcons name="plus" size={24} color="#fff" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    zIndex: 1000,
    bottom: 24,
    right: 16,
  },
  button: {
    width: 56,
    height: 56,
    borderRadius: 15,
    backgroundColor: '#846052',
    alignItems: 'center',
    justifyContent: 'center',
    // android elevation
    elevation: 6,
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});