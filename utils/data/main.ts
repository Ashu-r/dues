import createStorage from '@/utils/storage';
import uuid from 'react-native-uuid';

const STORAGE_KEY = '@openSplit:MainList';

export interface IItem {
  id: string;
  name: string;
}

export type IItemPayload = Omit<IItem, 'id'>;

const mainStorage = createStorage<IItem[]>(STORAGE_KEY);

export const saveList = mainStorage.storeData;

export const getList = mainStorage.getData;

export const clearList = mainStorage.removeData;

export const updateItem = async (id: string, newItem: IItem) => {
  try {
    const list = await getList();
    const updatedList = list.map((item) => (item.id === id ? newItem : item));
    await saveList(updatedList);
    return true;
  } catch (e) {
    console.error('Error updating', e);
    return false;
  }
};

export const addItem = async ({ name }: IItemPayload) => {
  try {
    const list = await getList();
    const newList = [...list, { id: uuid.v4(), name }];
    await saveList(newList);
    return true;
  } catch (e) {
    console.error('Error Adding', e);
    return false;
  }
};

export const removeItem = async (id: string) => {
  try {
    const list = await getList();
    const newList = list.filter((item) => item.id !== id);
    await saveList(newList);
    return true;
  } catch (e) {
    console.error('Error Removing', e);
    return false;
  }
};

export const clearAll = async () => {
  try {
    await clearList();
    return true;
  } catch (e) {
    console.error('Error Clearing', e);
    return false;
  }
};
