#!/bin/bash

# Base URL
BASE_URL="https://fruitfulvineschools.netlify.app"

# Logos
echo "Downloading logos..."
curl -o "public/assets/logos/Fruitful-Logo-1-300x240.png" "$BASE_URL/Fruitful-Logo-1-300x240.png"
curl -o "public/assets/logos/Fruitful-Logo-2-300x240.png" "$BASE_URL/Fruitful-Logo-2-300x240.png"
curl -o "public/assets/logos/favicon.png" "$BASE_URL/favicon.png"
curl -o "public/assets/logos/fav.png" "$BASE_URL/fav.png"

# Programs
echo "Downloading program images..."
curl -o "public/assets/images/programs/creche.png" "$BASE_URL/creche.png"
curl -o "public/assets/images/programs/nursery.png" "$BASE_URL/nursery.png"
curl -o "public/assets/images/programs/primary.png" "$BASE_URL/primary.png"
curl -o "public/assets/images/programs/college.png" "$BASE_URL/college.png"
curl -o "public/assets/images/programs/team.png" "$BASE_URL/team.png"
curl -o "public/assets/images/programs/environmental-program.png" "$BASE_URL/environmental-program.png"

# Announcements
echo "Downloading announcements..."
curl -o "public/assets/images/announcements/EnrollA.png" "$BASE_URL/EnrollA.png"
curl -o "public/assets/images/announcements/entrance-exam.png" "$BASE_URL/entrance-exam.png"
curl -o "public/assets/images/announcements/bece-result.png" "$BASE_URL/bece-result.png"

# Gallery
echo "Downloading gallery images..."
for i in $(seq -f "%02g" 1 49); do
    curl -o "public/assets/images/gallery/g-$i.png" "$BASE_URL/g-$i.png"
done

echo "Download complete!"
