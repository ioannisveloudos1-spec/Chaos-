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
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.MenuBook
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
import com.example.model.MythCategory
import com.example.model.MythEntity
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
fun ChaptersView(
  onSelectEntity: (MythEntity) -> Unit,
  modifier: Modifier = Modifier
) {
  LazyColumn(
    modifier = modifier
      .fillMaxWidth()
      .background(EditorialBg)
      .padding(horizontal = 16.dp, vertical = 12.dp),
    verticalArrangement = Arrangement.spacedBy(20.dp)
  ) {
    MythCategory.values().forEach { category ->
      val entities = MythRepository.getEntitiesByCategory(category)

      item {
        EditorialChapterSection(
          category = category,
          entities = entities,
          onSelectEntity = onSelectEntity
        )
      }
    }
  }
}

@Composable
fun EditorialChapterSection(
  category: MythCategory,
  entities: List<MythEntity>,
  onSelectEntity: (MythEntity) -> Unit
) {
  Column(
    modifier = Modifier
      .fillMaxWidth()
      .background(EditorialSurface)
      .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
      .padding(16.dp)
  ) {
    // Chapter Header
    Row(
      modifier = Modifier.fillMaxWidth(),
      horizontalArrangement = Arrangement.SpaceBetween,
      verticalAlignment = Alignment.Top
    ) {
      Column(modifier = Modifier.weight(1f)) {
        Text(
          text = category.romanNumber,
          style = MaterialTheme.typography.displayLarge,
          fontFamily = FontFamily.Serif,
          fontWeight = FontWeight.Black,
          color = EditorialBorderDark,
          lineHeight = 30.sp
        )

        Spacer(modifier = Modifier.height(2.dp))

        Text(
          text = category.title.uppercase(),
          style = MaterialTheme.typography.headlineMedium,
          fontFamily = FontFamily.Serif,
          fontWeight = FontWeight.Bold,
          color = EditorialInk
        )

        Spacer(modifier = Modifier.height(4.dp))

        Text(
          text = category.description,
          style = MaterialTheme.typography.bodyMedium,
          fontFamily = FontFamily.Serif,
          color = EditorialMuted
        )
      }
    }

    Spacer(modifier = Modifier.height(12.dp))
    HorizontalDivider(thickness = 1.dp, color = EditorialBorder)
    Spacer(modifier = Modifier.height(12.dp))

    // Entities List in this Chapter
    Column(
      verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
      entities.forEach { entity ->
        EditorialChapterEntityItem(
          entity = entity,
          onClick = { onSelectEntity(entity) }
        )
      }
    }
  }
}

@Composable
fun EditorialChapterEntityItem(
  entity: MythEntity,
  onClick: () -> Unit
) {
  val isProminent = entity.id == "hellen" || entity.id == "graecus" || entity.id == "zeus" || entity.id == "deucalion" || entity.id == "prometheus"

  Card(
    modifier = Modifier
      .fillMaxWidth()
      .border(
        width = if (isProminent) 1.5.dp else 1.dp,
        color = if (isProminent) EditorialBorderDark else EditorialBorder,
        shape = RoundedCornerShape(2.dp)
      )
      .clickable(onClick = onClick),
    shape = RoundedCornerShape(2.dp),
    colors = CardDefaults.cardColors(
      containerColor = if (isProminent) EditorialGoldLight else EditorialSurfaceElevated
    )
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

          if (isProminent) {
            Spacer(modifier = Modifier.width(6.dp))
            Box(
              modifier = Modifier
                .background(EditorialInk)
                .padding(horizontal = 5.dp, vertical = 1.dp)
            ) {
              Text(
                text = "ΚΕΝΤΡΙΚΟΣ",
                fontSize = 7.sp,
                fontWeight = FontWeight.Bold,
                color = EditorialBg,
                letterSpacing = 0.5.sp
              )
            }
          }
        }

        Text(
          text = entity.epithet,
          fontSize = 11.sp,
          fontFamily = FontFamily.Serif,
          fontStyle = FontStyle.Italic,
          color = EditorialGold
        )

        Spacer(modifier = Modifier.height(2.dp))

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
        tint = EditorialGold,
        modifier = Modifier.size(18.dp)
      )
    }
  }
}
