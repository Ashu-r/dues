import EmptyState from '@/components/ui/EmptyState';
import SearchBar from '@/components/ui/SearchBar';
import TransactionList from '@/components/ui/TransactionList';
import { useThemeColor } from '@/components/useThemeColor';
import { useThemeHeader } from '@/components/useThemeHeader';
import { usersTable } from '@/db/schema';
import { Transaction, getDuesBetweenUsers } from '@/utils/data/dues';
import { CURRENT_USER_ID, getUser } from '@/utils/data/user';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function AllDuesScreen() {
  const { id } = useLocalSearchParams();
  const userId = parseInt(id as string);
  const { setTitle } = useThemeHeader();
  const backgroundColor = useThemeColor({}, 'screenBackground');
  const mutedColor = useThemeColor({}, 'textMuted');

  const [user, setUser] = useState<typeof usersTable.$inferSelect | null>(null);
  const [dues, setDues] = useState<Transaction[]>([]);
  const [filtered, setFiltered] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useLayoutEffect(() => {
    if (user) {
      setTitle(`${user.name} - All Dues`);
    } else if (loading) {
      setTitle('Loading...');
    } else {
      setTitle('User Not Found');
    }
  }, [user, loading, setTitle]);

  const fetchDues = useCallback(async () => {
    setLoading(true);
    try {
      const userData = await getUser(userId);
      setUser(userData);
      const duesData = await getDuesBetweenUsers(CURRENT_USER_ID, userId);
      setDues(duesData);
    } catch {
      setUser(null);
      setDues([]);
    }
    setLoading(false);
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      fetchDues();
    }, [fetchDues]),
  );

  useEffect(() => {
    let filteredTx = dues;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      filteredTx = filteredTx.filter(
        (tx) =>
          tx.description?.toLowerCase().includes(q) ||
          tx.amount.toString().includes(q),
      );
    }
    setFiltered(filteredTx);
  }, [dues, search]);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor }}>
        <ActivityIndicator
          style={{ marginTop: 32 }}
          size="large"
          color={mutedColor}
        />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor }}>
        <EmptyState
          title="User not found"
          message="No user found for this ID."
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search transactions"
      />
      {filtered.length === 0 ? (
        <EmptyState
          title="No Transactions"
          message={`No transactions found between you and ${user.name}.`}
        />
      ) : (
        <TransactionList transactions={filtered} />
      )}
    </View>
  );
}
