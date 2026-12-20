/*
  Builds the GitHub Pages site from schools.json:
    _site/<slug>/index.html   – the school's portal page (its own web address)
    _site/index.html          – the home page
  Run by .github/workflows/pages.yml. To try it on a computer:  node tools/build-site.js
*/
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'schools.json'), 'utf8'));
const tpl = fs.readFileSync(path.join(root, 'site', 'school.html'), 'utf8');
const out = path.join(root, '_site');
fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out, {recursive: true});

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const problems = [], seen = {}, built = [];

(cfg.schools || []).forEach((s, i) => {
  const where = 'School ' + (i + 1) + ' (' + (s.name || 'no name') + ')';
  const slug = String(s.slug || '').trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{1,40}$/.test(slug)) return problems.push(where + ': "slug" must be small letters, numbers or - (e.g. royalhill).');
  if (seen[slug]) return problems.push(where + ': the slug "' + slug + '" is used twice.');
  seen[slug] = 1;
  const url = String(s.portalUrl || '').trim();
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url) || /PASTE/.test(url))
    return problems.push(where + ': "portalUrl" must be the school\'s web app link ending in /exec.');
  const colour = /^#[0-9a-fA-F]{6}$/.test(s.colour || '') ? s.colour : '#168000';
  const name = String(s.name || slug);
  const html = tpl.split('{{NAME}}').join(esc(name)).split('{{URL}}').join(esc(url)).split('{{COLOUR}}').join(colour);
  const dir = path.join(out, slug);
  fs.mkdirSync(dir, {recursive: true});
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  fs.writeFileSync(path.join(dir, 'manifest.webmanifest'), JSON.stringify({
    name: name + ' Portal', short_name: name.slice(0, 12), start_url: './', scope: './',
    display: 'standalone', background_color: '#ffffff', theme_color: colour
  }, null, 2));
  built.push({slug, name, town: s.town || '', colour});
});

const list = cfg.showListOnHomePage
  ? '<ul>' + built.map(b => '<li><a href="' + b.slug + '/" style="border-color:' + b.colour + '"><strong>' + esc(b.name) + '</strong><span>' + esc(b.town) + '</span></a></li>').join('') + '</ul>'
  : '<p>Use the web address your school gave you.</p>';
