package com.example.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.FormatQuote
import androidx.compose.material.icons.filled.Hub
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Divider
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.example.data.MythRepository
import com.example.model.MythEntity
import com.example.ui.theme.EditorialBg
import com.example.ui.theme.EditorialBorder
import com.example.ui.theme.EditorialBorderDark
import com.example.ui.theme.EditorialGold
import com.example.ui.theme.EditorialGoldLight
import com.example.ui.theme.EditorialInk
import com.example.ui.theme.EditorialMuted
import com.example.ui.theme.EditorialSurfaceElevated
import com.example.ui.theme.EditorialSurfaceMuted

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun EntityDetailDialog(
  entity: MythEntity,
  onDismiss: () -> Unit,
  onSelectEntityId: (String) -> Unit
) {
  Dialog(
    onDismissRequest = onDismiss,
    properties = DialogProperties(usePlatformDefaultWidth = false)
  ) {
    Card(
      modifier = Modifier
        .fillMaxWidth(0.94f)
        .fillMaxHeight(0.88f)
        .border(2.dp, EditorialBorderDark, RoundedCornerShape(2.dp)),
      shape = RoundedCornerShape(2.dp),
      colors = CardDefaults.cardColors(containerColor = EditorialBg)
    ) {
      Column(
        modifier = Modifier
          .fillMaxWidth()
          .verticalScroll(rememberScrollState())
          .padding(20.dp)
      ) {
        // Top action bar
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically
        ) {
          Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
              modifier = Modifier
                .background(EditorialInk)
                .padding(horizontal = 8.dp, vertical = 3.dp)
            ) {
              Text(
                text = entity.category.title.uppercase(),
                fontSize = 9.sp,
                fontWeight = FontWeight.Bold,
                color = EditorialBg,
                letterSpacing = 1.sp
              )
            }
            Spacer(modifier = Modifier.width(8.dp))
            Text(
              text = "ΓΕΝΙΑ ${entity.generationLevel}",
              fontSize = 10.sp,
              fontWeight = FontWeight.Bold,
              color = EditorialGold,
              letterSpacing = 1.sp
            )
          }

          IconButton(
            onClick = onDismiss,
            modifier = Modifier.size(28.dp)
          ) {
            Icon(
              imageVector = Icons.Default.Close,
              contentDescription = "Close",
              tint = EditorialInk
            )
          }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Title and Epithet
        Text(
          text = entity.name,
          style = MaterialTheme.typography.displayLarge,
          fontFamily = FontFamily.Serif,
          fontWeight = FontWeight.Black,
          color = EditorialInk
        )

        Text(
          text = entity.epithet,
          style = MaterialTheme.typography.titleMedium,
          fontFamily = FontFamily.Serif,
          fontStyle = FontStyle.Italic,
          color = EditorialGold
        )

        Spacer(modifier = Modifier.height(6.dp))

        Text(
          text = entity.subtitle,
          style = MaterialTheme.typography.bodyMedium,
          color = EditorialMuted
        )

        Spacer(modifier = Modifier.height(14.dp))
        HorizontalDivider(thickness = 1.dp, color = EditorialBorder)
        Spacer(modifier = Modifier.height(14.dp))

        // Genealogy Relationships Table
        Column(
          modifier = Modifier
            .fillMaxWidth()
            .background(EditorialSurfaceElevated)
            .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
            .padding(14.dp),
          verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
          Text(
            text = "ΓΕΝΕΑΛΟΓΙΚΕΣ ΣΥΝΔΕΣΕΙΣ",
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = EditorialInk,
            letterSpacing = 1.sp
          )

          // Parents
          Column {
            Text(
              text = "ΓΟΝΕΙΣ / ΠΡΟΕΛΕΥΣΗ",
              fontSize = 9.sp,
              fontWeight = FontWeight.Bold,
              color = EditorialGold,
              letterSpacing = 0.8.sp
            )
            Text(
              text = entity.parentsDisplay,
              fontSize = 13.sp,
              fontFamily = FontFamily.Serif,
              color = EditorialInk,
              fontWeight = FontWeight.Medium
            )

            // Clickable parent chips
            if (entity.parentIds.isNotEmpty()) {
              Spacer(modifier = Modifier.height(4.dp))
              FlowRow(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
              ) {
                entity.parentIds.forEach { pId ->
                  val parent = MythRepository.getEntityById(pId)
                  if (parent != null) {
                    Box(
                      modifier = Modifier
                        .clip(RoundedCornerShape(2.dp))
                        .border(1.dp, EditorialGold, RoundedCornerShape(2.dp))
                        .background(EditorialGoldLight)
                        .clickable { onSelectEntityId(pId) }
                        .padding(horizontal = 6.dp, vertical = 2.dp)
                    ) {
                      Text(
                        text = "↗ ${parent.name}",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = EditorialInk
                      )
                    }
                  }
                }
              }
            }
          }

          HorizontalDivider(thickness = 0.5.dp, color = EditorialBorder)

          // Consort
          Column {
            Text(
              text = "ΣΥΖΥΓΟΣ / ΣΥΝΤΡΟΦΟΣ",
              fontSize = 9.sp,
              fontWeight = FontWeight.Bold,
              color = EditorialGold,
              letterSpacing = 0.8.sp
            )
            Text(
              text = entity.consortDisplay,
              fontSize = 13.sp,
              fontFamily = FontFamily.Serif,
              color = EditorialInk
            )
          }

          HorizontalDivider(thickness = 0.5.dp, color = EditorialBorder)

          // Offspring
          Column {
            Text(
              text = "ΤΕΚΝΑ / ΑΠΟΓΟΝΟΙ",
              fontSize = 9.sp,
              fontWeight = FontWeight.Bold,
              color = EditorialGold,
              letterSpacing = 0.8.sp
            )
            Text(
              text = entity.childrenDisplay,
              fontSize = 13.sp,
              fontFamily = FontFamily.Serif,
              color = EditorialInk,
              fontWeight = FontWeight.Medium
            )

            // Clickable child chips
            if (entity.childrenIds.isNotEmpty()) {
              Spacer(modifier = Modifier.height(4.dp))
              FlowRow(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
              ) {
                entity.childrenIds.forEach { cId ->
                  val child = MythRepository.getEntityById(cId)
                  if (child != null) {
                    Box(
                      modifier = Modifier
                        .clip(RoundedCornerShape(2.dp))
                        .border(1.dp, EditorialBorderDark, RoundedCornerShape(2.dp))
                        .background(EditorialSurfaceMuted)
                        .clickable { onSelectEntityId(cId) }
                        .padding(horizontal = 6.dp, vertical = 2.dp)
                    ) {
                      Text(
                        text = "↘ ${child.name}",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = EditorialInk
                      )
                    }
                  }
                }
              }
            }
          }

          // Graph Relations in Network
          val graphRelations = MythRepository.getRelationsForEntity(entity.id)
          if (graphRelations.isNotEmpty()) {
            HorizontalDivider(thickness = 0.5.dp, color = EditorialBorder)

            Column {
              Text(
                text = "ΔΙΚΤΥΟ ΣΧΕΣΕΩΝ (${graphRelations.size})",
                fontSize = 9.sp,
                fontWeight = FontWeight.Bold,
                color = EditorialGold,
                letterSpacing = 0.8.sp
              )
              Spacer(modifier = Modifier.height(4.dp))
              FlowRow(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
              ) {
                graphRelations.forEach { rel ->
                  val targetId = if (rel.fromId == entity.id) rel.toId else rel.fromId
                  val targetEntity = MythRepository.getEntityById(targetId)
                  if (targetEntity != null) {
                    val relColor = Color(rel.type.colorHex)
                    Box(
                      modifier = Modifier
                        .clip(RoundedCornerShape(2.dp))
                        .border(1.dp, relColor.copy(alpha = 0.6f), RoundedCornerShape(2.dp))
                        .background(EditorialSurfaceElevated)
                        .clickable { onSelectEntityId(targetId) }
                        .padding(horizontal = 6.dp, vertical = 3.dp)
                    ) {
                      Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                          modifier = Modifier
                            .size(5.dp)
                            .clip(CircleShape)
                            .background(relColor)
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(
                          text = "${rel.type.shortLabel}: ${targetEntity.name}",
                          fontSize = 9.sp,
                          fontWeight = FontWeight.Bold,
                          color = EditorialInk
                        )
                      }
                    }
                  }
                }
              }
            }
          }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Narrative Section

        Text(
          text = "ΜΥΘΟΛΟΓΙΚΗ ΕΞΙΣΤΟΡΗΣΗ",
          fontSize = 11.sp,
          fontWeight = FontWeight.Bold,
          color = EditorialInk,
          letterSpacing = 1.sp
        )

        Spacer(modifier = Modifier.height(6.dp))

        Text(
          text = entity.description,
          style = MaterialTheme.typography.bodyLarge,
          lineHeight = 22.sp,
          color = EditorialInk
        )

        Spacer(modifier = Modifier.height(12.dp))

        // Significance box
        Box(
          modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
            .background(EditorialSurfaceElevated)
            .padding(12.dp)
        ) {
          Column {
            Text(
              text = "ΣΗΜΑΣΙΑ ΣΤΗ ΓΕΝΕΑΛΟΓΙΑ ΤΟΥ ΕΛΛΗΝΟΣ",
              fontSize = 10.sp,
              fontWeight = FontWeight.Bold,
              color = EditorialGold,
              letterSpacing = 1.sp
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
              text = entity.genealogyNarrative,
              style = MaterialTheme.typography.bodyMedium,
              color = EditorialInk
            )
          }
        }

        // Ancient Quotes
        if (entity.ancientQuotes.isNotEmpty()) {
          Spacer(modifier = Modifier.height(16.dp))
          Text(
            text = "ΑΡΧΑΙΕΣ ΠΗΓΕΣ & ΑΠΟΣΠΑΣΜΑΤΑ",
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = EditorialInk,
            letterSpacing = 1.sp
          )
          Spacer(modifier = Modifier.height(8.dp))

          entity.ancientQuotes.forEach { quote ->
            Column(
              modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 10.dp)
                .background(EditorialSurfaceElevated)
                .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
                .padding(12.dp)
            ) {
              Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                  imageVector = Icons.Default.FormatQuote,
                  contentDescription = "Quote",
                  tint = EditorialGold,
                  modifier = Modifier.size(16.dp)
                )
                Spacer(modifier = Modifier.width(4.dp))
                Text(
                  text = "${quote.author} — ${quote.work}",
                  fontSize = 11.sp,
                  fontWeight = FontWeight.Bold,
                  color = EditorialInk
                )
              }

              Spacer(modifier = Modifier.height(6.dp))

              Text(
                text = quote.ancientGreekText,
                fontSize = 12.sp,
                fontFamily = FontFamily.Serif,
                fontStyle = FontStyle.Italic,
                lineHeight = 18.sp,
                color = EditorialInk
              )

              Spacer(modifier = Modifier.height(6.dp))

              Text(
                text = quote.translation,
                fontSize = 11.sp,
                fontFamily = FontFamily.Serif,
                lineHeight = 16.sp,
                color = EditorialMuted
              )
            }
          }
        }

        // Key Attributes
        if (entity.keyAttributes.isNotEmpty()) {
          Spacer(modifier = Modifier.height(12.dp))
          FlowRow(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
          ) {
            entity.keyAttributes.forEach { attr ->
              Box(
                modifier = Modifier
                  .background(EditorialGoldLight)
                  .border(0.5.dp, EditorialGold, RoundedCornerShape(2.dp))
                  .padding(horizontal = 8.dp, vertical = 3.dp)
              ) {
                Text(
                  text = "#$attr",
                  fontSize = 10.sp,
                  fontWeight = FontWeight.Medium,
                  color = EditorialInk
                )
              }
            }
          }
        }

        Spacer(modifier = Modifier.height(16.dp))
      }
    }
  }
}
