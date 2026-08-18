package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.MythRepository
import com.example.model.MythEntity
import com.example.ui.components.AppViewMode
import com.example.ui.components.ChaptersView
import com.example.ui.components.EditorialHeader
import com.example.ui.components.EntityDetailDialog
import com.example.ui.components.GenealogyTreeView
import com.example.ui.components.RelationshipGraphView
import com.example.ui.components.SearchResultsView
import com.example.ui.components.SourcesView
import com.example.ui.components.TribesView
import com.example.ui.theme.EditorialBg
import com.example.ui.theme.EditorialBorder
import com.example.ui.theme.EditorialGold
import com.example.ui.theme.EditorialInk
import com.example.ui.theme.EditorialMuted
import com.example.ui.theme.MyApplicationTheme

class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()
    setContent {
      MyApplicationTheme {
        MythologyApp()
      }
    }
  }
}

@Composable
fun MythologyApp() {
  var currentViewMode by remember { mutableStateOf(AppViewMode.TREE) }
  var searchQuery by remember { mutableStateOf("") }
  var selectedEntity by remember { mutableStateOf<MythEntity?>(null) }

  Scaffold(
    modifier = Modifier.fillMaxSize(),
    containerColor = EditorialBg,
    topBar = {
      EditorialHeader(
        currentMode = currentViewMode,
        onModeSelected = { currentViewMode = it },
        searchQuery = searchQuery,
        onSearchQueryChanged = { searchQuery = it }
      )
    },
    bottomBar = {
      EditorialFooterBar()
    }
  ) { innerPadding ->
    Box(
      modifier = Modifier
        .fillMaxSize()
        .padding(innerPadding)
        .background(EditorialBg)
    ) {
      if (searchQuery.isNotBlank()) {
        SearchResultsView(
          query = searchQuery,
          entities = MythRepository.entities,
          onSelectEntity = { selectedEntity = it }
        )
      } else {
        when (currentViewMode) {
          AppViewMode.TREE -> {
            GenealogyTreeView(
              onSelectEntity = { selectedEntity = it }
            )
          }
          AppViewMode.GRAPH -> {
            RelationshipGraphView(
              onSelectEntity = { selectedEntity = it }
            )
          }
          AppViewMode.CHAPTERS -> {
            ChaptersView(
              onSelectEntity = { selectedEntity = it }
            )
          }

          AppViewMode.TRIBES -> {
            TribesView(
              onSelectEntityId = { id ->
                MythRepository.getEntityById(id)?.let { selectedEntity = it }
              }
            )
          }
          AppViewMode.SOURCES -> {
            SourcesView()
          }
        }
      }

      // Dialog for Entity Details
      selectedEntity?.let { entity ->
        EntityDetailDialog(
          entity = entity,
          onDismiss = { selectedEntity = null },
          onSelectEntityId = { id ->
            MythRepository.getEntityById(id)?.let { selectedEntity = it }
          }
        )
      }
    }
  }
}

@Composable
fun EditorialFooterBar() {
  Column(
    modifier = Modifier
      .fillMaxWidth()
      .background(EditorialInk)
      .padding(horizontal = 16.dp, vertical = 10.dp)
  ) {
    Row(
      modifier = Modifier.fillMaxWidth(),
      horizontalArrangement = Arrangement.SpaceBetween,
      verticalAlignment = Alignment.CenterVertically
    ) {
      Text(
        text = "ΑΡΧΕΙΟ ΕΛΛΗΝΙΚΗΣ ΜΥΘΟΛΟΓΙΑΣ",
        fontSize = 9.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = 1.2.sp,
        color = EditorialBg,
        fontFamily = FontFamily.SansSerif
      )

      Row(
        modifier = Modifier.horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(10.dp)
      ) {
        listOf("ΑΙΟΛΕΙΣ", "ΔΩΡΙΕΙΣ", "ΙΩΝΕΣ", "ΑΧΑΙΟΙ", "ΓΡΑΙΚΟΙ").forEach { tribe ->
          Text(
            text = tribe,
            fontSize = 8.sp,
            fontWeight = FontWeight.SemiBold,
            color = EditorialBorder,
            letterSpacing = 1.sp,
            fontFamily = FontFamily.SansSerif
          )
        }
      }
    }
  }
}

@Preview(showBackground = true)
@Composable
fun MythologyAppPreview() {
  MyApplicationTheme {
    MythologyApp()
  }
}
