package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AllInclusive
import androidx.compose.material.icons.filled.ArrowForward
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FilterList
import androidx.compose.material.icons.filled.Grain
import androidx.compose.material.icons.filled.Hub
import androidx.compose.material.icons.filled.LinearScale
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.ZoomIn
import androidx.compose.material.icons.filled.ZoomOut
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.MythRepository
import com.example.model.MythCategory
import com.example.model.MythEntity
import com.example.model.MythRelation
import com.example.model.RelationType
import com.example.ui.theme.EditorialBg
import com.example.ui.theme.EditorialBorder
import com.example.ui.theme.EditorialBorderDark
import com.example.ui.theme.EditorialGold
import com.example.ui.theme.EditorialGoldAccent
import com.example.ui.theme.EditorialGoldLight
import com.example.ui.theme.EditorialInk
import com.example.ui.theme.EditorialMuted
import com.example.ui.theme.EditorialSurface
import com.example.ui.theme.EditorialSurfaceElevated
import com.example.ui.theme.MythCrimson
import kotlin.math.cos
import kotlin.math.sin

enum class GraphDisplayMode(val label: String) {
  CANVAS_GRAPH("Οπτικός Γράφος"),
  RELATION_MATRIX("Ευρετήριο Σχέσεων")
}

data class NodePosition(
  val entityId: String,
  val x: Float,
  val y: Float
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun RelationshipGraphView(
  onSelectEntity: (MythEntity) -> Unit,
  modifier: Modifier = Modifier
) {
  var displayMode by remember { mutableStateOf(GraphDisplayMode.CANVAS_GRAPH) }
  var selectedEntityId by remember { mutableStateOf<String?>("hellen") }
  var selectedRelationFilter by remember { mutableStateOf<RelationType?>(null) }
  var selectedCategoryFilter by remember { mutableStateOf<MythCategory?>(null) }

  val activeEntity = selectedEntityId?.let { MythRepository.getEntityById(it) }
  val connectedIds = selectedEntityId?.let { MythRepository.getConnectedEntityIds(it) } ?: emptySet()
  val entityRelations = selectedEntityId?.let { MythRepository.getRelationsForEntity(it) } ?: emptyList()

  Column(
    modifier = modifier
      .fillMaxSize()
      .background(EditorialBg)
  ) {
    // Mode & Filter Ribbon
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .background(EditorialSurface)
        .padding(horizontal = 16.dp, vertical = 8.dp)
    ) {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
      ) {
        Row(
          modifier = Modifier
            .clip(RoundedCornerShape(2.dp))
            .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
        ) {
          GraphDisplayMode.values().forEach { mode ->
            val isSelected = displayMode == mode
            Box(
              modifier = Modifier
                .background(if (isSelected) EditorialInk else EditorialSurfaceElevated)
                .clickable { displayMode = mode }
                .padding(horizontal = 10.dp, vertical = 6.dp)
            ) {
              Text(
                text = mode.label,
                fontSize = 11.sp,
                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                color = if (isSelected) EditorialBg else EditorialInk,
                fontFamily = FontFamily.SansSerif
              )
            }
          }
        }

        Text(
          text = if (selectedEntityId != null) "Επιλεγμένο: ${activeEntity?.name ?: ""}" else "Πατήστε κόμβο για εστίαση",
          fontSize = 10.sp,
          fontFamily = FontFamily.Serif,
          fontStyle = FontStyle.Italic,
          color = EditorialGold
        )
      }

      Spacer(modifier = Modifier.height(8.dp))

      // Filter chips for Relation Types
      Row(
        modifier = Modifier
          .fillMaxWidth()
          .horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(6.dp)
      ) {
        // "All relations" chip
        Box(
          modifier = Modifier
            .clip(RoundedCornerShape(2.dp))
            .border(
              1.dp,
              if (selectedRelationFilter == null) EditorialInk else EditorialBorder,
              RoundedCornerShape(2.dp)
            )
            .background(if (selectedRelationFilter == null) EditorialInk else EditorialSurfaceElevated)
            .clickable { selectedRelationFilter = null }
            .padding(horizontal = 8.dp, vertical = 4.dp)
        ) {
          Text(
            text = "Όλες οι Σχέσεις",
            fontSize = 10.sp,
            fontWeight = FontWeight.SemiBold,
            color = if (selectedRelationFilter == null) EditorialBg else EditorialInk
          )
        }

        RelationType.values().forEach { type ->
          val isSelected = selectedRelationFilter == type
          val typeColor = Color(type.colorHex)
          Box(
            modifier = Modifier
              .clip(RoundedCornerShape(2.dp))
              .border(
                1.dp,
                if (isSelected) typeColor else EditorialBorder,
                RoundedCornerShape(2.dp)
              )
              .background(if (isSelected) typeColor else EditorialSurfaceElevated)
              .clickable {
                selectedRelationFilter = if (isSelected) null else type
              }
              .padding(horizontal = 8.dp, vertical = 4.dp)
          ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
              Box(
                modifier = Modifier
                  .size(6.dp)
                  .clip(CircleShape)
                  .background(if (isSelected) EditorialBg else typeColor)
              )
              Spacer(modifier = Modifier.width(4.dp))
              Text(
                text = type.label,
                fontSize = 10.sp,
                fontWeight = FontWeight.Medium,
                color = if (isSelected) Color.White else EditorialInk
              )
            }
          }
        }
      }
    }

    HorizontalDivider(thickness = 1.dp, color = EditorialBorder)

    if (displayMode == GraphDisplayMode.CANVAS_GRAPH) {
      // Interactive Canvas Network
      Box(
        modifier = Modifier
          .fillMaxWidth()
          .weight(1f)
      ) {
        InteractiveNetworkCanvas(
          selectedEntityId = selectedEntityId,
          relationFilter = selectedRelationFilter,
          onSelectEntityId = { id ->
            selectedEntityId = if (selectedEntityId == id) null else id
          }
        )

        // Reset focus floating button
        if (selectedEntityId != null) {
          Box(
            modifier = Modifier
              .align(Alignment.TopEnd)
              .padding(12.dp)
              .clip(RoundedCornerShape(2.dp))
              .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
              .background(EditorialSurfaceElevated)
              .clickable { selectedEntityId = null }
              .padding(horizontal = 8.dp, vertical = 4.dp)
          ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
              Icon(
                imageVector = Icons.Default.Close,
                contentDescription = null,
                tint = EditorialInk,
                modifier = Modifier.size(12.dp)
              )
              Spacer(modifier = Modifier.width(4.dp))
              Text(
                text = "Καθαρισμός Εστίασης",
                fontSize = 9.sp,
                fontWeight = FontWeight.Bold,
                color = EditorialInk
              )
            }
          }
        }
      }

      // Bottom Focus Inspector Dock
      if (activeEntity != null) {
        ActiveEntityGraphDock(
          entity = activeEntity,
          relations = entityRelations,
          onSelectEntity = onSelectEntity,
          onSelectRelativeId = { selectedEntityId = it }
        )
      }
    } else {
      // Relational Matrix View
      RelationalMatrixView(
        selectedRelationType = selectedRelationFilter,
        onSelectEntity = onSelectEntity,
        onSelectEntityId = { id ->
          selectedEntityId = id
          displayMode = GraphDisplayMode.CANVAS_GRAPH
        }
      )
    }
  }
}

