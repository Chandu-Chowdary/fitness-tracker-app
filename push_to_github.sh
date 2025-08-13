#!/bin/bash

# Script to push Fitness Tracker to GitHub
echo "Fitness Tracker - GitHub Push Script"
echo "===================================="

# Check if remote URL is provided as argument
if [ -z "$1" ]; then
    echo "Usage: ./push_to_github.sh <github-repository-url>"
    echo ""
    echo "Steps to get the repository URL:"
    echo "1. Go to https://github.com/new"
    echo "2. Create a new repository named 'fitness-tracker' (or your preferred name)"
    echo "3. Copy the repository URL (e.g., https://github.com/yourusername/fitness-tracker.git)"
    echo "4. Run this script with the URL as argument"
    exit 1
fi

REPO_URL=$1

echo "Adding remote origin: $REPO_URL"
git remote add origin $REPO_URL

echo "Pushing to GitHub..."
git push -u origin master

echo "Done! Your Fitness Tracker app is now on GitHub."
echo "Repository URL: $REPO_URL"

