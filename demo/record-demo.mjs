import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const baseUrl = process.env.DEMO_BASE_URL ?? "http://localhost:3000";
const debugPort = Number(process.env.DEMO_DEBUG_PORT ?? 9223);
const targetChrome = process.env.CHROME_PATH ?? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const profile = process.env.DEMO_CHROME_PROFILE ?? `${process.env.TEMP}\\neeraj-fitness-demo-chrome-${debugPort}`;

async function httpReady(url, attempts = 50) {
  for (let i = 0; i < attempts; i++) {
    try { const response = await fetch(url); if (response.ok) return; } catch { /* Wait for local dev server. */ }
    await delay(500);
  }
  throw new Error(`The local frontend did not respond at ${url}`);
}

await httpReady(baseUrl);
spawn(targetChrome, [
  `--remote-debugging-port=${debugPort}`,
  `--user-data-dir=${profile}`,
  `--app=${baseUrl}/`,
  "--kiosk",
  "--no-first-run",
  "--disable-default-apps",
  "--disable-session-crashed-bubble",
  "--autoplay-policy=no-user-gesture-required",
], { detached: true, stdio: "ignore", windowsHide: false }).unref();

let target;
for (let i = 0; i < 40; i++) {
  try {
    const pages = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
    target = pages.find(page => page.type === "page" && page.webSocketDebuggerUrl);
    if (target) break;
  } catch { /* Chrome is still starting. */ }
  await delay(250);
}
if (!target) throw new Error("Chrome DevTools did not expose a page target.");

