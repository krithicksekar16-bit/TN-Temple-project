const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const STATIC_DIR = path.join(__dirname, 'static');

// Map: local filename -> Wikipedia article title (exact Wikipedia page name with underscores)
const templeWikipediaPages = {
  'alangudi_guru.jpg': 'Apatsahayesvarar_Temple',
  'kanjanur_sukran.jpg': 'Agniswarar_Temple',
  'suriyanar_kovil.jpg': 'Suryanar_Kovil',
  'thiruvenkadu_budhan.jpg': 'Swetharanyeswarar_temple',
  'keezhaperumpallam_kethu.jpg': 'Naganathaswamy_Temple,_Keezhperumpallam',
  'thirunageswaram_raghu.jpg': 'Naganathaswamy_Temple,_Thirunageswaram',
  'thirunallar_saneeswara.jpg': 'Dharbaranyeswarar_Temple',
  'vaitheeswaran_kovil.jpg': 'Vaitheeswaran_Koil',
  'thiruchendur_murugan.jpg': 'Thiruchendur_Murugan_Temple',
  'tiruttani_murugan.jpg': 'Subramania_Swamy_Temple,_Tiruttani',
  'pazhamudircholai_murugan.jpg': 'Pazhamudircholai',
  'thiruparankundram_murugan.jpg': 'Thiruparankundram_Murugan_Temple',
  'swamimalai_murugan.jpg': 'Swamimalai_Murugan_Temple',
  'kumbakonam_sarangapani.jpg': 'Sarangapani_temple',
  'kumbakonam_adi_kumbeswarar.jpg': 'Adi_Kumbeswarar_Temple',
  'trichy_rockfort_ucchi_pillayar.jpg': 'Ucchi_Pillayar_Temple',
  'samayapuram_mariamman.jpg': 'Samayapuram_Mariamman_Temple',
  'srivilliputhur_andal.jpg': 'Srivilliputhur_Andal_temple',
  'suchindram_thanumalayan.jpg': 'Thanumalayan_Temple',
  'kanyakumari_bhagavathy.jpg': 'Bhagavathi_Amman_Temple,_Kanyakumari',
  'kanniyakumari_nagaraja.jpg': 'Nagaraja_Temple,_Nagercoil',
  'tenkasi_kasi_viswanathar.jpg': 'Kasi_Viswanathar_Temple,_Tenkasi',
  'sankaranankovil_sankaranarayana.jpg': 'Sankaranayinarkoil',
  'thirukadaiyur_amritaghateswarar.jpg': 'Amritaghateswarar_Temple',
  'thirumanancheri_udvaganatha.jpg': 'Kalyanasundareswarar_temple,_Thirumanancheri',
  'avinashi_lingeswarar.jpg': 'Avinashi_Lingeshwarar_temple',
  'karur_pasupatheeswarar.jpg': 'Pasupathiswarar_Temple',
  'thiruvallur_veeraraghava.jpg': 'Veeraraghava_Temple',
  'kancheepuram_agastheeswarar.jpg': 'Agastheeswarar_Temple',
  'salem_attur_kasi_viswanathar.jpg': 'Attur',
  'salem_kalangi_siddhar.jpg': 'Kalanginathar_temple',
  'salem_kanjamalai_siddheswarar.jpg': 'Kanjamalai',
  'salem_kumaragiri_dhandayuthapani.jpg': 'Salem,_Tamil_Nadu',
  'kurinji_andavar_kodaikanal.jpg': 'Kurinji_Andavar_Temple',
  'cuddalore_padaleeswarar.jpg': 'Pataleeswarar_Temple',
};

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    protocol.get(url, {
      headers: { 'User-Agent': 'TempleProject/1.0 (educational project; contact@example.com)' }
    }, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        downloadFile(response.headers.location, destPath).then(resolve).catch(reject);
        return;
      }
      if (response.statusCode !== 200) {
        reject(new Error(`HTTP ${response.statusCode}`));
        return;
      }
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => {
        const buffer = Buffer.concat(chunks);
        fs.writeFileSync(destPath, buffer);
        console.log(`  ✓ Downloaded: ${(buffer.length / 1024).toFixed(1)} KB`);
        resolve(buffer.length);
      });
      response.on('error', reject);
    }).on('error', reject);
  });
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, {
      headers: { 
        'User-Agent': 'TempleProject/1.0 (educational project; contact@example.com)',
        'Accept': 'application/json'
      }
    }, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        fetchJson(response.headers.location).then(resolve).catch(reject);
        return;
      }
      let data = '';
      response.on('data', chunk => data += chunk);
      response.on('end', () => {
        try {
          resolve({ statusCode: response.statusCode, data: JSON.parse(data) });
        } catch (e) {
          reject(new Error(`JSON parse error: ${e.message}`));
        }
      });
      response.on('error', reject);
    }).on('error', reject);
  });
}

