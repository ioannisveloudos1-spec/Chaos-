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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowDownward
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Route
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.MythRepository
import com.example.model.MythEntity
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
import com.example.ui.theme.MythCrimsonLight

enum class LineageFilter(val label: String) {
  ALL("Ολόκληρο το Δέντρο"),
  AEOLIDS("Αιολικός Κλάδος (Σίσυφος, Αθάμας, Ιάσων)"),
  HEROES("Ήρωες & Τρωικός Κύκλος (Ηρακλής, Αχιλλέας, Αίας, Θησέας)"),
  HELLEN("Γραμμή του Έλληνος"),
  GRAECUS("Γραμμή του Γραικού"),
  TRIBES("Τα Ελληνικά Φύλα")
}

@Composable
fun GenealogyTreeView(
  onSelectEntity: (MythEntity) -> Unit,
  modifier: Modifier = Modifier
) {
  var selectedFilter by remember { mutableStateOf(LineageFilter.ALL) }

  Column(
    modifier = modifier
      .fillMaxWidth()
      .background(EditorialBg)
  ) {
    // Lineage selector banner
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 16.dp, vertical = 8.dp)
    ) {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
      ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
          Icon(
            imageVector = Icons.Default.Route,
            contentDescription = null,
            tint = EditorialGold,
            modifier = Modifier.size(16.dp)
          )
          Spacer(modifier = Modifier.width(6.dp))
          Text(
            text = "ΕΠΙΛΟΓΗ ΔΙΑΔΡΟΜΗΣ ΓΕΝΕΑΣ",
            fontSize = 10.sp,
            fontWeight = FontWeight.Bold,
            color = EditorialGold,
            letterSpacing = 1.sp
          )
        }

        Text(
          text = "Πατήστε σε κάθε κάρτα για πλήρη στοιχεία",
          fontSize = 9.sp,
          color = EditorialMuted,
          fontFamily = FontFamily.Serif
        )
      }

      Spacer(modifier = Modifier.height(6.dp))

      Row(
        modifier = Modifier
          .fillMaxWidth()
          .horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(6.dp)
      ) {
        LineageFilter.values().forEach { filter ->
          val isSelected = filter == selectedFilter
          Box(
            modifier = Modifier
              .clip(RoundedCornerShape(2.dp))
              .border(
                1.dp,
                if (isSelected) EditorialInk else EditorialBorder,
                RoundedCornerShape(2.dp)
              )
              .background(if (isSelected) EditorialInk else EditorialSurfaceElevated)
              .clickable { selectedFilter = filter }
              .padding(horizontal = 10.dp, vertical = 6.dp)
          ) {
            Text(
              text = filter.label,
              fontSize = 11.sp,
              fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
              color = if (isSelected) EditorialBg else EditorialInk,
              fontFamily = FontFamily.SansSerif
            )
          }
        }
      }
    }

    HorizontalDivider(thickness = 1.dp, color = EditorialBorder)

    // Tree Content list
    LazyColumn(
      modifier = Modifier
        .fillMaxWidth()
        .weight(1f)
        .padding(horizontal = 16.dp, vertical = 10.dp),
      verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
      // High-level guided summary when filtered
      if (selectedFilter == LineageFilter.HELLEN) {
        item {
          EditorialLineageGuideBox(
            title = "Η ΓΕΝΕΑΛΟΓΙΑ ΤΟΥ ΕΛΛΗΝΟΣ",
            subtitle = "Από το Χάος στον Προμηθέα, τον Δευκαλίωνα και τα Ελληνικά Φύλα",
            steps = MythRepository.lineageToHellen,
            onSelectId = { id ->
              MythRepository.getEntityById(id)?.let(onSelectEntity)
            }
          )
        }
      } else if (selectedFilter == LineageFilter.GRAECUS) {
        item {
          EditorialLineageGuideBox(
            title = "Η ΓΕΝΕΑΛΟΓΙΑ ΤΟΥ ΓΡΑΙΚΟΥ",
            subtitle = "Από τον Δία και την Πανδώρα Β' (κόρη Δευκαλίωνα) στους Γραικούς της Δωδώνης",
            steps = MythRepository.lineageToGraecus,
            onSelectId = { id ->
              MythRepository.getEntityById(id)?.let(onSelectEntity)
            }
          )
        }
      } else if (selectedFilter == LineageFilter.AEOLIDS) {
        item {
          EditorialLineageGuideBox(
            title = "Ο ΑΙΟΛΙΚΟΣ ΚΛΑΔΟΣ & ΟΙ ΑΡΓΟΝΑΥΤΕΣ",
            subtitle = "Από τον Έλληνα & τον Αίολο στον Σίσυφο (Κόρινθος), Αθάμαντα (Βοιωτία/Χρυσόμαλλο Δέρας), Κρηθέα και Ιάσονα",
            steps = MythRepository.lineageOfAeolids,
            onSelectId = { id ->
              MythRepository.getEntityById(id)?.let(onSelectEntity)
            }
          )
        }
      } else if (selectedFilter == LineageFilter.HEROES) {
        item {
          EditorialLineageGuideBox(
            title = "ΟΙ ΜΕΓΑΛΟΙ ΗΡΩΕΣ & Ο ΤΡΩΙΚΟΣ ΚΥΚΛΟΣ",
            subtitle = "Η θεϊκή γενεαλογία: Ζευς -> Ηρακλής (Ηρακλείδες), Αιακός -> Πηλεύς & Τελαμών -> Αχιλλέας & Αίας, Θησέας (Αθήνα)",
            steps = MythRepository.lineageOfHeroes,
            onSelectId = { id ->
              MythRepository.getEntityById(id)?.let(onSelectEntity)
            }
          )
        }
      }

      // Generation 0: Primordials
      if (selectedFilter == LineageFilter.ALL || selectedFilter == LineageFilter.HELLEN || selectedFilter == LineageFilter.GRAECUS) {
        item {
          GenerationHeader(
            number = "00 & 01",
            title = "ΠΡΩΤΑΡΧΙΚΟΙ ΘΕΟΙ (ΚΟΣΜΟΓΟΝΙΑ)",
            description = "Το Χάος γεννά τη Γαία και τον Έρωτα. Η Γαία γεννά τον Ουρανό."
          )
          Spacer(modifier = Modifier.height(6.dp))
          GenerationRow(
            entities = listOf("chaos", "gaia", "eros", "uranus").mapNotNull { MythRepository.getEntityById(it) },
            onSelectEntity = onSelectEntity
          )
          TreeConnector()
        }
      }

      // Generation 2: Titans
      if (selectedFilter == LineageFilter.ALL || selectedFilter == LineageFilter.HELLEN || selectedFilter == LineageFilter.GRAECUS) {
        item {
          GenerationHeader(
            number = "02",
            title = "Η ΓΕΝΙΑ ΤΩΝ ΤΙΤΑΝΩΝ",
            description = "Γιοι & κόρες Ουρανού και Γαίας: Ιαπετός (ρίζα ανθρώπων) & Κρόνος/Ρέα (ρίζα Ολυμπίων)."
          )
          Spacer(modifier = Modifier.height(6.dp))
          GenerationRow(
            entities = listOf("iapetus", "cronus", "rhea", "oceanus").mapNotNull { MythRepository.getEntityById(it) },
            onSelectEntity = onSelectEntity
          )
          TreeConnector()
        }
      }

      // Generation 3: Olympians & Prometheans
      if (selectedFilter == LineageFilter.ALL || selectedFilter == LineageFilter.HELLEN || selectedFilter == LineageFilter.GRAECUS || selectedFilter == LineageFilter.HEROES) {
        item {
          GenerationHeader(
            number = "03",
            title = "ΟΛΥΜΠΙΟΙ & ΧΘΟΝΙΟΙ ΘΕΟΙ • ΙΑΠΕΤΙΔΕΣ",
            description = "Ο Προμηθέας πλάθει τον άνθρωπο & κλέβει τη φωτιά. Ο Ζευς, ο Ποσειδών, ο Άδης (Κάτω Κόσμος), ο Απόλλων και ο Διόνυσος."
          )
          Spacer(modifier = Modifier.height(6.dp))
          GenerationRow(
            entities = listOf("zeus", "hera", "poseidon", "hades", "apollo", "dionysus", "prometheus", "epimetheus", "pandora1").mapNotNull { MythRepository.getEntityById(it) },
            onSelectEntity = onSelectEntity,
            highlightIds = listOf("zeus", "apollo", "hades")
          )
          TreeConnector()
        }
      }

      // Generation 4: Deluge & Rebirth
      if (selectedFilter == LineageFilter.ALL || selectedFilter == LineageFilter.HELLEN || selectedFilter == LineageFilter.GRAECUS || selectedFilter == LineageFilter.TRIBES || selectedFilter == LineageFilter.AEOLIDS) {
        item {
          GenerationHeader(
            number = "04",
            title = "Ο ΚΑΤΑΚΛΥΣΜΟΣ & Η ΑΝΑΓΕΝΝΗΣΗ ΤΟΥ ΛΑΟΥ",
            description = "Ο Δευκαλίων (γιος Προμηθέα) και η Πύρρα (κόρη Επιμηθέα & Πανδώρας Α') σώζουν και αναγεννούν την ανθρωπότητα."
          )
          Spacer(modifier = Modifier.height(6.dp))
          GenerationRow(
            entities = listOf("deucalion", "pyrrha").mapNotNull { MythRepository.getEntityById(it) },
            onSelectEntity = onSelectEntity
          )
          TreeConnector()
        }
      }

      // Generation 5: Hellen, Graecus, Pandora II, Thyia
      if (selectedFilter == LineageFilter.ALL || selectedFilter == LineageFilter.HELLEN || selectedFilter == LineageFilter.GRAECUS || selectedFilter == LineageFilter.TRIBES || selectedFilter == LineageFilter.AEOLIDS) {
        item {
          GenerationHeader(
            number = "05",
            title = "ΟΙ ΜΥΘΙΚΟΙ ΓΕΝΑΡΧΕΣ ΤΩΝ ΕΛΛΗΝΩΝ & ΓΡΑΙΚΩΝ",
            description = "Έλλην (με Ορσηίδα) • Γραικός (Ζευς + Πανδώρα Β') • Μακεδών/Μάγνης (Ζευς + Θυία) • Αμφικτύων."
          )
          Spacer(modifier = Modifier.height(6.dp))
          GenerationRow(
            entities = listOf("hellen", "orseis", "graecus", "pandora2", "thyia", "amphictyon").mapNotNull { MythRepository.getEntityById(it) },
            onSelectEntity = onSelectEntity,
            highlightIds = listOf("hellen", "graecus")
          )
          TreeConnector()
        }
      }

      // Generation 6: Sons of Hellen & Progenitors
      if (selectedFilter == LineageFilter.ALL || selectedFilter == LineageFilter.HELLEN || selectedFilter == LineageFilter.TRIBES || selectedFilter == LineageFilter.AEOLIDS || selectedFilter == LineageFilter.HEROES) {
        item {
          GenerationHeader(
            number = "06",
            title = "ΟΙ ΤΡΕΙΣ ΓΙΟΙ ΤΟΥ ΕΛΛΗΝΑ & ΗΡΩΙΚΟΙ ΠΡΟΓΟΝΟΙ",
            description = "Αίολος (Αιολείς), Δώρος (Δωριείς), Ξούθος, Μακεδών, Μάγνης • Περσεύς (Μυκήνες), Μίνως (Κρήτη & Κνωσός) & Αιακός (Αίγινα)."
          )
          Spacer(modifier = Modifier.height(6.dp))
          GenerationRow(
            entities = listOf("aeolus", "dorus", "xuthus", "creusa", "makedon", "magnes", "perseus", "minos", "aeacus").mapNotNull { MythRepository.getEntityById(it) },
            onSelectEntity = onSelectEntity,
            highlightIds = listOf("aeolus", "dorus", "xuthus", "perseus", "minos", "aeacus")
          )
          TreeConnector()
        }
      }

      // Generation 7: Aeolids, Aeacids & Progenitors
      if (selectedFilter == LineageFilter.ALL || selectedFilter == LineageFilter.HELLEN || selectedFilter == LineageFilter.TRIBES || selectedFilter == LineageFilter.AEOLIDS || selectedFilter == LineageFilter.HEROES) {
        item {
          GenerationHeader(
            number = "07",
            title = "ΑΙΟΛΙΔΕΣ, ΑΙΑΚΙΔΕΣ & ΓΙΟΙ ΤΟΥ ΞΟΥΘΟΥ",
            description = "Σίσυφος (Κόρινθος), Αθάμας (Βοιωτία), Κρηθεύς (Ιωλκός), Πηλεύς & Τελαμών (Αιακίδες), Ίων (Ίωνες), Αχαιός (Αχαιοί) & Ηρακλής (Μέγιστος Ήρωας)."
          )
          Spacer(modifier = Modifier.height(6.dp))
          GenerationRow(
            entities = listOf("sisyphus", "athamas", "cretheus", "peleus", "telamon", "ion", "achaeus", "heracles").mapNotNull { MythRepository.getEntityById(it) },
            onSelectEntity = onSelectEntity,
            highlightIds = listOf("sisyphus", "athamas", "cretheus", "heracles", "ion", "achaeus")
          )
          TreeConnector()
        }
      }

      // Generation 8: Epic Heroes & Kings
      if (selectedFilter == LineageFilter.ALL || selectedFilter == LineageFilter.HEROES || selectedFilter == LineageFilter.AEOLIDS) {
        item {
          GenerationHeader(
            number = "08",
            title = "ΟΙ ΜΕΓΑΛΟΙ ΗΡΩΕΣ ΤΩΝ ΕΠΩΝ, ΤΗΣ ΤΡΟΙΑΣ & ΟΔΥΣΣΕΙΑΣ",
            description = "Αχιλλέας (Φθία), Αίας (Σαλαμίνα), Βελλεροφόντης (Πήγασος), Ιάσων (Αργοναύτες), Θησεύς (Αθήνα), Αγαμέμνων & Μενέλαος (Ατρείδες), Οδυσσεύς (Ιθάκη) & Αλέξανδρος/Πάρις."
          )
          Spacer(modifier = Modifier.height(6.dp))
          GenerationRow(
            entities = listOf("achilles", "ajax", "bellerophon", "jason", "theseus", "agamemnon", "menelaus", "odysseus", "alexandros_paris").mapNotNull { MythRepository.getEntityById(it) },
            onSelectEntity = onSelectEntity,
            highlightIds = listOf("achilles", "ajax", "bellerophon", "jason", "theseus", "agamemnon", "menelaus", "odysseus")
          )
          Spacer(modifier = Modifier.height(16.dp))
        }
      }
    }
  }
}

