package com.example.model

enum class MythCategory(val title: String, val romanNumber: String, val description: String) {
  PRIMORDIAL("Πρωταρχικοί Θεοί", "01", "Οι κοσμικές οντότητες που προϋπήρχαν της μορφής και του χρόνου."),
  TITANS("Τιτάνες & Ιαπετίδες", "02", "Οι γιοι και οι κόρες του Ουρανού και της Γαίας που κυβέρνησαν τον χρυσό αιώνα."),
  OLYMPIANS("Ολύμπιοι Θεοί", "03", "Η γενιά των Κρονιδών με αρχηγό τον Δία, προστάτες και κυβερνήτες του κόσμου."),
  PROMETHEAN("Προμηθείς & Κατακλυσμός", "04", "Η δημιουργία του ανθρώπου, η κλοπή της φωτιάς, το πιθάρι της Πανδώρας και ο μέγας Κατακλυσμός."),
  HELLEN_GRAECUS("Έλλην & Γραικός", "05", "Οι μυθικοί γενάρχες των Ελλήνων και των Γραικών από τη γενεά του Δευκαλίωνα."),
  TRIBES("Τα Ελληνικά Φύλα", "06", "Οι κλάδοι του Έλληνα: Αιολείς, Δωριείς, Ίωνες, Αχαιοί, Μακεδόνες και Μάγνητες."),
  HEROES("Ημίθεοι & Ήρωες", "07", "Οι κορυφαίοι ήρωες και γενάρχες των μεγάλων επών (Ηρακλής, Αχιλλέας, Περσεύς).")
}

enum class RelationType(val label: String, val shortLabel: String, val colorHex: Long) {
  PARENT_CHILD("Γονέας - Παιδί", "ΓΟΝΕΑΣ-ΠΑΙΔΙ", 0xFF8B7355),
  SPOUSE("Σύζυγος / Ένωση", "ΣΥΖΥΓΟΣ", 0xFF8B2500),
  SIBLING("Αδελφός / Αδελφή", "ΑΔΕΛΦΟΣ", 0xFF2D5A7B),
  LOVER("Εραστής / Έρωτας", "ΕΡΑΣΤΗΣ", 0xFF7A3E65),
  CREATION("Δημιουργία / Πλάστης", "ΔΗΜΙΟΥΡΓΙΑ", 0xFF4A6B46)
}

data class MythRelation(
  val fromId: String,
  val toId: String,
  val type: RelationType,
  val label: String,
  val sourceNote: String = ""
)

data class AncientQuote(
  val author: String,
  val work: String,
  val ancientGreekText: String,
  val translation: String,
  val focusContext: String = ""
)

data class MythEntity(
  val id: String,
  val name: String,
  val epithet: String,
  val subtitle: String,
  val category: MythCategory,
  val generationLevel: Int,
  val parentIds: List<String> = emptyList(),
  val parentsDisplay: String,
  val consortDisplay: String,
  val childrenIds: List<String> = emptyList(),
  val childrenDisplay: String,
  val description: String,
  val genealogyNarrative: String,
  val symbolism: String,
  val region: String? = null,
  val ancientQuotes: List<AncientQuote> = emptyList(),
  val keyAttributes: List<String> = emptyList(),
  val relatedEntityIds: List<String> = emptyList()
)

data class MythTribe(
  val name: String,
  val ancestor: String,
  val ancestorId: String,
  val father: String,
  val geographicSpread: String,
  val dialect: String,
  val historicalSignificance: String,
  val ancientSourceSnippet: String
)

data class LineageStep(
  val entityId: String,
  val entityName: String,
  val role: String,
  val generationText: String
)