@Composable
fun InteractiveNetworkCanvas(
  selectedEntityId: String?,
  relationFilter: RelationType?,
  onSelectEntityId: (String) -> Unit
) {
  var scale by remember { mutableStateOf(1f) }
  var offsetX by remember { mutableStateOf(0f) }
  var offsetY by remember { mutableStateOf(0f) }

  val entities = MythRepository.entities
  val relations = MythRepository.relations

  // Calculate layered circular layout positions for nodes
  val nodePositions = remember(entities) {
    calculateGraphNodeLayout(entities)
  }

  Box(
    modifier = Modifier
      .fillMaxSize()
      .background(EditorialBg)
      .pointerInput(Unit) {
        detectTransformGestures { _, pan, zoom, _ ->
          scale = (scale * zoom).coerceIn(0.6f, 2.5f)
          offsetX += pan.x
          offsetY += pan.y
        }
      }
  ) {
    Canvas(
      modifier = Modifier
        .fillMaxSize()
        .pointerInput(nodePositions, scale, offsetX, offsetY) {
          detectTapGestures { tapOffset ->
            // Check which node was tapped
            val radiusPx = 28f * scale
            for (node in nodePositions) {
              val canvasX = (node.x * scale) + offsetX
              val canvasY = (node.y * scale) + offsetY
              val dx = tapOffset.x - canvasX
              val dy = tapOffset.y - canvasY
              if (dx * dx + dy * dy <= radiusPx * radiusPx * 1.5f) {
                onSelectEntityId(node.entityId)
                return@detectTapGestures
              }
            }
          }
        }
    ) {
      val centerOffset = Offset(size.width / 2f + offsetX, size.height / 2f + offsetY)

      // Draw Relationship Edges
      relations.forEach { relation ->
        if (relationFilter != null && relation.type != relationFilter) return@forEach

        val fromPos = nodePositions.find { it.entityId == relation.fromId }
        val toPos = nodePositions.find { it.entityId == relation.toId }

        if (fromPos != null && toPos != null) {
          val start = Offset(
            fromPos.x * scale + centerOffset.x,
            fromPos.y * scale + centerOffset.y
          )
          val end = Offset(
            toPos.x * scale + centerOffset.x,
            toPos.y * scale + centerOffset.y
          )

          val isConnectedToSelected = selectedEntityId != null &&
            (relation.fromId == selectedEntityId || relation.toId == selectedEntityId)
          val isAnySelected = selectedEntityId != null

          val edgeColor = when {
            isConnectedToSelected -> Color(relation.type.colorHex)
            isAnySelected -> Color(0xFFE5DDD0).copy(alpha = 0.4f)
            else -> Color(relation.type.colorHex).copy(alpha = 0.45f)
          }

          val strokeWidth = when {
            isConnectedToSelected -> 3.5f * scale
            isAnySelected -> 1f * scale
            else -> 1.8f * scale
          }

          val pathEffect = when (relation.type) {
            RelationType.SPOUSE -> PathEffect.dashPathEffect(floatArrayOf(10f, 6f), 0f)
            RelationType.LOVER -> PathEffect.dashPathEffect(floatArrayOf(6f, 6f), 0f)
            RelationType.CREATION -> PathEffect.dashPathEffect(floatArrayOf(4f, 4f), 0f)
            else -> null
          }

          drawLine(
            color = edgeColor,
            start = start,
            end = end,
            strokeWidth = strokeWidth,
            pathEffect = pathEffect
          )
        }
      }

      // Draw Nodes
      nodePositions.forEach { node ->
        val entity = MythRepository.getEntityById(node.entityId) ?: return@forEach
        val center = Offset(
          node.x * scale + centerOffset.x,
          node.y * scale + centerOffset.y
        )

        val isSelected = selectedEntityId == node.entityId
        val isConnected = selectedEntityId != null && (
          selectedEntityId == node.entityId ||
            relations.any {
              (it.fromId == selectedEntityId && it.toId == node.entityId) ||
                (it.toId == selectedEntityId && it.fromId == node.entityId)
            }
          )

        val isDimmed = selectedEntityId != null && !isConnected

        val nodeRadius = when {
          isSelected -> 26f * scale
          isConnected -> 22f * scale
          else -> 18f * scale
        }

        val nodeBgColor = when {
          isSelected -> EditorialInk
          isConnected -> EditorialGoldAccent
          isDimmed -> Color(0xFFF3ECE0)
          entity.category == MythCategory.PRIMORDIAL -> EditorialBorderDark
          entity.category == MythCategory.TITANS -> Color(0xFF7A6855)
          entity.category == MythCategory.OLYMPIANS -> EditorialGold
          entity.category == MythCategory.HELLEN_GRAECUS -> EditorialInk
          entity.category == MythCategory.HEROES -> MythCrimson
          else -> EditorialSurfaceElevated
        }

        // Outer glow/ring for selected
        if (isSelected) {
          drawCircle(
            color = EditorialGold,
            radius = nodeRadius + 5f * scale,
            center = center,
            style = Stroke(width = 2.5f * scale)
          )
        }

        // Inner solid circle
        drawCircle(
          color = nodeBgColor,
          radius = nodeRadius,
          center = center
        )

        // Border ring
        drawCircle(
          color = if (isSelected) EditorialBg else EditorialBorderDark,
          radius = nodeRadius,
          center = center,
          style = Stroke(width = 1.2f * scale)
        )
      }
    }

    // Overlay Character Labels for visibility
    nodePositions.forEach { node ->
      val entity = MythRepository.getEntityById(node.entityId) ?: return@forEach
      val isSelected = selectedEntityId == node.entityId
      val isConnected = selectedEntityId != null && (
        selectedEntityId == node.entityId ||
          relations.any {
            (it.fromId == selectedEntityId && it.toId == node.entityId) ||
              (it.toId == selectedEntityId && it.fromId == node.entityId)
          }
        )
      val isDimmed = selectedEntityId != null && !isConnected

      val screenX = node.x * scale + (offsetX) + 160.dp.value
      val screenY = node.y * scale + (offsetY) + 180.dp.value

      // Interactive node tag button
      Box(
        modifier = Modifier
          .align(Alignment.Center)
          .padding(
            start = (node.x * scale + offsetX).dp,
            top = (node.y * scale + offsetY + (if (isSelected) 30f else 22f) * scale).dp
          )
          .clickable { onSelectEntityId(node.entityId) }
          .background(
            if (isSelected) EditorialInk else if (isDimmed) Color(0xFFEFE8DB) else EditorialSurfaceElevated,
            RoundedCornerShape(2.dp)
          )
          .border(
            0.5.dp,
            if (isSelected) EditorialGold else EditorialBorder,
            RoundedCornerShape(2.dp)
          )
          .padding(horizontal = 4.dp, vertical = 1.dp)
      ) {
        Text(
          text = entity.name,
          fontSize = if (isSelected) 9.sp else 8.sp,
          fontWeight = if (isSelected || isConnected) FontWeight.Bold else FontWeight.Medium,
          fontFamily = FontFamily.Serif,
          color = if (isSelected) EditorialBg else if (isDimmed) EditorialMuted else EditorialInk
        )
      }
    }

    // Zoom Controls
    Column(
      modifier = Modifier
        .align(Alignment.BottomEnd)
        .padding(12.dp),
      verticalArrangement = Arrangement.spacedBy(4.dp)
    ) {
      Box(
        modifier = Modifier
          .size(32.dp)
          .clip(RoundedCornerShape(2.dp))
          .background(EditorialSurfaceElevated)
          .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
          .clickable { scale = (scale * 1.25f).coerceIn(0.6f, 2.5f) },
        contentAlignment = Alignment.Center
      ) {
        Icon(Icons.Default.ZoomIn, contentDescription = null, tint = EditorialInk, modifier = Modifier.size(18.dp))
      }
      Box(
        modifier = Modifier
          .size(32.dp)
          .clip(RoundedCornerShape(2.dp))
          .background(EditorialSurfaceElevated)
          .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
          .clickable { scale = (scale * 0.8f).coerceIn(0.6f, 2.5f) },
        contentAlignment = Alignment.Center
      ) {
        Icon(Icons.Default.ZoomOut, contentDescription = null, tint = EditorialInk, modifier = Modifier.size(18.dp))
      }
      Box(
        modifier = Modifier
          .size(32.dp)
          .clip(RoundedCornerShape(2.dp))
          .background(EditorialSurfaceElevated)
          .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
          .clickable {
            scale = 1f
            offsetX = 0f
            offsetY = 0f
          },
        contentAlignment = Alignment.Center
      ) {
        Icon(Icons.Default.Refresh, contentDescription = null, tint = EditorialInk, modifier = Modifier.size(16.dp))
      }
    }
  }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ActiveEntityGraphDock(
  entity: MythEntity,
  relations: List<MythRelation>,
  onSelectEntity: (MythEntity) -> Unit,
  onSelectRelativeId: (String) -> Unit
) {
  Card(
    modifier = Modifier
      .fillMaxWidth()
      .border(1.5.dp, EditorialInk, RoundedCornerShape(topStart = 4.dp, topEnd = 4.dp)),
    shape = RoundedCornerShape(topStart = 4.dp, topEnd = 4.dp),
    colors = CardDefaults.cardColors(containerColor = EditorialSurfaceElevated)
  ) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .padding(14.dp)
    ) {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
      ) {
        Column(modifier = Modifier.weight(1f)) {
          Row(verticalAlignment = Alignment.CenterVertically) {
            Text(
              text = entity.name,
              style = MaterialTheme.typography.titleLarge,
              fontFamily = FontFamily.Serif,
              fontWeight = FontWeight.Black,
              color = EditorialInk
            )
            Spacer(modifier = Modifier.width(6.dp))
            Box(
              modifier = Modifier
                .background(EditorialInk)
                .padding(horizontal = 5.dp, vertical = 1.dp)
            ) {
              Text(
                text = "ΓΕΝΙΑ ${entity.generationLevel}",
                fontSize = 8.sp,
                fontWeight = FontWeight.Bold,
                color = EditorialBg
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
        }

        Box(
          modifier = Modifier
            .clip(RoundedCornerShape(2.dp))
            .border(1.dp, EditorialInk, RoundedCornerShape(2.dp))
            .background(EditorialInk)
            .clickable { onSelectEntity(entity) }
            .padding(horizontal = 8.dp, vertical = 5.dp)
        ) {
          Text(
            text = "ΚΑΡΤΕΛΑ & ΠΗΓΕΣ ↗",
            fontSize = 9.sp,
            fontWeight = FontWeight.Bold,
            color = EditorialBg,
            letterSpacing = 0.5.sp
          )
        }
      }

      Spacer(modifier = Modifier.height(8.dp))
      HorizontalDivider(thickness = 0.5.dp, color = EditorialBorder)
      Spacer(modifier = Modifier.height(8.dp))

      Text(
        text = "ΑΜΕΣΟΙ ΣΥΝΔΕΣΜΟΙ & ΣΧΕΣΕΙΣ ΣΤΟ ΔΙΚΤΥΟ (${relations.size}):",
        fontSize = 9.sp,
        fontWeight = FontWeight.Bold,
        color = EditorialGold,
        letterSpacing = 0.8.sp
      )

      Spacer(modifier = Modifier.height(6.dp))

      FlowRow(
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp),
        modifier = Modifier.fillMaxWidth()
      ) {
        relations.forEach { rel ->
          val otherId = if (rel.fromId == entity.id) rel.toId else rel.fromId
          val otherEntity = MythRepository.getEntityById(otherId)
          if (otherEntity != null) {
            val relationColor = Color(rel.type.colorHex)
            Box(
              modifier = Modifier
                .clip(RoundedCornerShape(2.dp))
                .border(1.dp, relationColor.copy(alpha = 0.6f), RoundedCornerShape(2.dp))
                .background(EditorialBg)
                .clickable { onSelectRelativeId(otherId) }
                .padding(horizontal = 7.dp, vertical = 4.dp)
            ) {
              Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                  modifier = Modifier
                    .size(6.dp)
                    .clip(CircleShape)
                    .background(relationColor)
                )
                Spacer(modifier = Modifier.width(5.dp))
                Text(
                  text = "${rel.type.shortLabel}: ${otherEntity.name}",
                  fontSize = 10.sp,
                  fontWeight = FontWeight.Bold,
                  color = EditorialInk,
                  fontFamily = FontFamily.Serif
                )
              }
            }
          }
        }
      }
    }
  }
}