let nextId = 0;
const pending = new Map();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.addEventListener("open", resolve, { once: true }); ws.addEventListener("error", reject, { once: true }); });
ws.addEventListener("message", event => {
  const message = JSON.parse(event.data);
  if (!message.id) return;
  const task = pending.get(message.id);
  if (!task) return;
  pending.delete(message.id);
  message.error ? task.reject(new Error(message.error.message)) : task.resolve(message.result);
});
function command(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => { pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
}
async function evaluate(expression) {
  const response = await command("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text ?? "Browser evaluation failed");
  return response.result?.value;
}
async function pause(ms = 600) { await delay(ms); }
async function waitFor(expression, timeout = 8000) {
  const until = Date.now() + timeout;
  while (Date.now() < until) { if (await evaluate(`Boolean(${expression})`)) return; await pause(180); }
  throw new Error(`Timed out waiting for browser state: ${expression}`);
}
async function navigate(path) {
  await command("Page.navigate", { url: new URL(path, baseUrl).href });
  const pathname = new URL(path, baseUrl).pathname;
  await waitFor(`document.readyState === "complete" && location.pathname === ${JSON.stringify(pathname)}`, 10000);
  await pause(850);
}
async function moveAndClick(expression) {
  const point = await evaluate(`(()=>{const el=(${expression});if(!el)return null;el.scrollIntoView({block:'center',behavior:'instant'});const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  if (!point) throw new Error(`Could not find click target: ${expression}`);
  await pause(300);
  await command("Input.dispatchMouseEvent", { type: "mouseMoved", x: point.x, y: point.y, pointerType: "mouse" });
  await pause(140);
  await command("Input.dispatchMouseEvent", { type: "mousePressed", x: point.x, y: point.y, button: "left", clickCount: 1, pointerType: "mouse" });
  await command("Input.dispatchMouseEvent", { type: "mouseReleased", x: point.x, y: point.y, button: "left", clickCount: 1, pointerType: "mouse" });
  await pause(650);
}
async function pressKey(key, code, windowsVirtualKeyCode) {
  await command("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode });
  await command("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode });
  await pause(450);
}
async function clickLink(href) { await moveAndClick(`document.querySelector(${JSON.stringify(`a[href="${href}"]`)})`); }
async function clickText(text, tag = "button,a") {
  const expression = `(()=>{const nodes=[...document.querySelectorAll(${JSON.stringify(tag)})];return nodes.find(n=>n.innerText.trim()===${JSON.stringify(text)})||nodes.find(n=>n.innerText.trim().includes(${JSON.stringify(text)}))})()`;
  await moveAndClick(expression);
}
async function setControl(selector, value) {
  const literal = JSON.stringify(String(value));
  const changed = await evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});if(!el)return false;const proto=el instanceof HTMLSelectElement?HTMLSelectElement.prototype:el instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;const setter=Object.getOwnPropertyDescriptor(proto,'value').set;setter.call(el,${literal});if(el._valueTracker)el._valueTracker.setValue('');el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);
  if (!changed) throw new Error(`Missing form control ${selector}`);
  await pause(220);
}
async function setLabel(labelText, value) {
  const changed = await evaluate(`(()=>{const label=[...document.querySelectorAll('label')].find(el=>el.innerText.trim().toLowerCase().startsWith(${JSON.stringify(labelText.toLowerCase())}));if(!label)return false;const el=label.querySelector('input,textarea,select');if(!el)return false;const proto=el instanceof HTMLSelectElement?HTMLSelectElement.prototype:el instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;const setter=Object.getOwnPropertyDescriptor(proto,'value').set;setter.call(el,${JSON.stringify(String(value))});if(el._valueTracker)el._valueTracker.setValue('');el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);
  if (!changed) throw new Error(`Missing labelled control: ${labelText}`);
  await pause(240);
}
async function caption(text, ms = 2000) {
  await evaluate(`(()=>{document.getElementById('nf-demo-caption')?.remove();const d=document.createElement('div');d.id='nf-demo-caption';d.textContent=${JSON.stringify(text)};Object.assign(d.style,{position:'fixed',zIndex:'99999',left:'5.2vw',bottom:'5.5vh',padding:'10px 16px',border:'1px solid rgba(197,190,137,.35)',background:'rgba(9,12,10,.72)',backdropFilter:'blur(14px)',color:'#f1efdf',font:'600 12px/1.2 Arial,sans-serif',letterSpacing:'.2em',textTransform:'uppercase',pointerEvents:'none',opacity:'0',transform:'translateY(8px)',transition:'opacity .45s ease,transform .45s ease'});document.body.appendChild(d);requestAnimationFrame(()=>{d.style.opacity='1';d.style.transform='translateY(0)'});setTimeout(()=>{d.style.opacity='0';d.style.transform='translateY(-5px)'},${ms})})()`);
}
async function login(email, password, path) {
  await navigate("/login");
  await setControl('input[autocomplete="username"]', email);
  await setControl('input[autocomplete="current-password"]', password);
  await clickText("Sign in");
  await waitFor(`location.pathname === ${JSON.stringify(path)}`, 10000);
  await pause(800);
}
async function signOut() { await clickText("Sign out"); await waitFor('location.pathname === "/"', 6000); await pause(500); }

await command("Page.enable");
await command("Runtime.enable");
await command("Input.setIgnoreInputEvents", { ignore: false });
await command("Emulation.setDeviceMetricsOverride", { width: 1536, height: 864, deviceScaleFactor: 1, mobile: false });
await navigate("/");
await evaluate("localStorage.clear(); sessionStorage.clear()");
await command("Page.reload", { ignoreCache: true });
await waitFor('location.pathname === "/" && document.readyState === "complete"', 8000);
await pause(7500);
await caption("NEERAJ FITNESS · TRAIN WITH INTENT", 2600);
await pause(2200);

// Public-facing gym website
for (const [href, label] of [["#about", "THE GYM · OUR APPROACH"], ["#experience", "STRENGTH · COACHING · COMMUNITY"], ["#facilities", "BUILT FOR THE WORK"], ["#gallery", "A CLOSER LOOK"], ["#membership", "MEMBERSHIP OPTIONS"]]) {
  await caption(label, 1800);
  await clickLink(href);
  await pause(1000);
}
const galleryButton = await evaluate(`(()=>document.querySelector('button[aria-label^="Open "]')!==null)()`);
if (galleryButton) { await moveAndClick(`document.querySelector('button[aria-label^="Open "]')`); await pause(900); await pressKey("Escape", "Escape", 27); }
await navigate("/login");
await caption("ONE GYM · ONE SYSTEM", 1600);

// Owner dashboard and member management
await login("admin@neerajfitness.demo", "admin123", "/admin");
await caption("THE OWNER'S VIEW", 1800);
await pause(1200);
await clickText("Members", "nav a");
await waitFor('location.pathname === "/admin/members"');
await pause(800);
await setControl('input[placeholder="Search name, ID or phone"]', "Aarav");
await pause(800);
await moveAndClick(`document.querySelector('a[href="/admin/members/member-MB-1001"]')`);
await waitFor('location.pathname.includes("/admin/members/member-MB-1001")');
for (const tab of ["membership", "attendance", "workout", "diet", "progress", "payments", "notes"]) {
  await moveAndClick(`document.querySelector('a[href="#${tab}"]')`);
  await pause(450);
}
await caption("MEMBERS · MEMBERSHIPS · PROGRESS", 1700);
await navigate("/admin/members/new");
await caption("A MEMBER PROFILE, BUILT IN SECONDS", 2000);
await setLabel("Full name", "Rohan Mehta");
await setLabel("Mobile number", "9876543210");
await setLabel("Email", "rohan.demo@example.com");
await setLabel("Date of birth", "2001-08-15");
await setLabel("Gender", "Male");
await setLabel("Address", "Ghaziabad, Uttar Pradesh");
await setLabel("Membership plan", "half-yearly");
await setLabel("Fitness goal", "Muscle Gain");
await setLabel("Height (cm)", "178");
await setLabel("Weight (kg)", "72");
await setLabel("Assigned trainer", "TR-01");
await setLabel("Staff notes", "Demo profile created during the Neeraj Fitness walkthrough.");
await clickText("Save member");
await waitFor('location.pathname.includes("/admin/members/member-MB-")', 10000);
await pause(1800);

// Reception operations
await signOut();
await login("reception@neerajfitness.demo", "staff123", "/reception");
await caption("A FRONT DESK THAT RUNS SMOOTHLY", 1700);
await pause(1000);
await clickText("Attendance", "nav a");
await waitFor('location.pathname === "/reception/attendance"');
await pause(700);
await caption("MANUAL & QR ATTENDANCE", 1500);
await moveAndClick(`(()=>[...document.querySelectorAll('button')].find(el=>el.innerText.includes('Check out')))()`);
await pause(650);
await clickText("Memberships", "nav a");
await waitFor('location.pathname === "/reception/memberships"');
await pause(800);
await clickText("Record renewal");
await pause(900);

// Trainer plan creation and assignment
await signOut();
await login("trainer@neerajfitness.demo", "trainer123", "/trainer");
await caption("COACHING · CONNECTED", 1500);
await navigate("/trainer/members");
await pause(800);
await navigate("/trainer/workouts");
await setLabel("Plan name", "Chest + Triceps");
await setLabel("Training day", String(new Date().getDay()));
await setLabel("Muscle group", "Chest & Triceps");
await evaluate(`(()=>{const s=document.querySelector('select[multiple]');if(!s)return false;const option=[...s.options].find(o=>o.value==='MB-1001');if(!option)return false;option.selected=true;s.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);
const exercises = [
  ["Bench Press", "4", "10", "90", "Controlled eccentric movement."],
  ["Incline Dumbbell Press", "3", "12", "75", "Keep each rep smooth and controlled."],
  ["Cable Fly", "3", "15", "60", "Use a comfortable range of motion."],
  ["Tricep Pushdown", "3", "12", "60", "Keep elbows close to your sides."],
];
for (let i = 1; i < exercises.length; i++) await clickText("+ Add exercise");
for (let i = 0; i < exercises.length; i++) {
  const [name, sets, reps, rest, notes] = exercises[i];
  await setControl(`input[aria-label="Exercise"]:nth-of-type(${i + 1})`, name).catch(async () => {
    const index = i;
    await evaluate(`(()=>{const els=[...document.querySelectorAll('input[aria-label="Exercise"]')];const e=els[${index}];if(!e)return false;const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;setter.call(e,${JSON.stringify(name)});e._valueTracker?.setValue('');e.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  });
  await evaluate(`(()=>{const groups=[...document.querySelectorAll('input[aria-label="Exercise"]')];const e=groups[${i}]?.closest('div.rounded-lg');if(!e)return false;const set=(sel,val)=>{const x=e.querySelector(sel);if(!x)return;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,val);x._valueTracker?.setValue('');x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}))};set('input[aria-label="Sets"]',${JSON.stringify(sets)});set('input[aria-label="Reps"]',${JSON.stringify(reps)});set('input[aria-label="Rest seconds"]',${JSON.stringify(rest)});set('input[aria-label="Exercise notes"]',${JSON.stringify(notes)});return true})()`);
  await pause(180);
}
await caption("PERSONALIZED PLANS · ASSIGNED BY YOUR TRAINER", 1700);
await clickText("Create and assign plan");
await pause(1200);
let planSaved = await evaluate(`(()=>JSON.parse(localStorage.getItem('neeraj-demo-data-v1')||'{}').workouts?.some(workout=>workout.title==='Chest + Triceps'))()`);
if (!planSaved) {
  await evaluate(`document.querySelector('form')?.requestSubmit()`);
  await waitFor(`JSON.parse(localStorage.getItem("neeraj-demo-data-v1")||"{}").workouts?.some(workout=>workout.title==="Chest + Triceps")`, 8000);
}
await pause(900);

// Member portal and daily workout completion
await signOut();
await login("member@neerajfitness.demo", "member123", "/member");
await caption("YOUR TRAINING · YOUR DAY", 1700);
await pause(1600);
await clickText("Workout", "nav a");
await waitFor('location.pathname === "/member/workout"');
await pause(850);
await caption("TODAY'S WORKOUT · COMPLETE YOUR SETS", 1800);
for (let i = 0; i < exercises.reduce((sum, [, sets]) => sum + Number(sets), 0); i++) {
  const target = await evaluate(`(()=>{const e=document.querySelectorAll('[role="checkbox"]')[${i}];if(!e)return null;const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  if (!target) break;
  await command("Input.dispatchMouseEvent", { type: "mouseMoved", x: target.x, y: target.y });
  await command("Input.dispatchMouseEvent", { type: "mousePressed", x: target.x, y: target.y, button: "left", clickCount: 1 });
  await command("Input.dispatchMouseEvent", { type: "mouseReleased", x: target.x, y: target.y, button: "left", clickCount: 1 });
  await pause(80);
}
await pause(900);
await navigate("/member");
await caption("TODAY · WEEKLY SCHEDULE · STREAK", 1700);
await pause(1500);
await navigate("/member/progress");
await pause(1500);

await navigate("/");
await evaluate(`(()=>{document.getElementById('nf-demo-caption')?.remove();const end=document.createElement('div');Object.assign(end.style,{position:'fixed',inset:'0',zIndex:'99999',display:'grid',placeItems:'center',background:'rgba(7,9,8,.95)',color:'#f2f0e4',textAlign:'center',fontFamily:'Arial,sans-serif'});end.innerHTML='<div><div style="font-size:11px;letter-spacing:.35em;color:#c8c59b">NEERAJ FITNESS</div><div style="margin-top:16px;font-size:clamp(36px,6vw,76px);font-weight:700;letter-spacing:-.06em">TRAIN WITH INTENT.</div><div style="margin-top:24px;font-size:11px;letter-spacing:.25em;color:#ffffff99">ONE GYM. &nbsp; ONE SYSTEM.</div><div style="margin-top:30px;font-size:9px;letter-spacing:.17em;color:#ffffff55">PROTOTYPE · DIGITAL GYM MANAGEMENT</div></div>';document.body.appendChild(end)})()`);
await pause(4300);
console.log(JSON.stringify({recorded:true,elapsedSeconds:Math.round(process.uptime()),url:await evaluate("location.href")}));