@Composable
fun GenerationHeader(
  number: String,
  title: String,
  description: String
) {
  Column(
    modifier = Modifier
      .fillMaxWidth()
      .background(EditorialSurface)
      .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
      .padding(10.dp)
  ) {
    Row(verticalAlignment = Alignment.CenterVertically) {
      Box(
        modifier = Modifier
          .background(EditorialInk)
          .padding(horizontal = 6.dp, vertical = 2.dp)
      ) {
        Text(
          text = number,
          fontSize = 9.sp,
          fontWeight = FontWeight.Bold,
          color = EditorialBg,
          letterSpacing = 1.sp
        )
      }
      Spacer(modifier = Modifier.width(8.dp))
      Text(
        text = title,
        style = MaterialTheme.typography.titleMedium,
        fontFamily = FontFamily.Serif,
        fontWeight = FontWeight.Bold,
        color = EditorialInk
      )
    }

    Spacer(modifier = Modifier.height(4.dp))
    Text(
      text = description,
      style = MaterialTheme.typography.bodyMedium,
      color = EditorialMuted,
      fontFamily = FontFamily.Serif
    )
  }
}

@Composable
fun GenerationRow(
  entities: List<MythEntity>,
  onSelectEntity: (MythEntity) -> Unit,
  highlightIds: List<String> = emptyList()
) {
  LazyRow(
    horizontalArrangement = Arrangement.spacedBy(10.dp),
    modifier = Modifier.fillMaxWidth()
  ) {
    items(entities) { entity ->
      val isHighlighted = highlightIds.contains(entity.id)
      EditorialEntityTreeCard(
        entity = entity,
        isHighlighted = isHighlighted,
        onClick = { onSelectEntity(entity) }
      )
    }
  }
}

