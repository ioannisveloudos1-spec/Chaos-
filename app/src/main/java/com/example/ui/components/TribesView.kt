package com.example.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Diversity3
import androidx.compose.material.icons.filled.FormatQuote
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.RecordVoiceOver
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.MythRepository
import com.example.model.MythEntity
import com.example.model.MythTribe
import com.example.ui.theme.EditorialBg
import com.example.ui.theme.EditorialBorder
import com.example.ui.theme.EditorialBorderDark
import com.example.ui.theme.EditorialGold
import com.example.ui.theme.EditorialGoldLight
import com.example.ui.theme.EditorialInk
import com.example.ui.theme.EditorialMuted
import com.example.ui.theme.EditorialSurface
import com.example.ui.theme.EditorialSurfaceElevated

@Composable
fun TribesView(
  onSelectEntityId: (String) -> Unit,
  modifier: Modifier = Modifier
) {
  LazyColumn(
    modifier = modifier
      .fillMaxWidth()
      .background(EditorialBg)
      .padding(horizontal = 16.dp, vertical = 12.dp),
    verticalArrangement = Arrangement.spacedBy(16.dp)
  ) {
    // Introduction card
    item {
      Column(
        modifier = Modifier
          .fillMaxWidth()
          .background(EditorialSurface)
          .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
          .padding(16.dp)
      ) {
        Text(
          text = "ΤΑ ΑΡΧΑΙΑ ΕΛΛΗΝΙΚΑ ΦΥΛΑ",
          style = MaterialTheme.typography.headlineMedium,
          fontFamily = FontFamily.Serif,
          fontWeight = FontWeight.Bold,
          color = EditorialInk
        )

        Spacer(modifier = Modifier.height(4.dp))

        Text(
          text = "Σύμφωνα με την ελληνική μυθολογική γενεαλογία, ο Έλλην διαίρεσε την επικράτειά του στους τρεις γιους του: Αίολο, Δώρο και Ξούθο (πατέρα του Ίωνα και του Αχαιού). Παράλληλα, από τον Δία και τις θυγατέρες του Δευκαλίωνα προήλθαν οι Γραικοί (μέσω Πανδώρας Β') και οι Μακεδόνες/Μάγνητες (μέσω Θυίας).",
          style = MaterialTheme.typography.bodyLarge,
          fontFamily = FontFamily.Serif,
          lineHeight = 22.sp,
          color = EditorialInk
        )
      }
    }

    // Tribe items
    items(MythRepository.tribes) { tribe ->
      EditorialTribeCard(
        tribe = tribe,
        onViewAncestor = { onSelectEntityId(tribe.ancestorId) }
      )
    }
  }
}

@Composable
fun EditorialTribeCard(
  tribe: MythTribe,
  onViewAncestor: () -> Unit
) {
  Card(
    modifier = Modifier
      .fillMaxWidth()
      .border(1.5.dp, EditorialBorder, RoundedCornerShape(2.dp)),
    shape = RoundedCornerShape(2.dp),
    colors = CardDefaults.cardColors(containerColor = EditorialSurfaceElevated)
  ) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .padding(16.dp)
    ) {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
      ) {
        Column {
          Text(
            text = tribe.name,
            style = MaterialTheme.typography.headlineLarge,
            fontFamily = FontFamily.Serif,
            fontWeight = FontWeight.Black,
            color = EditorialInk
          )

          Text(
            text = "Γενάρχης: ${tribe.ancestor} (Γονείς: ${tribe.father})",
            fontSize = 11.sp,
            fontFamily = FontFamily.Serif,
            fontStyle = FontStyle.Italic,
            color = EditorialGold
          )
        }

        Box(
          modifier = Modifier
            .clip(RoundedCornerShape(2.dp))
            .border(1.dp, EditorialInk, RoundedCornerShape(2.dp))
            .background(EditorialInk)
            .clickable(onClick = onViewAncestor)
            .padding(horizontal = 8.dp, vertical = 4.dp)
        ) {
          Text(
            text = "ΠΡΟΦΙΛ ↗",
            fontSize = 9.sp,
            fontWeight = FontWeight.Bold,
            color = EditorialBg,
            letterSpacing = 0.5.sp
          )
        }
      }

      Spacer(modifier = Modifier.height(10.dp))
      HorizontalDivider(thickness = 0.5.dp, color = EditorialBorder)
      Spacer(modifier = Modifier.height(10.dp))

      // Spread
      Row(verticalAlignment = Alignment.Top) {
        Icon(
          imageVector = Icons.Default.LocationOn,
          contentDescription = null,
          tint = EditorialGold,
          modifier = Modifier.size(16.dp).padding(top = 2.dp)
        )
        Spacer(modifier = Modifier.width(6.dp))
        Column {
          Text(
            text = "ΓΕΩΓΡΑΦΙΚΗ ΕΠΕΚΤΑΣΗ & ΚΟΙΤΙΔΕΣ",
            fontSize = 9.sp,
            fontWeight = FontWeight.Bold,
            color = EditorialGold,
            letterSpacing = 0.8.sp
          )
          Text(
            text = tribe.geographicSpread,
            fontSize = 12.sp,
            fontFamily = FontFamily.Serif,
            color = EditorialInk
          )
        }
      }

      Spacer(modifier = Modifier.height(8.dp))

      // Dialect
      Row(verticalAlignment = Alignment.Top) {
        Icon(
          imageVector = Icons.Default.RecordVoiceOver,
          contentDescription = null,
          tint = EditorialGold,
          modifier = Modifier.size(16.dp).padding(top = 2.dp)
        )
        Spacer(modifier = Modifier.width(6.dp))
        Column {
          Text(
            text = "ΔΙΑΛΕΚΤΟΣ & ΓΛΩΣΣΙΚΗ ΠΑΡΑΔΟΣΗ",
            fontSize = 9.sp,
            fontWeight = FontWeight.Bold,
            color = EditorialGold,
            letterSpacing = 0.8.sp
          )
          Text(
            text = tribe.dialect,
            fontSize = 12.sp,
            fontFamily = FontFamily.Serif,
            color = EditorialInk
          )
        }
      }

      Spacer(modifier = Modifier.height(10.dp))

      // Significance
      Text(
        text = tribe.historicalSignificance,
        fontSize = 12.sp,
        fontFamily = FontFamily.Serif,
        lineHeight = 18.sp,
        color = EditorialMuted
      )

      Spacer(modifier = Modifier.height(10.dp))

      // Ancient snippet
      Box(
        modifier = Modifier
          .fillMaxWidth()
          .background(EditorialBg)
          .border(0.5.dp, EditorialBorder, RoundedCornerShape(2.dp))
          .padding(8.dp)
      ) {
        Text(
          text = tribe.ancientSourceSnippet,
          fontSize = 11.sp,
          fontFamily = FontFamily.Serif,
          fontStyle = FontStyle.Italic,
          color = EditorialInk
        )
      }
    }
  }
}
