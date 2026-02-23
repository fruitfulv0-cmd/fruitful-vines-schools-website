#!/bin/bash

# Usage: ./export_code.sh <relative_path> [output_file]

# Check if path is provided
if [ -z "$1" ]; then
  echo "Usage: $0 <relative_path> [output_file]"
  exit 1
fi

TARGET_DIR="$1"

# Ensure output directory exists
EXPORT_DIR="code-exports"
mkdir -p "$EXPORT_DIR"

# Generate slug-based filename if not provided
if [ -z "$2" ]; then
  # Remove trailing slashes, replace remaining slashes/dots with dashes
  SLUG=$(echo "$TARGET_DIR" | sed 's/\/*$//' | sed 's/[\/\.]/-/g')
  OUTPUT_FILE="${EXPORT_DIR}/${SLUG}.txt"
else
  OUTPUT_FILE="${EXPORT_DIR}/$2"
fi

# Check if directory exists
if [ ! -d "$TARGET_DIR" ]; then
  echo "Error: Directory '$TARGET_DIR' does not exist."
  exit 1
fi

# Clear output file if it exists
> "$OUTPUT_FILE"

echo "Exporting code from $TARGET_DIR to $OUTPUT_FILE..."

# Find all files, excluding common ignore directories and binary files
# Using -I in grep to skip binary files
find "$TARGET_DIR" -type f \
  -not -path "*/node_modules/*" \
  -not -path "*/.git/*" \
  -not -path "*/.next/*" \
  -not -path "*/dist/*" \
  -not -path "*/build/*" \
  -not -path "*.png" \
  -not -path "*.jpg" \
  -not -path "*.jpeg" \
  -not -path "*.gif" \
  -not -path "*.ico" \
  -not -path "*.svg" \
  -not -path "*.woff*" \
  -not -path "*.ttf" \
  -not -path "*.eot" \
  -not -path "*.zip" \
  -not -path "*.tar.gz" \
  -not -path "*.pdf" \
  | while read -r file; do
    # Check if it's a text file using grep -I
    if grep -Iq . "$file"; then
        echo "--- FILE: $file ---" >> "$OUTPUT_FILE"
        cat "$file" >> "$OUTPUT_FILE"
        echo -e "\n\n" >> "$OUTPUT_FILE"
    else
        echo "Skipping binary file: $file"
    fi
done

echo "Done! Code exported to $OUTPUT_FILE"
