const get = (id) => document.getElementById(id);
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/* ---------- The model pipeline at the top of the page ---------- */

const stations = [...get("stations").children];
const versions = [{ headline: "Welcome to our school", colour: "green" }];
let live = 0; // which version visitors see now

function readLaptop() {
  return {
    headline: get("headline").value.trim() || "Untitled page",
    colour: document.querySelector("input[name=colour]:checked").value,
    broken: get("bug").checked,
  };
}

function showCode() {
  const change = readLaptop();
  get("code").textContent = `<h1 class="${change.colour}">\n  ${change.headline}\n`;
  if (change.broken) {
    const mark = document.createElement("mark");
    mark.textContent = "(closing tag is missing)";
    get("code").append(mark);
  } else {
    get("code").append("</h1>");
  }
}

function showLive() {
  const version = versions[live];
  get("page").className = "page " + version.colour;
  get("page-headline").textContent = version.headline;
  get("version").textContent = `Version ${live + 1} is live`;
  get("rollback").disabled = live === 0;
}

async function moveTo(step, message) {
  stations[step].className = "now";
  get("capsule").style.left = 12.5 + step * 25 + "%";
  get("log").textContent = message;
  await wait(1300);
}

async function push() {
  const change = readLaptop();
  get("push").disabled = true;
  document.querySelector(".machine").scrollIntoView({ block: "end" }); // keep the pipe in view
  get("rollback").disabled = true;
  stations.forEach((station) => (station.className = ""));
  get("capsule").style.left = "12.5%";
  get("capsule").classList.add("on");

  await moveTo(0, "Commit: your change is saved, with a note.");
  stations[0].className = "ok";

  await moveTo(1, "Test: is every tag closed?");
  if (change.broken) {
    stations[1].className = "bad";
    get("log").textContent = `Test failed: the h1 tag is never closed. Nothing was deployed, so visitors still see version ${live + 1}.`;
  } else {
    stations[1].className = "ok";
    await moveTo(2, "Build: packing the files together.");
    stations[2].className = "ok";
    await moveTo(3, "Deploy: copying the package to the server.");
    stations[3].className = "ok";
    versions.length = live + 1; // a new push replaces anything we rolled back from
    versions.push(change);
    live = versions.length - 1;
    get("log").textContent = `Done. Everyone can see version ${live + 1} now.`;
  }

  get("capsule").classList.remove("on");
  get("push").disabled = false;
  showLive();
}

get("push").addEventListener("click", push);
get("rollback").addEventListener("click", () => {
  live -= 1;
  showLive();
  get("log").textContent = `Rolled back. Visitors see version ${live + 1} again.`;
});
document.querySelector(".laptop").addEventListener("input", showCode);
showCode();
showLive();

/* ---------- The real version stamp, written by the real pipeline ---------- */

async function showStamp() {
  try {
    const reply = await fetch("version.json", { cache: "no-store" });
    if (!reply.ok) return; // not deployed yet, so keep the words in the HTML
    const stamp = await reply.json();
    get("v-commit").textContent = stamp.commit;
    get("v-note").textContent = stamp.note;
    get("v-time").textContent = new Date(stamp.time).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    // Opened straight from a laptop: there is no version.json to read.
  }
}
showStamp();
