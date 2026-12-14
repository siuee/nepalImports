// Isolated CI-only interaction checks. A browser drives the local build without provider credentials.
const {chromium}=require("playwright-core");
const {spawn}=require("node:child_process");
const assert=require("node:assert/strict");
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const origin="http://127.0.0.1:31979";

async function verify(browser,width) {
  const page=await browser.newPage({viewport:{width,height:860}});
  const errors=[],privateRequests=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{
    if (r.url().includes("/api/assessment") || r.url().includes("ph=") || r.postData()?.includes("calcium_chloride")) privateRequests.push(r.method());
  });
  await page.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());
  await page.goto(origin+"/municipalities/40702");
  const button=page.getByRole("button",{name:/Check evidence/});
  await button.click();
  await page.getByText(/Insufficient evidence/).first().waitFor();
  await page.locator('[name="varietyId"]').selectOption("deuti");
  await page.locator('[name="zone"]').selectOption("mid_hill");
  await page.locator('[name="elevationM"]').fill("699");
  await button.click();
  await page.getByText(/Deuti.*Outside range/).first().waitFor();
  await page.locator('select[name="land"]').selectOption("prohibited");
  await button.click();
  await page.getByText(/Reported restriction/).first().waitFor();
  await page.locator("#local input[type=checkbox]").check();
  await page.locator('[name="ph"]').fill("6");
  await page.locator('[name="depth"]').fill("12");
  await page.locator('[name="date"]').fill("2024-01-01");
  await page.locator('[name="method"]').selectOption("calcium_chloride");
  await button.click();
  await page.getByText(/Your reported pH/).first().waitFor();
  await page.locator("#local button[type=reset]").click();
  assert.equal(await page.locator('[name="ph"]').count(),0);
  assert.equal(privateRequests.length,0);
  const checkWidth=async()=>{
    const layout=await page.evaluate(()=>({
      extra:document.documentElement.scrollWidth-innerWidth,
      outside:[...document.querySelectorAll("body *")].filter(el=>el.getBoundingClientRect().right>innerWidth+1 &&
        !el.closest(".scroll, [style*='overflow']"))
        .slice(0,16).map(el=>[el.tagName,el.getAttribute("class"),Math.round(el.getBoundingClientRect().right)])
    }));
    assert.ok(layout.extra<=1,"page overflow "+width+" "+JSON.stringify(layout));
  };
  await checkWidth();
  await page.goto(origin+"/districts/tanahu");
  await page.getByText(/73,244/).first().waitFor();
  await page.getByLabel(/Harvested area/).fill("2");
  await page.getByLabel(/Optional baseline/).fill("2");
  await page.getByLabel(/Your assumed yield/).fill("2.5");
  await page.getByText(/Change.*1 t/).first().waitFor();
  await checkWidth();
  await page.goto(origin+"/trade?hsCode=10059000");
  await page.waitForLoadState("networkidle");
  const filters=page.locator(".evidence-grid select");
  await filters.nth(1).selectOption("export");
  await page.getByText(/No validated record/).waitFor();
  await filters.nth(2).selectOption("fiscal_year");
  await page.getByText(/2,957 kg/).first().waitFor();
  await filters.first().selectOption("09083110");
  await page.getByText(/6,395,842 kg/).first().waitFor();
  await checkWidth();
  const boards=require("../data/ampisMarkets.json");
  await page.route("**/api/prices?*",route=>{
    // UI fixture only. Real board parsing is tested separately.
    const url=new URL(route.request().url());
    const market=boards.find(m=>m.id===url.searchParams.get("market"));
    if (!market) return route.fulfill({status:503,json:{message:"Fixture unavailable"}});
    return route.fulfill({json:{market,ok:true,sourceId:"np-ampis",source:"AMPIS",sourceUrl:origin+"/",
      quoteStage:"wholesale",currency:"NPR",verification:"validated",freshness:"stale",referenceDate:"2024-02-29",
      fetchedAt:"2024-02-29T12:00:00.000Z",sourceReleaseId:"fixture-"+market.id,count:1,unmapped:0,
      items:[{catalogMatch:true,cat:"vegetable",commodity:"fixture",englishLabel:"Fixture",commodityId:"fixture",unit:"kg",
        minimum:1,maximum:20,average:market.id===boards[0].id?15:10,sourceLocator:"fixture row"}]}});
  });
  await page.goto(origin+"/#market");
  await page.getByLabel("Select market or region").selectOption(boards[0].id);
  await page.locator("summary").filter({hasText:"Compare wholesale boards"}).click();
  await page.locator("select[name=market]").selectOption(boards[4].id);
  await page.getByRole("button",{name:/Compare ·/}).click();
  await page.getByRole("cell",{name:"5",exact:true}).first().waitFor();
  await page.locator("summary").filter({hasText:"How much onion"}).click();
  await page.getByText(/194,905,317 kg/).first().waitFor();
  await checkWidth();
  assert.deepEqual(errors,[]);
  console.log("Field privacy, reset, evidence gates and trade filters passed",width);
  await page.close();
}
(async()=>{
  const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","31979"],
    {stdio:"inherit",env:{...process.env,CRON_SECRET:"",UPSTASH_REDIS_REST_URL:"",UPSTASH_REDIS_REST_TOKEN:""}});
  let browser;
  try {
    for(let i=0;i<50;i++) {
      if(await fetch(origin+"/methodology").then(r=>r.ok,()=>false)) break;
      await delay(300);
    }
    browser=await chromium.launch({channel:"chrome",headless:true});
    for(const width of [390,1366]) await verify(browser,width);
  } finally {await browser?.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
