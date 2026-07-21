#!/bin/bash
# Restore script to reset files back to checkpoint-latest or checkpoint-mark-20260721
echo "Restoring project to checkpoint-mark-20260721..."

if [ -d ".checkpoints/checkpoint-mark-20260721" ]; then
  cp -r .checkpoints/checkpoint-mark-20260721/* .
  git reset --hard checkpoint-latest 2>/dev/null || true
  echo "Successfully restored project to checkpoint-mark-20260721!"
else
  git checkout checkpoint-latest -- .
  echo "Successfully restored from git tag checkpoint-latest!"
fi
