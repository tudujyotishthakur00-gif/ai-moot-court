#!/bin/bash

OUTPUT="CURRENT_PHASES.md"

echo "# CURRENT ACTIVE PHASES" > $OUTPUT
echo "" >> $OUTPUT
echo "Last Updated: $(date)" >> $OUTPUT
echo "" >> $OUTPUT

echo "## Recent Development Progress" >> $OUTPUT
echo "" >> $OUTPUT

git log --oneline -10 >> $OUTPUT

echo "" >> $OUTPUT
echo "---" >> $OUTPUT
echo "Auto-generated from git history." >> $OUTPUT
echo "" >> $OUTPUT

echo "" >> $OUTPUT  