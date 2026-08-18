package com.example.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoStories
import androidx.compose.material.icons.filled.FormatQuote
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
import com.example.model.AncientQuote
import com.example.ui.theme.EditorialBg
import com.example.ui.theme.EditorialBorder
import com.example.ui.theme.EditorialBorderDark
import com.example.ui.theme.EditorialGold
import com.example.ui.theme.EditorialGoldLight
import com.example.ui.theme.EditorialInk
import com.example.ui.theme.EditorialMuted
import com.example.ui.theme.EditorialSurface
import com.example.ui.theme.EditorialSurfaceElevated

data class SourceArticle(
  val title: String,
  val author: String,
  val work: String,
  val era: String,
  val greekSnippet: String,
  val translation: String,
  val commentary: String
)

val ancientArticles = listOf(
  SourceArticle(
    title = "Η Προέλευση του Ονόματος «Έλληνες»",
    author = "Θουκυδίδης",
    work = "Ιστορία του Πελοποννησιακού Πολέμου (Α 3.2)",
    era = "5ος αι. π.Χ.",
    greekSnippet = "«δοκεῖ δέ μοι, οὐδὲ τοὔνομα τοῦτο ξύμπασά πω εἶχεν, ἀλλὰ τὰ μὲν πρὸ Ἕλληνος τοῦ Δευκαλίωνος καὶ πάνυ οὐδὲ εἶναι ἡ ἐπίκλησις αὕτη... Ἕλληνος δὲ καὶ τῶν παίδων αὐτοῦ ἐν τῇ Φθιώτιδι ἰσχυσάντων... ἐπαγομένων αὐτοὺς ἐπ᾽ ὠφελίᾳ ἐς τὰς ἄλλας πόλεις, καθ᾽ ἑκάστους μὲν ἤδη τῇ ὁμιλίᾳ μᾶλλον καλεῖσθαι Ἕλληνας...»",
    translation = "«Μου φαίνεται ότι ούτε και το όνομα αυτό το είχε τότε ολόκληρη η χώρα, αλλά πριν από τον Έλληνα, τον γιο του Δευκαλίωνα, δεν υπήρχε καν αυτή η επωνυμία... Όταν όμως ο Έλλην και τα παιδιά του δυνάμωσαν στη Φθιώτιδα... και οι άλλες πόλεις άρχισαν να τους καλούν σε βοήθεια, τότε σταδιακά λόγω της επαφής και της συνάφειας άρχισαν να ονομάζονται όλοι Έλληνες...»",
    commentary = "Ο Θουκυδίδης εξηγεί πώς μια τοπική επωνυμία από τη Φθιώτιδα της Θεσσαλίας έγινε βαθμιαία το πανελλήνιο εθνικό όνομα χάρη στην ισχύ και την αίγλη των απογόνων του Έλληνα."
  ),

  SourceArticle(
    title = "Η Αρχαία Ελλάδα, η Δωδώνη και οι «Γραικοί»",
    author = "Αριστοτέλης",
    work = "Μετεωρολογικά (Α 14, 352a)",
    era = "4ος αι. π.Χ.",
    greekSnippet = "«...περὶ τὴν Ἑλλάδα τὴν ἀρχαίαν. Αὕτη δ᾽ ἐστὶν ἡ περὶ Δωδώνην καὶ τὸν Ἀχελῷον... ᾤκουν γὰρ οἱ Σελλοὶ ἐνταῦθα καὶ οἱ καλούμενοι τότε μὲν Γραικοί, νῦν δ᾽ Ἕλληνες.»",
    translation = "«...γύρω από την αρχαία Ελλάδα, δηλαδή την περιοχή γύρω από τη Δωδώνη και τον ποταμό Αχελώο... διότι εκεί κατοικούσαν οι Σελλοί και εκείνοι που τότε μεν ονομάζονταν Γραικοί, τώρα δε Έλληνες.»",
    commentary = "Ο μέγας φιλόσοφος Αριστοτέλης διασώζει την ιστορική ταύτιση: οι Γραικοί ήταν το αρχαιότερο όνομα των κατοίκων της Ηπείρου και της κοιλάδας της Δωδώνης, οι οποίοι αργότερα ονομάστηκαν Έλληνες. Από αυτούς παρέλαβαν οι Ρωμαίοι το όνομα Graeci."
  ),

  SourceArticle(
    title = "Η Γέννηση του Γραικού από τον Δία και την Πανδώρα",
    author = "Ησίοδος",
    work = "Κατάλογος Γυναικών (Ηοίαι, απόσπ. 5)",
    era = "8ος–7ος αι. π.Χ.",
    greekSnippet = "«κούρη δ᾽ ἐν μεγάροις ἀγαθοῦ Δευκαλίωνος Πανδώρη Διὶ πατρὶ θεῶν σημάντορι πάντων μιχθεῖσ᾽ ἐν φιλότητι τέκεν Γραικὸν μενεχάρμην.»",
    translation = "«Και η κόρη στα ανάκτορα του αγαθού Δευκαλίωνα, η Πανδώρα, αφού ενώθηκε με έρωτα με τον Δία, τον πατέρα και άρχοντα όλων των θεών, γέννησε τον Γραικό τον ατρόμητο πολεμιστή.»",
    commentary = "Το αρχαιότερο σωζόμενο γενεαλογικό κείμενο που συνδέει τον Γραικό απ' ευθείας με τον Δία και την κόρη του Δευκαλίωνα (Πανδώρα Β')."
  ),

  SourceArticle(
    title = "Η Γέννηση των Μακεδόνων και των Μαγνητών",
    author = "Ησίοδος",
    work = "Κατάλογος Γυναικών (απόσπ. 7)",
    era = "8ος–7ος αι. π.Χ.",
    greekSnippet = "«ἣ δ᾽ ὑποκυσαμένη Διὶ γείνατο τερπικεραύνῳ υἷε δύω, Μάγνητα Μακηδόνα θ᾽ ἱππιοχάρμην, οἳ περὶ Πιερίην καὶ Ὀλύμπια δώματ᾽ ἔναιον.»",
    translation = "«Και εκείνη (η Θυία, κόρη του Δευκαλίωνα), μένοντας έγκυος από τον Δία τον βροντόχαρο, γέννησε δύο γιους: τον Μάγνητα και τον Μακεδόνα τον ιπποχαρή, οι οποίοι κατοίκησαν γύρω από την Πιερία και τις κατοικίες του Ολύμπου.»",
    commentary = "Επιβεβαιώνει την κοινή συγγένεια Μακεδόνων, Μαγνητών και Ελλήνων από τον ίδιο γενεαλογικό κορμό του Δευκαλίωνα."
  ),

  SourceArticle(
    title = "Η Διαίρεση των Ελληνικών Φύλων",
    author = "Απολλόδωρος",
    work = "Βιβλιοθήκη (1.7.3)",
    era = "2ος αι. π.Χ.",
    greekSnippet = "«Ἕλληνος δὲ καὶ νύμφης Ὀρσηίδος Δῶρος, Ξοῦθος, Αἴολος... Αἴολος μὲν οὖν βασιλεύων τῶν περὶ τὴν Θεσσαλίαν τόπων τοὺς ἐνοικοῦντας Αἰολεῖς προσηγόρευσε... Δῶρος δὲ τὴν πέραν χώραν Πελοποννήσου λαβὼν τοὺς κατοίκους ἀφ᾽ ἑαυτοῦ Δωριεῖς ἐκάλεσε... Ξοῦθος δὲ λαβὼν τὴν βασιλείαν τῆς Ἀθηναίων χώρας ἔγημε τὴν Ἐρεχθέως θυγατέρα Κρέουσαν, καὶ ἐτέκνωσεν Ἀχαιὸν καὶ Ἴωνα...»",
    translation = "«Από τον Έλληνα και τη νύμφη Ορσηίδα γεννήθηκαν ο Δώρος, ο Ξούθος και ο Αίολος... Ο μεν Αίολος βασίλευσε στη Θεσσαλία και ονόμασε τους κατοίκους Αιολείς... Ο δε Δώρος έλαβε τη χώρα απέναντι από την Πελοπόννησο (Δωρίδα) και ονόμασε τους κατοίκους Δωριείς... Ο δε Ξούθος πήρε για σύζυγο την κόρη του Ερεχθέα Κρέουσα και γέννησε τον Αχαιό και τον Ίωνα...»",
    commentary = "Η κλασική συστηματική καταγραφή της γενεαλογίας που συνδέει όλα τα ελληνικά φύλα με τον Έλληνα."
  )
)

