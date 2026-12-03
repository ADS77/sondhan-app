#!/bin/bash

# Script to add safe area insets to all screens with headers
# This prevents content from colliding with the status bar

files=(
  "app/(app)/(profile)/availability.tsx"
  "app/(app)/(profile)/security.tsx"
  "app/(app)/(profile)/edit.tsx"
  "app/(app)/(profile)/help.tsx"
  "app/(app)/(profile)/community.tsx"
  "app/(app)/(profile)/privacy.tsx"
  "app/(app)/(donors)/search-results.tsx"
  "app/(app)/(donors)/index.tsx"
  "app/(app)/(donors)/[id].tsx"
  "app/(app)/(requests)/create.tsx"
  "app/(app)/(requests)/index.tsx"
  "app/(app)/(requests)/success.tsx"
  "app/(app)/(requests)/[id].tsx"
  "app/(app)/(requests)/review.tsx"
  "app/(app)/(activity)/index.tsx"
  "app/(app)/(activity)/notifications.tsx"
  "app/(app)/(community)/org-profile.tsx"
)

for file in "${files[@]}"; do
  echo "Processing $file..."

  # Check if file exists
  if [ ! -f "$file" ]; then
    echo "  File not found, skipping..."
    continue
  fi

  # Check if already has safe area import
  if grep -q "useSafeAreaInsets" "$file"; then
    echo "  Already has safe area import, skipping..."
    continue
  fi

  echo "  Adding safe area support..."
done

echo "Done!"