@Composable
fun RelationalMatrixView(
  selectedRelationType: RelationType?,
  onSelectEntity: (MythEntity) -> Unit,
  onSelectEntityId: (String) -> Unit
) {
  val relations = if (selectedRelationType != null) {
    MythRepository.getRelationsByType(selectedRelationType)
  } else {
    MythRepository.relations
  }

  LazyColumn(
    modifier = Modifier
      .fillMaxSize()
      .padding(horizontal = 16.dp, vertical = 12.dp),
    verticalArrangement = Arrangement.spacedBy(10.dp)
  ) {
    item {
      Column(
        modifier = Modifier
          .fillMaxWidth()
          .background(EditorialSurface)
          .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
          .padding(14.dp)
      ) {
        Text(
          text = "ΕΥΡΕΤΗΡΙΟ ΜΥΘΟΛΟΓΙΚΩΝ ΣΧΕΣΕΩΝ & ΔΕΣΜΩΝ",
          style = MaterialTheme.typography.titleMedium,
          fontFamily = FontFamily.Serif,
          fontWeight = FontWeight.Bold,
          color = EditorialInk
        )
        Spacer(modifier = Modifier.height(4.dp))
        Text(
          text = "Καταγραφή όλων των μυθολογικών ενώσεων, γεννήσεων, αδελφικών σχέσεων και γενεαλογικών διακλαδώσεων όπως διασώζονται στα αρχαία κείμενα.",
          style = MaterialTheme.typography.bodyMedium,
          fontFamily = FontFamily.Serif,
          color = EditorialMuted
        )
      }
    }

    items(relations) { relation ->
      val from = MythRepository.getEntityById(relation.fromId)
      val to = MythRepository.getEntityById(relation.toId)
      val relationColor = Color(relation.type.colorHex)

      if (from != null && to != null) {
        Card(
          modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp)),
          shape = RoundedCornerShape(2.dp),
          colors = CardDefaults.cardColors(containerColor = EditorialSurfaceElevated)
        ) {
          Column(
            modifier = Modifier
              .fillMaxWidth()
              .padding(12.dp)
          ) {
            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.SpaceBetween,
              verticalAlignment = Alignment.CenterVertically
            ) {
              Box(
                modifier = Modifier
                  .background(relationColor)
                  .padding(horizontal = 6.dp, vertical = 2.dp)
              ) {
                Text(
                  text = relation.type.label.uppercase(),
                  fontSize = 8.sp,
                  fontWeight = FontWeight.Bold,
                  color = Color.White,
                  letterSpacing = 0.5.sp
                )
              }

              if (relation.sourceNote.isNotBlank()) {
                Text(
                  text = relation.sourceNote,
                  fontSize = 9.sp,
                  fontFamily = FontFamily.Serif,
                  fontStyle = FontStyle.Italic,
                  color = EditorialGold
                )
              }
            }

            Spacer(modifier = Modifier.height(8.dp))

            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.SpaceBetween,
              verticalAlignment = Alignment.CenterVertically
            ) {
              // Left Entity
              Box(
                modifier = Modifier
                  .weight(1f)
                  .clip(RoundedCornerShape(2.dp))
                  .border(0.5.dp, EditorialBorder, RoundedCornerShape(2.dp))
                  .background(EditorialBg)
                  .clickable { onSelectEntity(from) }
                  .padding(8.dp)
              ) {
                Column {
                  Text(
                    text = from.name,
                    style = MaterialTheme.typography.titleMedium,
                    fontFamily = FontFamily.Serif,
                    fontWeight = FontWeight.Bold,
                    color = EditorialInk
                  )
                  Text(
                    text = from.epithet,
                    fontSize = 9.sp,
                    fontStyle = FontStyle.Italic,
                    color = EditorialGold,
                    maxLines = 1
                  )
                }
              }

              Icon(
                imageVector = Icons.Default.LinearScale,
                contentDescription = null,
                tint = relationColor,
                modifier = Modifier.padding(horizontal = 8.dp)
              )

              // Right Entity
              Box(
                modifier = Modifier
                  .weight(1f)
                  .clip(RoundedCornerShape(2.dp))
                  .border(0.5.dp, EditorialBorder, RoundedCornerShape(2.dp))
                  .background(EditorialBg)
                  .clickable { onSelectEntity(to) }
                  .padding(8.dp)
              ) {
                Column {
                  Text(
                    text = to.name,
                    style = MaterialTheme.typography.titleMedium,
                    fontFamily = FontFamily.Serif,
                    fontWeight = FontWeight.Bold,
                    color = EditorialInk
                  )
                  Text(
                    text = to.epithet,
                    fontSize = 9.sp,
                    fontStyle = FontStyle.Italic,
                    color = EditorialGold,
                    maxLines = 1
                  )
                }
              }
            }

            Spacer(modifier = Modifier.height(6.dp))

            Text(
              text = relation.label,
              fontSize = 11.sp,
              fontFamily = FontFamily.Serif,
              color = EditorialMuted
            )
          }
        }
      }
    }
  }
}

