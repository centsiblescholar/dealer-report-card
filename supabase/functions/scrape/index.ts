import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// ============================================================
// TECH FINGERPRINTS (port of Python TECH_FINGERPRINTS)
// ============================================================
const TECH_FINGERPRINTS: Record<string, string[]> = {
  // Website Platforms
  'Dealer.com': ['dealer.com/content', 'dealer.com/widget', 'ddc-site', 'dealerdotcom', 'ddc.'],
  'DealerOn': ['dealeron.com', 'dealeron_', 'DealerOn'],
  'Dealer Inspire': ['dealerinspire.com', 'dealer-inspire', 'di-plugin'],
  'DealerSocket': ['dealersocket.com', 'DealerSocket'],
  'SavvyDealer': ['savvydealer.com', 'savvy-dealer', 'SavvyDealer'],
  'Sincro': ['sincrodigital.com', 'sincro.'],
  'Dealer eProcess': ['dealereprocess.com', 'eProcess'],
  'fusionZone': ['fusionzone.com', 'fzautomotive'],
  'Dealer Fire': ['dealerfire.com', 'DealerFire'],
  'Fox Dealer': ['foxdealer.com', 'FoxDealer'],
  // DMS / CRM
  'CDK Global': ['cdkglobal.com', 'cdk.com', 'cdkconnect', 'fortellis.io'],
  'Reynolds & Reynolds': ['rfrk.com', 'reynoldsretailmanagement'],
  'Tekion': ['tekion.com', 'tekioncloud'],
  'VinSolutions': ['vinsolutions.com', 'VinSolutions', 'vinmanager'],
  'Elead CRM': ['eleadcrm.com', 'elead1one', 'Elead'],
  'DealerPeak': ['dealerpeak.com'],
  // Chat / Messaging
  'Podium': ['podium.com', 'podium-widget', 'webchat.podium'],
  'LivePerson': ['liveperson.net', 'LivePerson'],
  'Gubagoo': ['gubagoo.com', 'Gubagoo'],
  'ActivEngage': ['activengage.com', 'ActivEngage'],
  'CarChat24': ['carchat24.com'],
  'Kenect': ['kenect.com'],
  // Digital Retailing
  'Roadster': ['roadster.com', 'Express Storefront'],
  'AutoFi': ['autofi.com', 'AutoFi'],
  'GoMoto': ['gomoto.com'],
  'MakeMyDeal': ['makemydeal.com', 'MakeMyDeal'],
  'Accelerate (CDK)': ['cdk-modern-retail', 'accelerate-my-deal'],
  // Marketing
  'Google Analytics 4': ['gtag/js', 'google-analytics.com/g/'],
  'Google Analytics (UA)': ['UA-', 'google-analytics.com/analytics.js'],
  'Google Tag Manager': ['googletagmanager.com', 'GTM-'],
  'Facebook Pixel': ['facebook.com/tr', 'fbevents.js', 'fbq('],
  'Google Ads': ['googleads.g.doubleclick', 'adservice.google'],
  'Bing Ads': ['bat.bing.com', 'UET'],
  'Lotlinx': ['lotlinx.com'],
  'PureCars': ['purecars.com'],
  'Netsertive': ['netsertive.com'],
  'Fullpath': ['fullpath.com', 'autoleadstar.com'],
  'Dealer Alchemist': ['dealeralchemist.com'],
  // Inventory
  'HomeNet': ['homenetauto.com'],
  'vAuto': ['vauto.com', 'vAuto'],
  'CarGurus': ['cargurus.com/widgets'],
  'TrueCar': ['truecar.com', 'TrueCar'],
  // Trade-In
  'KBB ICO': ['kbb.com/ico', 'InstantCashOffer'],
  'TradePending': ['tradepending.com'],
  'CarOffer': ['caroffer.com'],
  // Scheduling
  'Xtime': ['xtime.com', 'Xtime'],
}