@Composable
fun SourcesView(
  modifier: Modifier = Modifier
) {
  LazyColumn(
    modifier = modifier
      .fillMaxWidth()
      .background(EditorialBg)
      .padding(horizontal = 16.dp, vertical = 12.dp),
    verticalArrangement = Arrangement.spacedBy(16.dp)
  ) {
    item {
      Column(
        modifier = Modifier
          .fillMaxWidth()
          .background(EditorialSurface)
          .border(1.dp, EditorialBorder, RoundedCornerShape(2.dp))
          .padding(16.dp)
      ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
          Icon(
            imageVector = Icons.Default.AutoStories,
            contentDescription = null,
            tint = EditorialGold,
            modifier = Modifier.size(20.dp)
          )
          Spacer(modifier = Modifier.width(8.dp))
          Text(
            text = "ΑΡΧΑΙΟΓΡΑΦΙΑ & ΠΗΓΕΣ",
            style = MaterialTheme.typography.titleMedium,
            fontFamily = FontFamily.Serif,
            fontWeight = FontWeight.Bold,
            color = EditorialInk
          )
        }

        Spacer(modifier = Modifier.height(6.dp))

        Text(
          text = "Αυτούσια αρχαία χωρία και κριτικά σχόλια από τους σπουδαιότερους αρχαίους συγγραφείς που θεμελιώνουν τη μυθολογική καταγωγή του Έλληνα, του Γραικού και των πρώτων γενεών.",
          style = MaterialTheme.typography.bodyLarge,
          fontFamily = FontFamily.Serif,
          color = EditorialInk
        )
      }
    }

    items(ancientArticles.size) { index ->
      val article = ancientArticles[index]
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
            verticalAlignment = Alignment.Top
          ) {
            Column(modifier = Modifier.weight(1f)) {
              Text(
                text = article.title,
                style = MaterialTheme.typography.titleLarge,
                fontFamily = FontFamily.Serif,
                fontWeight = FontWeight.Bold,
                color = EditorialInk
              )

              Text(
                text = "${article.author} • ${article.work} (${article.era})",
                fontSize = 11.sp,
                fontFamily = FontFamily.Serif,
                fontStyle = FontStyle.Italic,
                color = EditorialGold
              )
            }
          }

          Spacer(modifier = Modifier.height(10.dp))
          HorizontalDivider(thickness = 0.5.dp, color = EditorialBorder)
          Spacer(modifier = Modifier.height(10.dp))

          // Greek Text
          Box(
            modifier = Modifier
              .fillMaxWidth()
              .background(EditorialBg)
              .border(0.5.dp, EditorialBorder, RoundedCornerShape(2.dp))
              .padding(12.dp)
          ) {
            Text(
              text = article.greekSnippet,
              fontSize = 12.sp,
              fontFamily = FontFamily.Serif,
              fontStyle = FontStyle.Italic,
              lineHeight = 19.sp,
              color = EditorialInk
            )
          }

          Spacer(modifier = Modifier.height(8.dp))

          // Translation
          Text(
            text = article.translation,
            fontSize = 12.sp,
            fontFamily = FontFamily.Serif,
            lineHeight = 18.sp,
            color = EditorialInk
          )

          Spacer(modifier = Modifier.height(10.dp))

          // Commentary
          Box(
            modifier = Modifier
              .fillMaxWidth()
              .background(EditorialGoldLight)
              .padding(10.dp)
          ) {
            Column {
              Text(
                text = "ΙΣΤΟΡΙΚΗ & ΦΙΛΟΛΟΓΙΚΗ ΕΡΜΗΝΕΙΑ",
                fontSize = 9.sp,
                fontWeight = FontWeight.Bold,
                color = EditorialInk,
                letterSpacing = 0.8.sp
              )
              Spacer(modifier = Modifier.height(2.dp))
              Text(
                text = article.commentary,
                fontSize = 11.sp,
                fontFamily = FontFamily.Serif,
                lineHeight = 16.sp,
                color = EditorialInk
              )
            }
          }
        }
      }
    }
  }
}
