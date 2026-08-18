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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.SearchOff
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.MythEntity
import com.example.ui.theme.EditorialBg
import com.example.ui.theme.EditorialBorder
import com.example.ui.theme.EditorialBorderDark
import com.example.ui.theme.EditorialGold
import com.example.ui.theme.EditorialInk
import com.example.ui.theme.EditorialMuted
import com.example.ui.theme.EditorialSurfaceElevated

@Composable
fun SearchResultsView(
  query: String,
  entities: List<MythEntity>,
  onSelectEntity: (MythEntity) -> Unit,
  modifier: Modifier = Modifier
) {
  val filteredEntities = entities.filter {
    it.name.contains(query, ignoreCase = true) ||
      it.epithet.contains(query, ignoreCase = true) ||
      it.subtitle.contains(query, ignoreCase = true) ||
      it.description.contains(query, ignoreCase = true) ||
      it.parentsDisplay.contains(query, ignoreCase = true) ||
      it.childrenDisplay.contains(query, ignoreCase = true) ||
      it.ancientQuotes.any { q ->
        q.ancientGreekText.contains(query, ignoreCase = true) ||
          q.author.contains(query, ignoreCase = true) ||
          q.translation.contains(query, ignoreCase = true)
      }
  }

  Column(
    modifier = modifier
      .fillMaxWidth()
      .background(EditorialBg)
      .padding(16.dp)
  ) {
    Text(
      text = "ΑΠΟΤΕΛΕΣΜΑΤΑ ΑΝΑΖΗΤΗΣΗΣ ΓΙΑ «$query» (${filteredEntities.size})",
      style = MaterialTheme.typography.labelSmall,
      color = EditorialGold,
      letterSpacing = 1.2.sp
    )

    Spacer(modifier = Modifier.height(10.dp))
    HorizontalDivider(thickness = 1.dp, color = EditorialBorder)
    Spacer(modifier = Modifier.height(10.dp))

    if (filteredEntities.isEmpty()) {
      Column(
        modifier = Modifier
          .fillMaxWidth()
          .padding(vertical = 40.dp),
        horizontalAlignment = Alignment.CenterHorizontally
      ) {
        Icon(
          imageVector = Icons.Default.SearchOff,
          contentDescription = null,
          tint = EditorialBorderDark,
          modifier = Modifier.padding(bottom = 8.dp)
        )
        Text(
          text = "Δεν βρέθηκαν καταχωρήσεις",
          style = MaterialTheme.typography.titleMedium,
          fontFamily = FontFamily.Serif,
          color = EditorialInk
        )
        Text(
          text = "Δοκιμάστε με άλλο όρο, όπως: Χάος, Γαία, Έλλην, Γραικός, Δευκαλίων, Ίων, Αίολος",
          fontSize = 11.sp,
          color = EditorialMuted,
          fontFamily = FontFamily.Serif
        )
      }
    } else {
      LazyColumn(
        verticalArrangement = Arrangement.spacedBy(8.dp)
      ) {
        items(filteredEntities) { entity ->
          Card(
            modifier = Modifier
              .fillMaxWidth()
              .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
              .clickable { onSelectEntity(entity) },
            shape = RoundedCornerShape(2.dp),
            colors = CardDefaults.cardColors(containerColor = EditorialSurfaceElevated)
          ) {
            Row(
              modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
              horizontalArrangement = Arrangement.SpaceBetween,
              verticalAlignment = Alignment.CenterVertically
            ) {
              Column(modifier = Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                  Text(
                    text = entity.name,
                    style = MaterialTheme.typography.titleLarge,
                    fontFamily = FontFamily.Serif,
                    fontWeight = FontWeight.Bold,
                    color = EditorialInk
                  )
                  Spacer(modifier = Modifier.width(8.dp))
                  Box(
                    modifier = Modifier
                      .background(EditorialBorder)
                      .padding(horizontal = 4.dp, vertical = 1.dp)
                  ) {
                    Text(
                      text = "ΓΕΝΙΑ ${entity.generationLevel}",
                      fontSize = 8.sp,
                      fontWeight = FontWeight.Bold,
                      color = EditorialInk
                    )
                  }
                }

                Text(
                  text = entity.epithet,
                  fontSize = 11.sp,
                  fontFamily = FontFamily.Serif,
                  fontStyle = FontStyle.Italic,
                  color = EditorialGold
                )

                Text(
                  text = entity.subtitle,
                  fontSize = 11.sp,
                  color = EditorialMuted,
                  maxLines = 1
                )
              }

              Icon(
                imageVector = Icons.Default.ChevronRight,
                contentDescription = null,
                tint = EditorialGold
              )
            }
          }
        }
      }
    }
  }
}
