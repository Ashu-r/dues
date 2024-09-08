import createStorage from '@/utils/storage';

const STORAGE_KEY = '@openSplit:MainList';

export interface IItem {
  id: number;
  name: string;
}

const mainStorage = createStorage<IItem[]>(STORAGE_KEY);

export const saveList = mainStorage.storeData;

export const getList = mainStorage.getData;

export const updateItem = async (id: number, newItem: IItem) => {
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

export const addItem = async (item: IItem) => {
  try {
    const list = await getList();
    const newList = [...list, item];
    await saveList(newList);
    return true;
  } catch (e) {
    console.error('Error Adding', e);
    return false;
  }
};

export const removeItem = async (id: number) => {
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