// Layout coordinate positioning for mythological network
private fun calculateGraphNodeLayout(entities: List<MythEntity>): List<NodePosition> {
  val positions = mutableListOf<NodePosition>()

  // Layered concentric positions by generation / mythological tier
  // Tier 0: Chaos
  positions.add(NodePosition("chaos", 0f, -220f))

  // Tier 1: Primordials (Gaia, Uranus, Eros)
  positions.add(NodePosition("gaia", -90f, -150f))
  positions.add(NodePosition("uranus", 90f, -150f))
  positions.add(NodePosition("eros", 0f, -150f))

  // Tier 2: Titans (Cronus, Rhea, Iapetus, Oceanus)
  positions.add(NodePosition("cronus", -120f, -80f))
  positions.add(NodePosition("rhea", -60f, -80f))
  positions.add(NodePosition("iapetus", 80f, -80f))
  positions.add(NodePosition("oceanus", 150f, -80f))

  // Tier 3: Olympians & Prometheans
  positions.add(NodePosition("zeus", -140f, -10f))
  positions.add(NodePosition("hera", -80f, -10f))
  positions.add(NodePosition("poseidon", -200f, -10f))
  positions.add(NodePosition("hades", -260f, -10f))
  positions.add(NodePosition("apollo", -180f, 50f))
  positions.add(NodePosition("dionysus", -250f, 50f))
  positions.add(NodePosition("prometheus", 50f, -10f))
  positions.add(NodePosition("epimetheus", 120f, -10f))
  positions.add(NodePosition("pandora1", 180f, -10f))

  // Tier 4: Deluge & Rebirth
  positions.add(NodePosition("deucalion", 30f, 60f))
  positions.add(NodePosition("pyrrha", 110f, 60f))

  // Tier 5: Progenitors (Hellen, Graecus, Pandora II, Thyia, Amphictyon)
  positions.add(NodePosition("hellen", -60f, 130f))
  positions.add(NodePosition("orseis", -120f, 130f))
  positions.add(NodePosition("pandora2", 60f, 130f))
  positions.add(NodePosition("graecus", 120f, 130f))
  positions.add(NodePosition("thyia", 180f, 130f))
  positions.add(NodePosition("amphictyon", 0f, 130f))

  // Tier 6: Greek Tribes, Regional Founders & Early Demigods
  positions.add(NodePosition("aeolus", -150f, 200f))
  positions.add(NodePosition("dorus", -90f, 200f))
  positions.add(NodePosition("xuthus", -30f, 200f))
  positions.add(NodePosition("creusa", 30f, 200f))
  positions.add(NodePosition("makedon", 140f, 200f))
  positions.add(NodePosition("magnes", 200f, 200f))
  positions.add(NodePosition("aeacus", -220f, 140f))
  positions.add(NodePosition("perseus", -300f, 140f))
  positions.add(NodePosition("minos", -360f, 140f))

  // Tier 7: Sons of Xuthus, Aeolids, Aeacids & Heroes
  positions.add(NodePosition("sisyphus", -260f, 200f))
  positions.add(NodePosition("athamas", -210f, 200f))
  positions.add(NodePosition("cretheus", -150f, 260f))
  positions.add(NodePosition("peleus", -220f, 200f))
  positions.add(NodePosition("telamon", -280f, 200f))
  positions.add(NodePosition("ion", -60f, 270f))
  positions.add(NodePosition("achaeus", 0f, 270f))
  positions.add(NodePosition("heracles", -320f, 260f))

  // Tier 8: Epic Heroes, Trojan War & Odyssey
  positions.add(NodePosition("achilles", -220f, 270f))
  positions.add(NodePosition("ajax", -280f, 270f))
  positions.add(NodePosition("bellerophon", -340f, 320f))
  positions.add(NodePosition("jason", -150f, 320f))
  positions.add(NodePosition("theseus", -80f, 330f))
  positions.add(NodePosition("agamemnon", 10f, 340f))
  positions.add(NodePosition("menelaus", 70f, 340f))
  positions.add(NodePosition("odysseus", -20f, 400f))
  positions.add(NodePosition("alexandros_paris", 130f, 340f))

  return positions
}