const CATEGORY_MAP: Record<string, string> = {
  'Dealer.com': 'website_platform', 'DealerOn': 'website_platform', 'Dealer Inspire': 'website_platform',
  'DealerSocket': 'website_platform', 'SavvyDealer': 'website_platform', 'Sincro': 'website_platform',
  'Dealer eProcess': 'website_platform', 'fusionZone': 'website_platform', 'Dealer Fire': 'website_platform',
  'Fox Dealer': 'website_platform',
  'CDK Global': 'dms_crm', 'Reynolds & Reynolds': 'dms_crm', 'Tekion': 'dms_crm',
  'VinSolutions': 'dms_crm', 'Elead CRM': 'dms_crm', 'DealerPeak': 'dms_crm',
  'Podium': 'chat_messaging', 'LivePerson': 'chat_messaging', 'Gubagoo': 'chat_messaging',
  'ActivEngage': 'chat_messaging', 'CarChat24': 'chat_messaging', 'Kenect': 'chat_messaging',
  'Roadster': 'digital_retailing', 'AutoFi': 'digital_retailing', 'GoMoto': 'digital_retailing',
  'MakeMyDeal': 'digital_retailing', 'Accelerate (CDK)': 'digital_retailing',
  'Google Analytics 4': 'marketing_retargeting', 'Google Analytics (UA)': 'marketing_retargeting',
  'Google Tag Manager': 'marketing_retargeting', 'Facebook Pixel': 'marketing_retargeting',
  'Google Ads': 'marketing_retargeting', 'Bing Ads': 'marketing_retargeting',
  'Lotlinx': 'marketing_retargeting', 'PureCars': 'marketing_retargeting',
  'Netsertive': 'marketing_retargeting', 'Fullpath': 'marketing_retargeting',
  'Dealer Alchemist': 'marketing_retargeting',
  'HomeNet': 'inventory_tools', 'vAuto': 'inventory_tools', 'CarGurus': 'inventory_tools', 'TrueCar': 'inventory_tools',
  'KBB ICO': 'trade_in_tools', 'TradePending': 'trade_in_tools', 'CarOffer': 'trade_in_tools',
  'Xtime': 'scheduling',
}

const OEM_BRANDS = [
  'Toyota', 'Honda', 'Ford', 'Chevrolet', 'Chevy', 'Nissan', 'Hyundai', 'Kia',
  'Jeep', 'Ram', 'Dodge', 'Chrysler', 'GMC', 'Buick', 'Cadillac', 'BMW',
  'Mercedes-Benz', 'Audi', 'Volkswagen', 'Subaru', 'Mazda', 'Lexus', 'Acura',
  'Infiniti', 'Volvo', 'Lincoln', 'Genesis', 'Mitsubishi', 'Land Rover',
  'Jaguar', 'Porsche', 'MINI', 'Tesla', 'Rivian',
]

// ============================================================
// HELPERS
// ============================================================

function parsePrice(val: string | number): number {
  if (typeof val === 'number') return val
  const cleaned = String(val).replace(/[^\d.]/g, '')
  return parseFloat(cleaned) || 0
}

function extractJsonLd(html: string): any[] {
  const results: any[] = []
  const regex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  let match
  while ((match = regex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1])
      if (Array.isArray(parsed)) results.push(...parsed)
      else results.push(parsed)
    } catch { /* ignore */ }
  }
  return results
}

// ============================================================
// CORE FUNCTIONS
// ============================================================

function getDealerBasics(url: string, html: string, jsonLdData: any[]): Record<string, any> {
  const info: Record<string, any> = {
    url,
    domain: new URL(url).hostname,
    title: '',
    dealer_name: '',
    phone: '',
    address: '',
    brands: [],
    meta_description: '',
  }

  // Title
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
  if (titleMatch) {
    info.title = titleMatch[1].trim()
    for (const sep of ['|', ' - ', ':']) {
      if (info.title.includes(sep)) {
        info.dealer_name = info.title.split(sep)[0].trim()
        break
      }
    }
    if (!info.dealer_name) info.dealer_name = info.title
  }

  // Meta description
  const metaMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)
    || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i)
  if (metaMatch) info.meta_description = metaMatch[1]

  // Phone from tel: links
  const telMatch = html.match(/href=["']tel:([^"']+)["']/i)
  if (telMatch) info.phone = telMatch[1].replace(/[^\d+\-.()\s]/g, '').trim()

  // JSON-LD structured data
  for (const item of jsonLdData) {
    if (item['@type'] === 'AutoDealer' || item['@type'] === 'LocalBusiness') {
      if (item.name) info.dealer_name = item.name
      if (item.telephone) info.phone = item.telephone
      if (item.address) {
        const a = item.address
        const parts = [a.streetAddress, a.addressLocality, a.addressRegion, a.postalCode].filter(Boolean)
        info.address = parts.join(', ')
      }
    }
  }

  // OEM brands from title
  const titleLower = (info.title + ' ' + info.dealer_name).toLowerCase()
  for (const brand of OEM_BRANDS) {
    if (titleLower.includes(brand.toLowerCase()) && !info.brands.includes(brand)) {
      info.brands.push(brand)
    }
  }

  return info
}

