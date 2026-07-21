#!/bin/bash
# Checkpoint creation script
TAG_NAME="checkpoint-$(date +%Y%m%d_%H%M%S)"
echo "Creating checkpoint: $TAG_NAME"

git add -A
git commit -m "Checkpoint: $TAG_NAME" || true
git tag -a "$TAG_NAME" -m "Checkpoint tag $TAG_NAME"

mkdir -p ".checkpoints/$TAG_NAME"
cp -r src index.html package.json vite.config.ts tsconfig.json metadata.json firestore.rules .env.example ".checkpoints/$TAG_NAME/" 2>/dev/null || true

echo "Successfully created checkpoint $TAG_NAME!"