@Composable
fun EditorialEntityTreeCard(
  entity: MythEntity,
  isHighlighted: Boolean,
  onClick: () -> Unit
) {
  Card(
    modifier = Modifier
      .width(185.dp)
      .height(140.dp)
      .border(
        width = if (isHighlighted) 2.dp else 1.dp,
        color = if (isHighlighted) EditorialInk else EditorialBorder,
        shape = RoundedCornerShape(2.dp)
      )
      .clickable(onClick = onClick),
    shape = RoundedCornerShape(2.dp),
    colors = CardDefaults.cardColors(
      containerColor = if (isHighlighted) EditorialGoldLight else EditorialSurfaceElevated
    )
  ) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .padding(10.dp),
      verticalArrangement = Arrangement.SpaceBetween
    ) {
      Column {
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically
        ) {
          Text(
            text = entity.category.title.take(12).uppercase(),
            fontSize = 8.sp,
            fontWeight = FontWeight.Bold,
            color = EditorialGold,
            letterSpacing = 0.5.sp
          )

          if (isHighlighted) {
            Box(
              modifier = Modifier
                .background(EditorialInk)
                .padding(horizontal = 4.dp, vertical = 1.dp)
            ) {
              Text(
                text = "ΓΕΝΑΡΧΗΣ",
                fontSize = 7.sp,
                fontWeight = FontWeight.Bold,
                color = EditorialBg
              )
            }
          }
        }

        Spacer(modifier = Modifier.height(2.dp))

        Text(
          text = entity.name,
          style = MaterialTheme.typography.titleLarge,
          fontFamily = FontFamily.Serif,
          fontWeight = FontWeight.Bold,
          color = EditorialInk
        )

        Text(
          text = entity.epithet,
          fontSize = 10.sp,
          fontFamily = FontFamily.Serif,
          fontStyle = FontStyle.Italic,
          color = EditorialGold,
          maxLines = 1
        )
      }

      Column {
        HorizontalDivider(thickness = 0.5.dp, color = EditorialBorder)
        Spacer(modifier = Modifier.height(4.dp))
        Text(
          text = "Γονείς: ${entity.parentsDisplay}",
          fontSize = 9.sp,
          color = EditorialMuted,
          maxLines = 1,
          fontFamily = FontFamily.SansSerif
        )
        Text(
          text = "Τέκνα: ${entity.childrenDisplay}",
          fontSize = 9.sp,
          color = EditorialInk,
          maxLines = 1,
          fontWeight = FontWeight.Medium,
          fontFamily = FontFamily.SansSerif
        )
      }
    }
  }
}