function detectTechStack(html: string): Record<string, any> {
  const detected: Record<string, string[]> = {
    website_platform: [], dms_crm: [], chat_messaging: [], digital_retailing: [],
    marketing_retargeting: [], inventory_tools: [], trade_in_tools: [], scheduling: [],
    all_detected: [],
  }

  const htmlLower = html.toLowerCase()

  for (const [techName, fingerprints] of Object.entries(TECH_FINGERPRINTS)) {
    for (const fp of fingerprints) {
      if (htmlLower.includes(fp.toLowerCase())) {
        const cat = CATEGORY_MAP[techName] || 'marketing_retargeting'
        if (!detected[cat].includes(techName)) detected[cat].push(techName)
        if (!detected.all_detected.includes(techName)) detected.all_detected.push(techName)
        break
      }
    }
  }

  return detected
}

function analyzeSeo(url: string, html: string): Record<string, any> {
  const seo: Record<string, any> = {
    score: 0, grade: 'F', checks: [],
    title_tag: '', meta_description: '',
    has_ssl: url.startsWith('https'),
  }
  let points = 0
  const maxPoints = 90 // we can't check sitemap/robots from edge function easily, skip those

  // SSL
  if (seo.has_ssl) { points += 10; seo.checks.push(['HTTPS/SSL', true, 'Site uses HTTPS']) }
  else seo.checks.push(['HTTPS/SSL', false, 'Site not using HTTPS — critical security issue'])

  // Title
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
  const titleLen = titleMatch ? titleMatch[1].trim().length : 0
  seo.title_tag = titleMatch ? titleMatch[1].trim() : ''
  if (titleLen >= 30 && titleLen <= 60) { points += 10; seo.checks.push(['Title Tag', true, `Good length (${titleLen} chars)`]) }
  else if (titleLen > 0) { points += 5; seo.checks.push(['Title Tag', 'partial', `Present but suboptimal (${titleLen} chars)`]) }
  else seo.checks.push(['Title Tag', false, 'Missing title tag'])

  // Meta description
  const metaMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)
    || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i)
  const descLen = metaMatch ? metaMatch[1].length : 0
  if (descLen >= 120 && descLen <= 160) { points += 10; seo.checks.push(['Meta Description', true, `Good length (${descLen} chars)`]) }
  else if (descLen > 0) { points += 5; seo.checks.push(['Meta Description', 'partial', `Present but suboptimal (${descLen} chars)`]) }
  else seo.checks.push(['Meta Description', false, 'Missing meta description'])

  // H1
  const h1Matches = html.match(/<h1[^>]*>/gi) || []
  if (h1Matches.length === 1) { points += 10; seo.checks.push(['H1 Tag', true, 'Single H1 found']) }
  else if (h1Matches.length > 1) { points += 5; seo.checks.push(['H1 Tag', 'partial', `Multiple H1 tags (${h1Matches.length})`]) }
  else seo.checks.push(['H1 Tag', false, 'No H1 tag found'])

  // Viewport
  if (html.includes('name="viewport"') || html.includes("name='viewport'")) {
    points += 10; seo.checks.push(['Mobile Viewport', true, 'Viewport meta tag present'])
  } else seo.checks.push(['Mobile Viewport', false, 'Missing viewport meta tag'])

  // Schema
  const schemaCount = (html.match(/application\/ld\+json/gi) || []).length
  if (schemaCount > 0) { points += 10; seo.checks.push(['Schema Markup', true, `${schemaCount} structured data blocks found`]) }
  else seo.checks.push(['Schema Markup', false, 'No JSON-LD schema markup found'])

  // Image alt tags
  const imgTags = html.match(/<img[^>]+>/gi) || []
  const withAlt = imgTags.filter(t => /alt=["'][^"']+["']/.test(t)).length
  const altRatio = imgTags.length ? withAlt / imgTags.length : 1
  if (altRatio >= 0.8) { points += 10; seo.checks.push(['Image Alt Tags', true, `${withAlt}/${imgTags.length} images have alt text`]) }
  else if (altRatio >= 0.5) { points += 5; seo.checks.push(['Image Alt Tags', 'partial', `Only ${withAlt}/${imgTags.length} images have alt text`]) }
  else seo.checks.push(['Image Alt Tags', false, `Only ${withAlt}/${imgTags.length} images have alt text`])

  // Word count (rough)
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  const wordCount = text.split(' ').filter(w => w.length > 2).length
  if (wordCount >= 500) { points += 10; seo.checks.push(['Content Depth', true, `~${wordCount} words on homepage`]) }
  else if (wordCount >= 200) { points += 5; seo.checks.push(['Content Depth', 'partial', `Light content (~${wordCount} words)`]) }
  else seo.checks.push(['Content Depth', false, `Very thin content (~${wordCount} words) — likely JS-rendered`])

  // GA4 check
  const hasGA4 = html.includes('gtag/js') || html.includes('google-analytics.com/g/')
  if (!hasGA4) seo.checks.push(['GA4 Analytics', false, 'Google Analytics 4 not detected'])
  else { points += 10; seo.checks.push(['GA4 Analytics', true, 'Google Analytics 4 detected']) }

  seo.score = Math.round((points / (maxPoints + 10)) * 100)
  if (seo.score >= 90) seo.grade = 'A'
  else if (seo.score >= 80) seo.grade = 'B+'
  else if (seo.score >= 70) seo.grade = 'B'
  else if (seo.score >= 60) seo.grade = 'C+'
  else if (seo.score >= 50) seo.grade = 'C'
  else if (seo.score >= 40) seo.grade = 'D'
  else seo.grade = 'F'

  return seo
}

