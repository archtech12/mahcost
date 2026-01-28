#!/bin/bash
# Build script for Render deployment

# Install dependencies
npm install

# Build the React app
npm run build

# The built files will be in the dist/ directory
# Render will serve these files statically