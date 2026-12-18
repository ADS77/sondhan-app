import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, FormError, PickerModal, SecondaryButton, SelectInput } from '@/components/ui';
import { getCitiesByDistrict, getDistrictNames, getOtherName } from '@/data/bangladesh-locations';
import { spacing } from '@/theme';

import type { PlaceErrors } from './place';
import type { usePlace } from './use-place';

const toOption = (name: string) => ({ value: name, label: name, otherName: getOtherName(name) });
const DISTRICT_OPTIONS = getDistrictNames().map(toOption);

interface PlaceFieldsProps {
  value: ReturnType<typeof usePlace>;
  detectLabel: string;
  /** Shown once the position of the phone is used. */
  detectedText: string;
  errors?: PlaceErrors;
}

/** District and city pickers, with a button that fills them in from the phone. */
export function PlaceFields({ value, detectLabel, detectedText, errors = {} }: PlaceFieldsProps) {
  const { place, selectDistrict, selectCity, detect, isDetecting, detectError } = value;
  const [openPicker, setOpenPicker] = useState<'district' | 'city' | null>(null);
  const closePicker = () => setOpenPicker(null);

  return (
    <View style={styles.container}>
      <SecondaryButton label={detectLabel} onPress={() => void detect()} loading={isDetecting} fullWidth />
      {detectError && <FormError message={detectError} />}
      {place.coordinates && (
        <AppText variant="bodySmall" color="success" accessibilityLiveRegion="polite">
          {place.city ? detectedText : `${detectedText} Please pick the town below.`}
        </AppText>
      )}

      <View style={styles.row}>
        <SelectInput
          label="District"
          value={place.district}
          onPress={() => setOpenPicker('district')}
          error={errors.district}
          required
          style={styles.field}
        />
        <SelectInput
          label="City/Upazila"
          value={place.city}
          placeholder={place.district ? 'Select' : 'District first'}
          onPress={() => setOpenPicker('city')}
          disabled={!place.district}
          error={errors.city}
          required
          style={styles.field}
        />
      </View>

      <PickerModal
        visible={openPicker === 'district'}
        onClose={closePicker}
        title="Select District"
        options={DISTRICT_OPTIONS}
        searchPlaceholder="Search district"
        selectedValue={place.district || null}
        onSelect={(district) => {
          selectDistrict(district);
          closePicker();
        }}
      />
      <PickerModal
        visible={openPicker === 'city'}
        onClose={closePicker}
        title="Select City/Upazila"
        options={getCitiesByDistrict(place.district).map(toOption)}
        searchPlaceholder={`Search in ${place.district}`}
        selectedValue={place.city || null}
        onSelect={(city) => {
          selectCity(city);
          closePicker();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  field: {
    flex: 1,
  },
});