function identifyOpportunities(tech: Record<string, any>, seo: Record<string, any>, inventory: Record<string, any>): any[] {
  const opps: any[] = []

  if (!tech.digital_retailing?.length) opps.push({
    category: 'Digital Retailing',
    priority: 'HIGH',
    detail: 'No online buying/payment tools detected (Roadster, AutoFi, MakeMyDeal).',
    pitch_angle: "Consumers expect to start the deal online. This dealer is losing leads to competitors with digital retailing.",
  })

  if (!tech.trade_in_tools?.length) opps.push({
    category: 'Trade-In Tools',
    priority: 'HIGH',
    detail: 'No trade-in valuation tool detected (KBB ICO, TradePending, etc.).',
    pitch_angle: "Trade-in tools capture leads at the top of the funnel. This is also a natural ValueShield tie-in.",
  })

  if (!tech.chat_messaging?.length) opps.push({
    category: 'Chat / Messaging',
    priority: 'MEDIUM',
    detail: 'No chat widget detected on the website.',
    pitch_angle: "Live chat captures after-hours leads. Shoppers browsing at 9pm won't fill out a contact form.",
  })

  if ((seo.score || 0) < 60) opps.push({
    category: 'SEO Services',
    priority: 'HIGH',
    detail: `SEO score is ${seo.score}/100 (Grade: ${seo.grade}). Multiple on-page issues found.`,
    pitch_angle: "Poor SEO = invisible to local shoppers. Simple fixes could dramatically improve organic traffic.",
  })

  if (!tech.scheduling?.length) opps.push({
    category: 'Service Scheduling',
    priority: 'MEDIUM',
    detail: 'No online service scheduling tool detected.',
    pitch_angle: "Online scheduling reduces phone calls and increases service lane throughput.",
  })

  const marketing = tech.marketing_retargeting || []
  if (!marketing.includes('Google Analytics 4') && marketing.includes('Google Analytics (UA)')) opps.push({
    category: 'Analytics Upgrade',
    priority: 'LOW',
    detail: 'Still running Universal Analytics (deprecated July 2023).',
    pitch_angle: "They may be flying blind on website analytics. GA4 migration is an easy conversation starter.",
  })

  const total = inventory.total_count || 0
  if (total > 0 && total < 50) opps.push({
    category: 'Inventory Visibility',
    priority: 'MEDIUM',
    detail: `Only ${total} vehicles detected online. Low online inventory visibility.`,
    pitch_angle: "Thin online inventory hurts both SEO and lead generation. Merchandising tools can help.",
  })

  if (tech.website_platform?.some((p: string) => p.toLowerCase().includes('cdk') || p.toLowerCase().includes('dealer.com'))) opps.push({
    category: 'CDK Contract Timing',
    priority: 'MEDIUM',
    detail: 'CDK/Dealer.com stack detected. CDK contracts typically run 3–5 years.',
    pitch_angle: "If renewal is coming up, this is prime time to pitch alternative DMS or CRM solutions.",
  })

  return opps
}

