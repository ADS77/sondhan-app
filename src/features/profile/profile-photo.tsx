import { useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet } from 'react-native';

import { toApiError } from '@/api/errors';
import { AppText } from '@/components/ui';
import { pickProfilePhoto } from '@/features/documents/pick-file';
import { useMyPhotoUrl, usePickAndUpload } from '@/features/documents/use-documents';
import { colors, radii } from '@/theme';

const PHOTO_SIZE = 72;

/** The user's own photo, or their initials. Tapping it chooses a new one. */
export function ProfilePhoto({ initials }: { initials: string }) {
  const { data: photoUrl } = useMyPhotoUrl();
  const upload = usePickAndUpload('PROFILE_PHOTO');
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const showsPhoto = !!photoUrl && photoUrl !== brokenUrl;

  const choosePhoto = () => {
    upload.mutate(pickProfilePhoto, {
      onError: (error) => Alert.alert('Could not save your photo', toApiError(error).message),
    });
  };

  return (
    <Pressable
      style={styles.circle}
      onPress={choosePhoto}
      disabled={upload.isPending}
      accessibilityRole="button"
      accessibilityLabel={showsPhoto ? 'Change profile photo' : 'Add a profile photo'}
      accessibilityState={{ busy: upload.isPending }}
    >
      {upload.isPending ? (
        <ActivityIndicator color={colors.primary} />
      ) : showsPhoto ? (
        <Image source={{ uri: photoUrl }} style={styles.image} onError={() => setBrokenUrl(photoUrl)} />
      ) : (
        <>
          <AppText variant="h1" color="primaryDark">
            {initials}
          </AppText>
          <AppText variant="caption" color="primaryDark">
            Add photo
          </AppText>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: radii.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
  },
});
