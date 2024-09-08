import AsyncStorage from '@react-native-async-storage/async-storage';

const createStorage = <T>(key: string) => {
  const storeData = async (value: T) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Error
    }
  };

  const getData = async (): Promise<T> => {
    try {
      return JSON.parse((await AsyncStorage.getItem(key)) ?? '');
    } catch {
      return [] as T;
    }
  };

  const removeData = async () => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (e) {
      // remove error
    }
  };
  return { storeData, getData, removeData };
};

export default createStorage;
