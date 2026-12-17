import { useRouter } from 'expo-router';
import { useState } from 'react';

import { AppInput, PrimaryButton } from '@/components/ui';
import { AdminForm } from '@/features/admin/admin-form';
import { useFindPerson } from '@/features/admin/use-admin';
import { isValidIdentifier, normalizeIdentifier } from '@/features/auth/identifier';

/** Finds the person whose points or account an admin wants to see. */
export default function PeopleScreen() {
  const router = useRouter();
  const search = useFindPerson();
  const [text, setText] = useState('');
  const identifier = normalizeIdentifier(text);
  const canSearch = isValidIdentifier(identifier);

  const find = () => {
    if (!canSearch) return;
    search.mutate(identifier, {
      onSuccess: (person) => router.push(`/(profile)/admin/person/${person.userId}` as any),
    });
  };

  return (
    <AdminForm title="Find someone" error={search.error}>
      <AppInput
        label="Email or phone number"
        value={text}
        onChangeText={setText}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        returnKeyType="search"
        onSubmitEditing={find}
        helperText="Enter it completely, as on the account."
      />
      <PrimaryButton label="Find" onPress={find} loading={search.isPending} disabled={!canSearch} fullWidth />
    </AdminForm>
  );
}