@Composable
fun TreeConnector() {
  Column(
    modifier = Modifier
      .fillMaxWidth()
      .padding(vertical = 4.dp),
    horizontalAlignment = Alignment.CenterHorizontally
  ) {
    Box(
      modifier = Modifier
        .width(1.dp)
        .height(14.dp)
        .background(EditorialBorderDark)
    )
    Icon(
      imageVector = Icons.Default.ArrowDownward,
      contentDescription = null,
      tint = EditorialBorderDark,
      modifier = Modifier.size(12.dp)
    )
  }
}

@Composable
fun EditorialLineageGuideBox(
  title: String,
  subtitle: String,
  steps: List<com.example.model.LineageStep>,
  onSelectId: (String) -> Unit
) {
  Column(
    modifier = Modifier
      .fillMaxWidth()
      .background(EditorialSurfaceElevated)
      .border(1.5.dp, EditorialInk, RoundedCornerShape(2.dp))
      .padding(14.dp)
  ) {
    Text(
      text = title,
      style = MaterialTheme.typography.titleLarge,
      fontFamily = FontFamily.Serif,
      fontWeight = FontWeight.Black,
      color = EditorialInk
    )
    Text(
      text = subtitle,
      style = MaterialTheme.typography.bodyMedium,
      color = EditorialMuted,
      fontFamily = FontFamily.Serif
    )

    Spacer(modifier = Modifier.height(10.dp))
    HorizontalDivider(thickness = 1.dp, color = EditorialBorder)
    Spacer(modifier = Modifier.height(10.dp))

    steps.forEachIndexed { index, step ->
      Row(
        modifier = Modifier
          .fillMaxWidth()
          .clickable { onSelectId(step.entityId) }
          .padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically
      ) {
        Box(
          modifier = Modifier
            .size(22.dp)
            .background(EditorialInk)
            .padding(2.dp),
          contentAlignment = Alignment.Center
        ) {
          Text(
            text = "${index + 1}",
            fontSize = 10.sp,
            fontWeight = FontWeight.Bold,
            color = EditorialBg
          )
        }

        Spacer(modifier = Modifier.width(10.dp))

        Column(modifier = Modifier.weight(1f)) {
          Text(
            text = step.entityName,
            fontSize = 13.sp,
            fontWeight = FontWeight.Bold,
            fontFamily = FontFamily.Serif,
            color = EditorialInk
          )
          Text(
            text = step.role,
            fontSize = 11.sp,
            color = EditorialMuted
          )
        }

        Text(
          text = step.generationText,
          fontSize = 9.sp,
          fontWeight = FontWeight.Bold,
          color = EditorialGold
        )
      }

      if (index < steps.size - 1) {
        Box(
          modifier = Modifier
            .padding(start = 10.dp)
            .width(1.dp)
            .height(8.dp)
            .background(EditorialBorder)
        )
      }
    }
  }
}