async function getImageUrl(pageTitle) {
  // Method 1: Wikipedia REST API page summary
  try {
    const result = await fetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${pageTitle}`);
    if (result.statusCode === 200 && result.data) {
      const d = result.data;
      // Get original image (high res) or thumbnail
      if (d.originalimage && d.originalimage.source) {
        return d.originalimage.source;
      }
      if (d.thumbnail && d.thumbnail.source) {
        // Convert to larger size
        return d.thumbnail.source.replace(/\/\d+px-/, '/800px-');
      }
    }
  } catch (e) {
    console.log(`  [REST API failed: ${e.message}]`);
  }

  // Method 2: MediaWiki API with pageimages
  try {
    const result = await fetchJson(`https://en.wikipedia.org/w/api.php?action=query&titles=${pageTitle}&prop=pageimages&format=json&pithumbsize=800&pilicense=any`);
    if (result.statusCode === 200 && result.data.query) {
      const pages = result.data.query.pages;
      const page = Object.values(pages)[0];
      if (page && page.thumbnail && page.thumbnail.source) {
        return page.thumbnail.source;
      }
    }
  } catch (e) {
    console.log(`  [MW API failed: ${e.message}]`);
  }

  // Method 3: Try alternate page titles
  const altTitles = [
    pageTitle.replace(/_/g, ' '),
    pageTitle.replace(/Temple/g, 'temple'),
    pageTitle.replace(/temple/g, 'Temple'),
  ];
  
  for (const alt of altTitles) {
    try {
      const result = await fetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(alt)}`);
      if (result.statusCode === 200 && result.data) {
        if (result.data.originalimage?.source) return result.data.originalimage.source;
        if (result.data.thumbnail?.source) return result.data.thumbnail.source.replace(/\/\d+px-/, '/800px-');
      }
    } catch (e) { /* skip */ }
  }

  return null;
}

async function main() {
  const entries = Object.entries(templeWikipediaPages);
  console.log(`\n📥 Downloading ${entries.length} real temple images...\n`);
  
  let success = 0;
  let failed = 0;
  const failures = [];
  
  for (const [filename, pageTitle] of entries) {
    const destPath = path.join(STATIC_DIR, filename);
    console.log(`[${success + failed + 1}/${entries.length}] ${filename} (${pageTitle})`);
    
    try {
      const imageUrl = await getImageUrl(pageTitle);
      
      if (!imageUrl) {
        throw new Error(`No image found for: ${pageTitle}`);
      }
      
      console.log(`  URL: ${imageUrl.substring(0, 100)}...`);
      await downloadFile(imageUrl, destPath);
      success++;
    } catch (err) {
      console.log(`  ✗ FAILED: ${err.message}`);
      failed++;
      failures.push({ filename, pageTitle, error: err.message });
    }
    
    await new Promise(r => setTimeout(r, 300));
  }
  
  console.log(`\n${'='.repeat(50)}`);
  console.log(`✅ Downloaded: ${success}/${entries.length}`);
  if (failed > 0) {
    console.log(`❌ Failed: ${failed}`);
    failures.forEach(f => console.log(`  - ${f.filename} (${f.pageTitle}): ${f.error}`));
  }
}

main().catch(console.error);
