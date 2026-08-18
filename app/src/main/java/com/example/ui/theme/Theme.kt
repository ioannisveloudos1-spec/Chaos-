package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val EditorialColorScheme =
  lightColorScheme(
    primary = EditorialInk,
    onPrimary = EditorialBg,
    primaryContainer = EditorialSurface,
    onPrimaryContainer = EditorialInk,
    secondary = EditorialGold,
    onSecondary = EditorialBg,
    secondaryContainer = EditorialGoldLight,
    onSecondaryContainer = EditorialInk,
    tertiary = MythCrimson,
    onTertiary = EditorialBg,
    background = EditorialBg,
    onBackground = EditorialInk,
    surface = EditorialSurfaceElevated,
    onSurface = EditorialInk,
    surfaceVariant = EditorialSurface,
    onSurfaceVariant = EditorialMuted,
    outline = EditorialBorder,
    outlineVariant = EditorialBorderSubtle,
  )

@Composable
fun MyApplicationTheme(
  content: @Composable () -> Unit,
) {
  MaterialTheme(
    colorScheme = EditorialColorScheme,
    typography = Typography,
    content = content
  )
}