/* your own home page (index.html at the top of the repository) is kept; otherwise a simple one is made */
const ownHome = path.join(root, 'index.html');
if (fs.existsSync(ownHome)) fs.copyFileSync(ownHome, path.join(out, 'index.html'));
else fs.writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(cfg.siteTitle || 'School Portals')}</title>
<style>body{margin:0;font-family:Arial,Helvetica,sans-serif;background:#f6f7f6;color:#223}main{max-width:720px;margin:0 auto;padding:40px 20px}h1{font-size:30px}p{font-size:18px}ul{list-style:none;padding:0;display:grid;gap:12px}a{display:flex;flex-direction:column;gap:4px;padding:18px;background:#fff;border-radius:12px;border-left:6px solid;text-decoration:none;color:#223;font-size:19px;box-shadow:0 1px 4px rgba(0,0,0,.08)}a span{font-size:15px;color:#667}</style></head>
<body><main><h1>${esc(cfg.siteTitle || 'School Portals')}</h1>${list}</main></body></html>`);
/* 404.html: every other address (…/royalhill/) asks the main portal (hqUrl) which school it is,
   so schools created in the owner portal work without changing this site. */
const hq = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(String(cfg.hqUrl || '')) ? cfg.hqUrl : '';
fs.writeFileSync(path.join(out, '404.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>School Portal</title><meta name="theme-color" content="#168000">
<style>html,body{margin:0;height:100%;background:#f6f7f6;font-family:Arial,Helvetica,sans-serif}iframe{position:fixed;inset:0;width:100%;height:100%;border:0;display:none}
#wait{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#334;font-size:18px;text-align:center;padding:20px}
.dot{width:46px;height:46px;border-radius:50%;border:5px solid #dde;border-top-color:#168000;animation:s 1s linear infinite}@keyframes s{to{transform:rotate(360deg)}}a{color:#168000;font-weight:bold}</style></head>
<body><div id="wait"><div class="dot" id="dot"></div><div id="msg">Opening the school portal…</div><div id="alt" style="font-size:14px"></div></div>
<iframe id="portal" title="School portal" allow="camera; microphone; clipboard-read; clipboard-write; fullscreen; geolocation"></iframe>
<script>
(function(){
  var HQ=${JSON.stringify(hq)};
  var slug=(location.pathname.split('/').filter(Boolean)[0]||'').toLowerCase().replace(/[^a-z0-9-]/g,'');
  function notFound(){document.getElementById('dot').style.display='none';document.getElementById('msg').innerHTML='This school address was not found.<br>Check the link your school gave you.';}
  if(!HQ||!slug)return notFound();
  fetch(HQ+'?go='+encodeURIComponent(slug)).then(function(r){return r.json()}).then(function(s){
    if(!s||!s.ok||!/^https:\\/\\/script\\.google\\.com\\//.test(s.url))return notFound();
    document.title=s.name+' – School Portal';
    var c=/^#[0-9a-fA-F]{6}$/.test(s.colour)?s.colour:'#168000';
    document.querySelector('meta[name=theme-color]').setAttribute('content',c);document.getElementById('dot').style.borderTopColor=c;
    document.getElementById('msg').innerHTML='<strong></strong><br>Opening the school portal…';document.querySelector('#msg strong').textContent=s.name;
    var a=document.createElement('a');a.href=s.url;a.target='_top';a.rel='noopener';a.textContent='Open the portal directly';
    var alt=document.getElementById('alt');alt.textContent='Taking long? ';alt.appendChild(a);
    var f=document.getElementById('portal');f.onload=function(){f.style.display='block';document.getElementById('wait').style.display='none'};f.src=s.url;
  }).catch(notFound);
})();
</script></body></html>`);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
/* privacy.html and terms.html (needed by Google for the owner's Google Cloud app) */
const who = esc(cfg.operator || 'School Portals'), mail = esc(cfg.contactEmail || ''), today = new Date().toISOString().slice(0, 10);
const page = (title, body) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} – ${esc(cfg.siteTitle || 'School Portals')}</title>
<style>body{margin:0;font-family:Arial,Helvetica,sans-serif;background:#f6f7f6;color:#223;line-height:1.6}main{max-width:760px;margin:0 auto;padding:36px 20px 60px}h1{font-size:30px}h2{font-size:20px;margin-top:28px}a{color:#168000}</style></head>
<body><main><h1>${title}</h1><p><em>Last updated: ${today}</em></p>${body}<p style="margin-top:36px"><a href="./">Home</a> · <a href="privacy.html">Privacy policy</a> · <a href="terms.html">Terms of service</a></p></main></body></html>`;
fs.writeFileSync(path.join(out, 'privacy.html'), page('Privacy policy', `
<p>${who} provides school portals: web pages where a school's administrators, teachers, pupils and parents see and manage school records such as class lists, marks, report cards, attendance, fees and messages.</p>
<h2>What information is kept</h2>
<p>Each school's portal keeps the information that the school itself enters: names, class, student and staff IDs, PINs, phone numbers of parents and staff, marks, reports, attendance, fees and notices. Pupils and parents sign in with an ID and PIN given by the school; the portal does not ask them for a Google account.</p>
<h2>Where it is kept</h2>
<p>Each school's information is stored in that school's own Google Sheet and Google Drive folder, in the Google account of the portal operator, protected by Google's security. Schools' information is kept separate from one another.</p>
<h2>How it is used</h2>
<p>The information is used only to run the school's portal: to show records to the right people, to produce reports, and to send messages the school asks the portal to send (for example SMS to parents through an SMS provider chosen by the school). It is never sold and never used for advertising.</p>
<h2>Google account access</h2>
<p>The portal software uses Google services (Sheets, Drive, Docs, Calendar and Apps Script) only in the operator's own Google account, to store the schools' records and to create and update the schools' portals. It does not read the Google data of pupils, parents or teachers.</p>
<h2>Who can see it</h2>
<p>Only the people the school gives access to (its administrators, teachers, and each pupil's own records for that pupil and parent), and the portal operator for support.</p>
<h2>Keeping and deleting information</h2>
<p>Information is kept while the school uses the portal. A school can ask for its information to be exported or deleted. Parents and pupils should ask their school first; they may also contact us.</p>
<h2>Contact</h2>
<p>${mail ? `<a href="mailto:${mail}">${mail}</a>` : 'Contact your school.'}</p>`));
fs.writeFileSync(path.join(out, 'terms.html'), page('Terms of service', `
<p>These terms apply to the school portals provided by ${who}.</p>
<h2>Use of the portal</h2>
<p>The portal is provided to schools for managing school records and communicating with pupils, parents and staff. Users must keep their ID and PIN private, use only their own account, and not try to reach other people's information or disrupt the service.</p>
<h2>The school's responsibility</h2>
<p>Each school is responsible for the information it enters, for giving access only to the right people, and for having permission to keep and share its pupils' and staff's information.</p>
<h2>Availability</h2>
<p>We work to keep the portals running and correct, but they depend on Google's services and the internet and may sometimes be unavailable. A portal may be paused, for example when the service agreement with the school ends.</p>
<h2>Liability</h2>
<p>The portal is provided as it is. To the extent the law allows, ${who} is not liable for indirect losses arising from the use of, or inability to use, the portal. Schools should keep their own copies of important records.</p>
<h2>Changes</h2>
<p>These terms may be updated; the date above shows the latest version.</p>
<h2>Contact</h2>
<p>${mail ? `<a href="mailto:${mail}">${mail}</a>` : 'Contact your school.'}</p>`));


console.log('Built ' + built.length + ' school page(s): ' + built.map(b => b.slug).join(', '));
if (problems.length) {
  console.log('\nPlease fix in schools.json:\n- ' + problems.join('\n- '));
  // the home page is still published; schools with a problem are skipped until fixed
}