async function scrapeInventory(baseUrl: string, html: string, jsonLdData: any[]): Promise<Record<string, any>> {
  const inventory: Record<string, any> = {
    new_count: 0, used_count: 0, certified_count: 0, total_count: 0,
    avg_new_price: 0, avg_used_price: 0,
    makes: {}, models: {}, years: {}, price_ranges: {},
    sample_vehicles: [],
  }

  // Extract vehicles from JSON-LD
  for (const item of jsonLdData) {
    const items: any[] = item['@type'] === 'ItemList'
      ? (item.itemListElement || []).map((e: any) => e.item || e)
      : [item]

    for (const v of items) {
      if (!['Car', 'Vehicle', 'Product'].includes(v['@type'])) continue

      const vehicle: Record<string, any> = {}
      vehicle.year = v.modelDate || v.vehicleModelDate || ''
      vehicle.make = typeof v.brand === 'object' ? v.brand?.name : (v.brand || v.manufacturer || '')
      vehicle.model = v.model || v.name || ''
      vehicle.vin = v.vehicleIdentificationNumber || ''

      const offerPrice = Array.isArray(v.offers) ? v.offers[0]?.price : v.offers?.price
      vehicle.price = parsePrice(offerPrice || 0)

      const cond = String(v.itemCondition || '')
      vehicle.condition = cond.includes('New') ? 'new' : cond.includes('Used') ? 'used' : 'unknown'

      if (vehicle.make || vehicle.model) {
        const existing = inventory.sample_vehicles.find((sv: any) => sv.vin && sv.vin === vehicle.vin)
        if (!existing) {
          inventory.sample_vehicles.push(vehicle)
          if (vehicle.make) inventory.makes[vehicle.make] = (inventory.makes[vehicle.make] || 0) + 1
          const modelKey = `${vehicle.make} ${vehicle.model}`.trim()
          if (modelKey) inventory.models[modelKey] = (inventory.models[modelKey] || 0) + 1
          if (vehicle.year) inventory.years[vehicle.year] = (inventory.years[vehicle.year] || 0) + 1

          const p = vehicle.price
          if (p) {
            const key = p < 20000 ? 'under_20k' : p < 30000 ? '20k_30k' : p < 40000 ? '30k_40k' : p < 50000 ? '40k_50k' : '50k_plus'
            inventory.price_ranges[key] = (inventory.price_ranges[key] || 0) + 1
          }

          if (vehicle.condition === 'new') inventory.new_count++
          else if (vehicle.condition === 'used') inventory.used_count++
        }
      }
    }
  }

  // Try to parse count from HTML text
  const countMatch = html.match(/(\d+)\s*(?:vehicles?|results?|cars?)\s*(?:found|available|in stock)?/i)
  if (countMatch) {
    const c = parseInt(countMatch[1])
    if (c > 5 && c < 5000) {
      if (!inventory.new_count && !inventory.used_count) {
        inventory.total_count = c
      }
    }
  }

  // Look for inventory links and try to scrape one
  const invLinkMatch = html.match(/href=["']([^"']*(?:new-inventory|used-inventory|new-vehicles|used-vehicles|inventory)[^"']*)["']/gi)
  if (invLinkMatch && invLinkMatch.length > 0) {
    for (const linkHtml of invLinkMatch.slice(0, 3)) {
      try {
        const hrefMatch = linkHtml.match(/href=["']([^"']+)["']/)
        if (!hrefMatch) continue
        const invUrl = new URL(hrefMatch[1], baseUrl).href
        const invResp = await fetch(invUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
          signal: AbortSignal.timeout(8000),
        })
        if (!invResp.ok) continue
        const invHtml = await invResp.text()

        // Parse count
        const countM = invHtml.match(/(\d+)\s*(?:vehicles?|results?|cars?)/i)
        if (countM) {
          const c = parseInt(countM[1])
          if (c > 5 && c < 5000) {
            const isNew = invUrl.toLowerCase().includes('new')
            const isUsed = invUrl.toLowerCase().includes('used')
            if (isNew) inventory.new_count = Math.max(inventory.new_count, c)
            else if (isUsed) inventory.used_count = Math.max(inventory.used_count, c)
            else if (!inventory.total_count) inventory.total_count = c
          }
        }

        // Parse JSON-LD from inventory page
        const invJsonLd = extractJsonLd(invHtml)
        for (const item of invJsonLd) {
          if (['Car', 'Vehicle'].includes(item['@type'])) {
            const vehicle: Record<string, any> = {
              make: typeof item.brand === 'object' ? item.brand?.name : (item.brand || ''),
              model: item.model || '',
              year: item.modelDate || '',
              price: parsePrice(item.offers?.price || 0),
              condition: String(item.itemCondition || '').includes('New') ? 'new' : 'used',
              vin: item.vehicleIdentificationNumber || '',
            }
            if (vehicle.make) {
              inventory.sample_vehicles.push(vehicle)
              inventory.makes[vehicle.make] = (inventory.makes[vehicle.make] || 0) + 1
              if (vehicle.condition === 'new') inventory.new_count++
              else inventory.used_count++
            }
          }
        }
        break
      } catch { /* continue */ }
    }
  }

  inventory.total_count = inventory.total_count || inventory.new_count + inventory.used_count + inventory.certified_count || inventory.sample_vehicles.length

  const newPrices = inventory.sample_vehicles.filter((v: any) => v.condition === 'new' && v.price).map((v: any) => v.price)
  const usedPrices = inventory.sample_vehicles.filter((v: any) => v.condition === 'used' && v.price).map((v: any) => v.price)
  if (newPrices.length) inventory.avg_new_price = Math.round(newPrices.reduce((a: number, b: number) => a + b, 0) / newPrices.length)
  if (usedPrices.length) inventory.avg_used_price = Math.round(usedPrices.reduce((a: number, b: number) => a + b, 0) / usedPrices.length)

  return inventory
}

