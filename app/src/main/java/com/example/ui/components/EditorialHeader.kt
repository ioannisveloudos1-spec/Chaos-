package com.example.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountTree
import androidx.compose.material.icons.filled.AutoStories
import androidx.compose.material.icons.filled.Clear
import androidx.compose.material.icons.filled.Diversity3
import androidx.compose.material.icons.filled.FormatQuote
import androidx.compose.material.icons.filled.Hub
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.EditorialBg
import com.example.ui.theme.EditorialBorder
import com.example.ui.theme.EditorialBorderDark
import com.example.ui.theme.EditorialGold
import com.example.ui.theme.EditorialInk
import com.example.ui.theme.EditorialMuted
import com.example.ui.theme.EditorialSurfaceElevated

enum class AppViewMode(val title: String, val icon: ImageVector) {
  TREE("Γενεαλογικό Δέντρο", Icons.Default.AccountTree),
  GRAPH("Δίκτυο Σχέσεων", Icons.Default.Hub),
  CHAPTERS("Εποχές & Θεοί", Icons.Default.AutoStories),
  TRIBES("Τα Ελληνικά Φύλα", Icons.Default.Diversity3),
  SOURCES("Αρχαίες Πηγές", Icons.Default.FormatQuote)
}


@Composable
fun EditorialHeader(
  currentMode: AppViewMode,
  onModeSelected: (AppViewMode) -> Unit,
  searchQuery: String,
  onSearchQueryChanged: (String) -> Unit,
  modifier: Modifier = Modifier
) {
  Column(
    modifier = modifier
      .fillMaxWidth()
      .background(EditorialBg)
  ) {
    // Top Bar with book publication title
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 16.dp, vertical = 14.dp)
    ) {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
      ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
          Box(
            modifier = Modifier
              .background(EditorialGold)
              .padding(horizontal = 6.dp, vertical = 2.dp)
          ) {
            Text(
              text = "ΤΟΜΟΣ Ι",
              fontSize = 9.sp,
              fontWeight = FontWeight.Bold,
              color = EditorialBg,
              letterSpacing = 1.5.sp,
              fontFamily = FontFamily.SansSerif
            )
          }
          Spacer(modifier = Modifier.width(8.dp))
          Text(
            text = "ΙΣΤΟΡΙΑ & ΜΥΘΟΛΟΓΙΑ",
            style = MaterialTheme.typography.labelSmall,
            color = EditorialGold,
            letterSpacing = 1.8.sp
          )
        }

        Text(
          text = "ΑΡΧΕΙΟΝ",
          fontSize = 10.sp,
          fontFamily = FontFamily.Serif,
          color = EditorialMuted,
          letterSpacing = 1.sp
        )
      }

      Spacer(modifier = Modifier.height(4.dp))

      Text(
        text = "Η ΓΕΝΕΑΛΟΓΙΑ ΤΩΝ ΕΛΛΗΝΩΝ",
        style = MaterialTheme.typography.headlineLarge,
        fontFamily = FontFamily.Serif,
        fontWeight = FontWeight.Black,
        color = EditorialInk,
        letterSpacing = (-0.3).sp
      )

      Text(
        text = "Από το Χάος και τους Τιτάνες στον Έλληνα, τον Γραικό και την Ανθρωπότητα",
        style = MaterialTheme.typography.bodyMedium,
        color = EditorialMuted,
        fontFamily = FontFamily.Serif
      )
    }

    // Classic Double Divider
    Column(modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp)) {
      Box(
        modifier = Modifier
          .fillMaxWidth()
          .height(2.dp)
          .background(EditorialBorderDark)
      )
      Spacer(modifier = Modifier.height(2.dp))
      Box(
        modifier = Modifier
          .fillMaxWidth()
          .height(1.dp)
          .background(EditorialBorder)
      )
    }

    Spacer(modifier = Modifier.height(10.dp))

    // Search bar with clean editorial look
    Box(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 16.dp)
    ) {
      OutlinedTextField(
        value = searchQuery,
        onValueChange = onSearchQueryChanged,
        placeholder = {
          Text(
            "Αναζήτηση θεού, ήρωα, πηγής (π.χ. Έλλην, Γραικός, Χάος, Ησίοδος)...",
            fontSize = 12.sp,
            color = EditorialMuted,
            fontFamily = FontFamily.Serif
          )
        },
        leadingIcon = {
          Icon(
            imageVector = Icons.Default.Search,
            contentDescription = "Search",
            tint = EditorialGold,
            modifier = Modifier.size(18.dp)
          )
        },
        trailingIcon = {
          if (searchQuery.isNotEmpty()) {
            IconButton(onClick = { onSearchQueryChanged("") }) {
              Icon(
                imageVector = Icons.Default.Clear,
                contentDescription = "Clear",
                tint = EditorialInk,
                modifier = Modifier.size(16.dp)
              )
            }
          }
        },
        singleLine = true,
        colors = OutlinedTextFieldDefaults.colors(
          focusedContainerColor = EditorialSurfaceElevated,
          unfocusedContainerColor = EditorialSurfaceElevated,
          focusedBorderColor = EditorialBorderDark,
          unfocusedBorderColor = EditorialBorder,
          focusedTextColor = EditorialInk,
          unfocusedTextColor = EditorialInk
        ),
        modifier = Modifier
          .fillMaxWidth()
          .height(48.dp)
      )
    }

    Spacer(modifier = Modifier.height(10.dp))

    // Navigation Tabs
    Row(
      modifier = Modifier
        .fillMaxWidth()
        .horizontalScroll(rememberScrollState())
        .padding(horizontal = 16.dp),
      horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
      AppViewMode.values().forEach { mode ->
        val isSelected = mode == currentMode
        Row(
          modifier = Modifier
            .clip(RoundedCornerShape(4.dp))
            .border(
              width = if (isSelected) 1.5.dp else 1.dp,
              color = if (isSelected) EditorialInk else EditorialBorder,
              shape = RoundedCornerShape(4.dp)
            )
            .background(if (isSelected) EditorialInk else EditorialSurfaceElevated)
            .clickable { onModeSelected(mode) }
            .padding(horizontal = 12.dp, vertical = 7.dp),
          verticalAlignment = Alignment.CenterVertically
        ) {
          Icon(
            imageVector = mode.icon,
            contentDescription = mode.title,
            tint = if (isSelected) EditorialBg else EditorialGold,
            modifier = Modifier.size(15.dp)
          )
          Spacer(modifier = Modifier.width(6.dp))
          Text(
            text = mode.title.uppercase(),
            fontSize = 11.sp,
            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
            color = if (isSelected) EditorialBg else EditorialInk,
            letterSpacing = 0.8.sp,
            fontFamily = FontFamily.SansSerif
          )
        }
      }
    }

    Spacer(modifier = Modifier.height(8.dp))
  }
}
