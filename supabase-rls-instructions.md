# Supabase RLS Policy Setup - Visual Guide

## For mood_entries table:

1. **Click "Create Policy"** 
2. **Select "ALL"** (not SELECT)
3. **Policy Name**: "Allow all operations"
4. **Target Roles**: Leave as "Defaults to all (public) roles if none selected"
5. **USING expression**: `true`
6. **WITH CHECK expression**: `true`
7. **Click "Save policy"**

## For users table:

1. **Go to users table** in the RLS policies section
2. **Click "Create Policy"**
3. **Select "ALL"** 
4. **Policy Name**: "Allow all operations"
5. **USING expression**: `true`
6. **WITH CHECK expression**: `true`
7. **Click "Save policy"**

## What NOT to do:
- Don't paste SQL statements like "CREATE POLICY..." in the interface
- Don't use SELECT operation type
- Just put `true` in the expression boxes

## After both policies are created:
- Test with a check-in
- Data should appear in mood_entries table
- Users will be automatically created as needed