// ============================================================
// MAIN HANDLER
// ============================================================

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  )

  try {
    const { reportId, url } = await req.json()

    if (!reportId || !url) {
      return new Response(JSON.stringify({ error: 'Missing reportId or url' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Update status to running
    await supabaseClient.from('reports').update({ status: 'running' }).eq('id', reportId)

    // Fetch the dealer homepage
    const resp = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
      signal: AbortSignal.timeout(12000),
    })

    if (!resp.ok) throw new Error(`Failed to fetch ${url}: ${resp.status}`)

    const html = await resp.text()
    const jsonLdData = extractJsonLd(html)

    // Run all analysis in parallel where possible
    const [dealer_info, tech_stack, seo, inventory] = await Promise.all([
      Promise.resolve(getDealerBasics(url, html, jsonLdData)),
      Promise.resolve(detectTechStack(url, html)),
      Promise.resolve(analyzeSeo(url, html)),
      scrapeInventory(url, html, jsonLdData),
    ])

    const opportunities = identifyOpportunities(tech_stack, seo, inventory)

    const reportData = { dealer_info, inventory, tech_stack, seo, opportunities }

    // Save completed report
    await supabaseClient
      .from('reports')
      .update({
        status: 'complete',
        dealer_name: dealer_info.dealer_name || url,
        data: reportData,
      })
      .eq('id', reportId)

    // Increment usage counter
    const { data: authData } = await supabaseClient.auth.admin.getUserById(
      (await supabaseClient.from('reports').select('user_id').eq('id', reportId).single()).data?.user_id
    )
    if (authData?.user) {
      await supabaseClient
        .from('profiles')
        .update({ reports_this_month: supabaseClient.rpc('increment', { row_id: authData.user.id }) })
        .eq('id', authData.user.id)
    }

    return new Response(JSON.stringify({ success: true, reportId }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (err) {
    console.error('Scrape error:', err)

    // Try to mark report as error if we have reportId
    try {
      const body = await req.clone().json().catch(() => ({}))
      if (body.reportId) {
        await supabaseClient
          .from('reports')
          .update({ status: 'error', error_message: String(err) })
          .eq('id', body.reportId)
      }
    } catch { /* ignore */ }

    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
